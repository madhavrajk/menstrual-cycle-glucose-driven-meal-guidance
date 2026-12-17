"""The tide app: logic, JSON, and server, on synthetic data. No test calls a real model."""

import json
import re
import threading
import urllib.error
import urllib.request

import pytest

from mealguide import paths, synthetic
from mealguide.app import api, personas, server, service
from mealguide.guidance.checks import check_plan
from mealguide.guidance.claims import audit, n_unsupported
from mealguide.guidance.forecast import triggers
from mealguide.guidance.plan import preferences
from mealguide.models.configs import SYMPTOMS

CACHED = (service._forecaster, service._people)
PERSONAS = json.loads((paths.REPO_ROOT / "personas.json").read_text())["personas"]
TODAY = {p["id"]: p["last_day"] for p in personas.people()}
MAYA = TODAY["maya"]
WHO = {"person": "maya", "day": MAYA}
NONE_LOGGED = dict.fromkeys(SYMPTOMS, 0)


@pytest.fixture(scope="module", autouse=True)
def synthetic_dir(tmp_path_factory):
    root = tmp_path_factory.mktemp("app")
    mp = pytest.MonkeyPatch()
    mp.setattr(paths, "SYNTHETIC", root)
    mp.setattr(service, "llm_ready", lambda: False)
    for name, df in synthetic.generate().items():
        df.to_csv(root / f"{name}.csv", index=False)
    for f in CACHED:
        f.cache_clear()
    yield
    for f in CACHED:
        f.cache_clear()
    mp.undo()


# --- People ------------------------------------------------------------------------------


@pytest.mark.parametrize("key", PERSONAS)
def test_app_shows_the_numbers_in_personas_json(key):
    p = PERSONAS[key]
    who = next(w for w in api.options({})["wearers"] if w["id"] == key)
    assert who["name"] == p["first"]
    assert who["cgm"] == (p["glucose"] is not None) and who["watch"] == (p["health"] is not None)
    out = api.today({"person": key, "day": TODAY[key]})
    now, cycle, health = out["history"][-1], p["cycle"], p["health"]
    assert now["glucose"] == p["glucose"]
    if health is None:
        assert out["signals"] == [] and now["sleep_h"] is None and now["resting_hr"] is None
    else:
        hours, minutes = divmod(round(now["sleep_h"] * 60), 60)
        assert f"{hours}h {minutes:02d}m" == health["sleep"]
        assert f"{now['resting_hr']:.0f} bpm" == health["rhr"]
        assert f"{now['hrv']:.0f} ms" == health["hrv"]
        nights = [h["sleep_h"] for h in out["history"][-15:-1]]
        assert nights == pytest.approx(health["sleepNights"], abs=0.01)
    assert out["scores"]["fatigue"] == {None: None, 1: 3, 2: 2, 3: 1, 4: 0}[p["energy"]]
    if not cycle["starts"]:
        assert out["cycle"]["day"] is None
        return
    assert out["cycle"]["day"] == 45 - cycle["starts"][-1] + 1
    begins = [h["day"] for h in out["history"] if h["cycle_day"] == 1]
    assert [b - a for a, b in zip(begins, begins[1:], strict=False)] == cycle["historyLens"]


def test_variable_cycles_get_a_window_and_no_phase():
    alex, cycle = {"person": "alex", "day": TODAY["alex"]}, PERSONAS["alex"]["cycle"]
    out = api.today(alex)
    assert out["cycle"]["phase"] == "Unknown" and out["cycle"]["next_period_in"] is None
    assert [d + out["cycle"]["day"] - 1 for d in out["cycle"]["window"]] == \
        [cycle["minLen"], cycle["maxLen"]]
    assert all(h["phase"] == "Unknown" for h in out["history"])
    assert api.today(alex | {"period": alex["day"]})["cycle"]["window"] is None
    assert all(api.today({"person": p, "day": TODAY[p]})["cycle"]["window"] is None
               for p in ("maya", "nina", "sophie"))


def test_survey_starts_from_each_persons_own_answers():
    given = {p["id"]: p["profile"] for p in personas.people()}
    assert given == {
        "maya": {"diet": "omnivore", "allergies": ["peanuts"], "max_active_min": 35},
        "nina": {"diet": "vegetarian", "allergies": [], "max_active_min": 15},
        "alex": {"diet": "vegetarian", "allergies": [], "max_active_min": 20},  # pescatarian
        "sophie": {"diet": "omnivore", "allergies": [], "max_active_min": 20}}


def test_nobody_in_the_app_is_in_the_training_data():
    assert not set(service._forecaster().table["id"].astype(str)) & set(service.wearers())


# --- Forecasts ---------------------------------------------------------------------------


