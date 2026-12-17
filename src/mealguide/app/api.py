"""The JSON the tide screens ask for. Each function takes a request dict and returns a dict.

Requests come from a browser, so every field is checked here. A bad one raises ValueError,
which the server turns into a 400.
"""

from mealguide.app import service
from mealguide.guidance.forecast import RISK_THRESHOLD, TARGETS
from mealguide.models.configs import SYMPTOMS

NUTRIENTS = ("energy_kcal", "protein_g", "fiber_g", "iron_mg", "calcium_mg")
DEFAULT_PERSON, DEFAULT_DAY = 8, 55  # known phase, a diary entry, and a forecast that fires


def options(_: dict) -> dict:
    return {"wearers": [{"id": p, "first_day": service.days(p)[0], "last_day": service.days(p)[-1]}
                        for p in service.wearers()],
            "default_person": DEFAULT_PERSON, "default_day": DEFAULT_DAY,
            "default_profile": service.DEFAULT_PROFILE, "symptoms": SYMPTOMS,
            "labels": service.LABELS, "scores": service.SCORES, "logged_at": service.LOGGED_AT,
            "allergens": service.allergen_options(), "activity": service.activity_options(),
            "threshold": RISK_THRESHOLD, "llm_ready": service.llm_ready(), "study": _study()}


def today(req: dict) -> dict:
    person, day, given = _who(req)
    view = service.outlook(person, day, _scores(req), **given)
    cycle = view.cycle
    known = cycle.phase != "Unknown"
    trace = service.glucose_trace(person, day) if view.has_glucose else None
    history = service.history(person, day, **given)
    history[-1]["scores"] = view.scores  # today's check-in, if there is a fresh one
    return {
        "day": day,
        "cycle": {"phase": cycle.phase, "day": cycle.day, "length": cycle.length,
                  "segments": cycle.segments if known else (),
                  "next_period_in": cycle.length - cycle.day + 1 if known else None},
        "scores": view.scores,
        "risks": [{"target": t, "label": service.LABELS[t], "risk": view.forecast.risks[t]}
                  for t in sorted(view.forecast.risks, key=view.forecast.risks.get, reverse=True)],
        "triggers": _triggers(view.triggers),
        "signals": [s.__dict__ for s in view.signals if s.value is not None],
        "glucose": None if trace is None else
        {"hour": trace["hour"].round(2).tolist(), "mg_dl": trace["mg_dl"].tolist()},
        "history": history,
    }


def plan(req: dict) -> dict:
    person, day, given = _who(req)
    profile = _profile(req)
    mode = "grounded" if req.get("mode") == "grounded" else "rule"
    view = service.outlook(person, day, _scores(req), **given)
    note = None
    try:
        result = service.meal_plan(profile, view.forecast, mode)
        if mode == "grounded" and not result.shown:
            note = "The AI plan failed a check, so this is the rule-based plan."
    except RuntimeError as e:  # Ollama stopped, or the model isn't downloaded
        note = f"{e} Showing the rule-based plan."
    if note:
        mode, result = "rule", service.meal_plan(profile, view.forecast, "rule")

    meals, swaps = result.plan["meals"], service.swaps(profile, view.forecast)
    for m in [*meals, *(o for s in swaps.values() for o in s)]:
        m["why"] = _for_tomorrow(m["why"])
    shown = {m["recipe_id"] for m in meals} | {o["recipe_id"] for s in swaps.values() for o in s}
    return {
        "mode": mode, "note": note, "meals": meals, "swaps": swaps,
        "recipes": {i: _recipe(i) for i in shown},
        "fits": result.shown, "claims_ok": result.unsupported == 0,
        "energy": result.energy,
        "reasons": _triggers(service.reasons_for(result, view.triggers)),
        "cards": [{"target": c["trigger"]["target"], "says": _for_tomorrow(c["allowed_wording"]),
                   "studied": c["claim"], "strength": c["strength"],
                   "source": c["source"]["citation"], "url": c["source"].get("url")}
                  for c in service.cards_for(result)],
    }


def recipe_count(req: dict) -> dict:
    return {"count": service.fitting_recipes(_profile(req))}


ROUTES = {"/api/options": options, "/api/today": today, "/api/plan": plan,
          "/api/recipe-count": recipe_count}


def _who(req: dict) -> tuple[int, int, dict]:
    person, day = req.get("person"), req.get("day")
    if person not in service.wearers() or day not in service.days(person):
        raise ValueError("unknown simulated wearer or day")
    given = {d: req.get(d) is not False for d in ("cgm", "watch")}
    period = req.get("period")
    if period is not None and (type(period) is not int or not day - 2 <= period <= day
                               or period not in service.days(person)):
        raise ValueError("a logged period must start today or in the last two days")
    return person, day, given | {"period": period}


def _scores(req: dict) -> dict | None:
    scores = req.get("scores")
    if scores is None:
        return None
    if not isinstance(scores, dict) or set(scores) != set(SYMPTOMS) or any(
            v is not None and (type(v) is not int or not 0 <= v <= 5) for v in scores.values()):
        raise ValueError(f"scores must map {SYMPTOMS} to 0-5 or null")
    return scores


def _profile(req: dict) -> dict:
    given = req.get("profile")
    if not isinstance(given, dict) or set(given) - set(service.DEFAULT_PROFILE):
        raise ValueError("profile has missing or unknown fields")
    profile = service.DEFAULT_PROFILE | given | {"profile_id": "you"}
    numbers = [profile[k] for k in ("height_cm", "weight_kg", "age")]
    if any(isinstance(n, bool) or not isinstance(n, (int, float)) for n in numbers):
        raise ValueError("height, weight and age must be numbers")
    limit = profile["max_active_min"]
    if limit is not None and (type(limit) is not int or limit < 1):
        raise ValueError("cooking time must be a whole number of minutes, or null")
    service.check_profile(profile)  # diet, allergies, body size, activity and goal
    return profile


def _triggers(items: list) -> list[dict]:
    return [{"target": t.target, "label": service.LABELS[t.target], "reason": t.reason}
            for t in items]


def _for_tomorrow(text: str) -> str:
    """The cards say "today", but the app plans the day ahead. The claim itself is unchanged."""
    return (text.replace("oday's plan", "his plan").replace("each meal today", "each meal")
            .replace("today's portions", "these portions"))


def _recipe(recipe_id: str) -> dict:
    r, n = service.recipe(recipe_id), service.nutrition(recipe_id)
    return {"id": r["id"], "name": r["name"], "minutes": r["active_time_min"],
            "total_minutes": r["total_time_min"], "servings": r["servings"],
            "diets": r["diets"], "allergens": r["allergens"], "steps": r["steps"],
            "ingredients": [{"name": i["name"], "grams": i["grams"]} for i in r["ingredients"]],
            "nutrition": {k: n[k] for k in NUTRIENTS}}


def _study() -> dict:
    """The frozen study numbers on the How tide works screen."""
    results = service.results()
    lr = results["models"].query("model == 'lr'").set_index(["target", "config"])["auroc_within"]
    broke = results["llm"].set_index("mode")["restriction_violation_pct"]
    rows = [(service.LABELS[s], lr[f"{s}_high", "watch"]) for s in TARGETS if s in SYMPTOMS]
    rows += [("Unstable glucose, watch only", lr["high_cv", "watch+phase"]),
             ("Unstable glucose, with a CGM", lr["high_cv", "watch+phase+glucose"])]
    return {"scores": [{"label": k, "score": round(float(v), 2)} for k, v in rows],
            "broke_rules_alone": float(broke["ungrounded"]),
            "broke_rules_checked": float(broke["grounded"])}