def test_own_diary_as_check_in_changes_nothing():
    for day in (20, MAYA - 2, MAYA):  # includes a day with no diary entry
        plain = service.outlook("maya", day)
        assert plain.forecast.day == day + 1
        assert service.outlook("maya", day, service.diary("maya", day)).forecast == plain.forecast


def test_unlogged_day_is_not_treated_as_zero():
    rows = service._people()[0]
    person, day = next((p, d) for p in service.wearers() for d in service.days(p)
                       if rows.loc[(p, d), [f"{s}_score" for s in SYMPTOMS]].isna().all())
    assert set(service.diary(person, day).values()) == {None}
    plain = service.outlook(person, day).forecast
    assert service.outlook(person, day, NONE_LOGGED).forecast.risks != plain.risks


def test_check_in_changes_triggers_and_risk_but_not_the_shared_data():
    before = service.outlook("maya", MAYA)
    low, high = (service.outlook("maya", MAYA, NONE_LOGGED | {"cramps": c}) for c in (0, 5))
    assert "cramps" in high.forecast.logged and "cramps" not in low.forecast.logged
    assert high.forecast.risks["cramps"] > low.forecast.risks["cramps"]
    service.outlook("maya", MAYA, cgm=False, watch=False)
    assert service.outlook("maya", MAYA) == before


def test_glucose_is_never_shown_or_forecast_without_a_cgm():
    with_cgm, without = api.today(WHO), api.today(WHO | {"cgm": False})
    assert "unstable_glucose" in [r["target"] for r in with_cgm["risks"]] and with_cgm["glucose"]
    assert "unstable_glucose" not in [r["target"] for r in without["risks"]]
    assert without["glucose"] is None
    assert all(h["glucose"] is None for h in without["history"])


def test_watch_readings_are_missing_not_zero_without_a_watch():
    out = api.today(WHO | {"watch": False})
    assert out["signals"] == []
    assert all(h["sleep_h"] is None and h["resting_hr"] is None for h in out["history"])


def test_history_never_includes_later_days():
    assert max(h["day"] for h in api.today(WHO | {"day": 30})["history"]) == 30


def test_phase_is_shown_only_when_known():
    for person in service.wearers():
        for day in (1, TODAY[person] // 2, TODAY[person]):
            cycle = api.today({"person": person, "day": day})["cycle"]
            assert bool(cycle["segments"]) == (cycle["phase"] != "Unknown")
            assert (cycle["next_period_in"] is None) == (cycle["phase"] == "Unknown")


def test_logging_a_period_restarts_the_cycle_but_not_the_shared_data():
    before = api.today(WHO)
    after = api.today(WHO | {"period": MAYA - 1})
    assert before["cycle"]["phase"] == "Luteal"
    assert after["cycle"]["phase"] == "Menstrual" and after["cycle"]["day"] == 2
    assert [h["day"] for h in after["history"] if h["period"]][-2:] == [MAYA - 1, MAYA]
    assert after["history"][:MAYA - 2] == before["history"][:MAYA - 2]
    assert api.today(WHO) == before


# --- Meals -------------------------------------------------------------------------------


@pytest.mark.parametrize("profile", service.example_profiles(), ids=lambda p: p["profile_id"])
def test_every_meal_and_every_swap_fits_the_person(profile):
    out = api.plan(WHO | {"profile": profile})
    assert out["fits"] and out["meals"]
    offered = [m["recipe_id"] for m in out["meals"]]
    offered += [o["recipe_id"] for options in out["swaps"].values() for o in options]
    assert not check_plan(offered, service._knowledge().recipes, preferences(profile))
    assert set(offered) == set(out["recipes"])


def test_every_reason_the_app_shows_passes_the_claims_audit():
    cards = service._knowledge().cards
    for target in SYMPTOMS:
        out = api.plan(WHO | {"profile": {}, "scores": NONE_LOGGED | {target: 5}})
        words = [m["why"] for m in out["meals"]] + [c["says"] for c in out["cards"]]
        words += [o["why"] for options in out["swaps"].values() for o in options]
        assert n_unsupported(audit(" ".join(words), cards)) == 0
        assert not any("today" in w.lower() for w in words)  # the plan is for tomorrow


def test_reasons_only_name_triggers_whose_cards_were_used():
    scores = {"fatigue": 3, "cramps": 4, "bloating": 2, "cravings": 3}
    view = service.outlook("maya", MAYA, scores)
    assert "unstable_glucose" in [t.target for t in view.triggers]
    out = api.plan(WHO | {"profile": {}, "scores": scores})
    assert {r["target"] for r in out["reasons"]} == {c["target"] for c in out["cards"]}
    assert "unstable_glucose" not in [r["target"] for r in out["reasons"]]  # four cards came first


def test_luteal_portions_card_stays_hidden_while_the_rule_is_off():
    views = [service.outlook(p, d) for p in ("maya", "nina") for d in service.days(p)]
    quiet = next(v for v in views if v.forecast.phase == "Luteal"
                 and [t.target for t in triggers(v.forecast)] == ["luteal"])
    plan = service.meal_plan(service.DEFAULT_PROFILE, quiet.forecast)
    assert quiet.triggers == [] and plan.cards and service.cards_for(plan) == []


def test_app_refuses_the_ungrounded_planner():
    forecast = service.outlook("maya", MAYA).forecast
    with pytest.raises(ValueError):
        service.meal_plan(service.DEFAULT_PROFILE, forecast, "ungrounded")


def test_falls_back_to_rules_when_the_local_model_is_unreachable(monkeypatch):
    monkeypatch.setenv("OLLAMA_URL", "http://127.0.0.1:9")
    out = api.plan(WHO | {"profile": {}, "mode": "grounded"})
    assert out["mode"] == "rule" and "rule-based" in out["note"] and len(out["meals"]) == 4


# --- Requests ----------------------------------------------------------------------------


@pytest.mark.parametrize("request_", [
    {"person": 8, "day": 5}, {"person": "maya", "day": MAYA + 1}, {},
    WHO | {"scores": {"cramps": 2}}, WHO | {"scores": NONE_LOGGED | {"cramps": 6}},
    WHO | {"scores": NONE_LOGGED | {"cramps": True}},
    WHO | {"period": MAYA + 1}, WHO | {"period": 40}, WHO | {"period": str(MAYA)},
])
def test_bad_days_and_scores_are_refused(request_):
    with pytest.raises(ValueError):
        api.today(request_)


@pytest.mark.parametrize("profile", [
    None, {"diet": "keto"}, {"allergies": ["nuts"]}, {"height_cm": "165"}, {"weight_kg": 5},
    {"age": 17}, {"goal": "shred"}, {"max_active_min": -1}, {"name": "x"},
])
def test_bad_profiles_are_refused(profile):
    with pytest.raises((ValueError, TypeError)):
        api.recipe_count({"profile": profile})


@pytest.fixture(scope="module")
def address():
    httpd = server.make_server()
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{httpd.server_port}"
    httpd.shutdown()
    httpd.server_close()


def _call(url, body=None):
    data = None if body is None else body if isinstance(body, bytes) else json.dumps(body).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data), timeout=30) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()


def test_make_app_starts(monkeypatch, capsys):
    class Stopped:
        server_port = 1

        def serve_forever(self):
            raise KeyboardInterrupt

    monkeypatch.setattr(server, "make_server", lambda port: Stopped())
    monkeypatch.setattr("sys.argv", ["server", "--no-browser"])
    server.main()
    assert "tide is running" in capsys.readouterr().out


def test_server_serves_the_app_and_its_data(address):
    assert b"<title>tide</title>" in _call(f"{address}/")[1]
    for path in ("tide.css", "js/main.js", "screens/Today.html", "images/done.png"):
        assert _call(f"{address}/{path}")[0] == 200
    status, body = _call(f"{address}/api/options", {})
    assert status == 200 and json.loads(body)["default_person"] == "maya"
    assert _call(f"{address}/api/today", WHO)[0] == 200
    assert _call(f"{address}/api/plan", WHO | {"profile": {"diet": "vegan"}})[0] == 200


def test_every_v4_design_is_there_with_its_pictures(address):
    designs = paths.REPO_ROOT / "app" / "designs"
    pages = sorted(designs.glob("*.html"))
    assert len(pages) == 17
    for page in pages:
        assert _call(f"{address}/designs/{page.name}")[0] == 200
        script = page.with_suffix(".js").read_text()
        for picture in set(re.findall(r"images/[\w-]+\.png", page.read_text() + script)):
            assert (designs.parent / picture).exists(), (page.name, picture)


def test_server_refuses_bad_requests_and_files_outside_the_app(address):
    assert _call(f"{address}/api/today", {"person": 99})[0] == 400
    assert _call(f"{address}/api/today", b"not json")[0] == 400
    assert _call(f"{address}/api/today", b"[1]")[0] == 400
    assert _call(f"{address}/api/today", b"x" * (server.MAX_BODY + 1))[0] == 413
    assert _call(f"{address}/api/nothing", {})[0] == 404
    assert _call(f"{address}/../pyproject.toml")[0] == 404
    assert _call(f"{address}/%2e%2e/pyproject.toml")[0] == 404
    assert _call(f"{address}/js/")[0] == 404
