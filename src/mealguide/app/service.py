"""What the tide app shows, built only from the project's own pipeline.

    Step 1  calendar phase            phases/calendar.py
    Step 2  tomorrow's risks          models/forecast_api.py
    Step 3  evidence cards and meals  guidance/plan.py

The app shows the four people in `personas.json` (see `personas.py`). Its models are trained on
the synthetic cohort in `data/synthetic/`, which holds none of those four. Nothing here can read
MCPHASES_HOME, so the app can be shown or deployed without exposing participant data.

Days: the user is at the end of day `day` and looks ahead to `day + 1`. `get_forecast` calls
that forecast day `day + 1`.
"""

import copy
from dataclasses import dataclass
from functools import cache

import pandas as pd
import requests

from mealguide import paths, synthetic
from mealguide.app import personas
from mealguide.data.io import time_of_day
from mealguide.guidance.checks import eligible
from mealguide.guidance.forecast import Forecast, Trigger, triggers
from mealguide.guidance.knowledge import ALLERGENS
from mealguide.guidance.llm import OllamaBackend
from mealguide.guidance.plan import (
    LUTEAL_UPPER,
    Knowledge,
    PlanResult,
    load_profiles,
    make_plan,
    preferences,
)
from mealguide.guidance.portions import (
    ACTIVITY_FACTORS,
    daily_target,
    meal_targets,
    scale_factor,
)
from mealguide.guidance.retrieval import candidates, fired_cards
from mealguide.models.configs import PHASES, SYMPTOMS, WATCH, calendar_phase_at
from mealguide.models.forecast_api import Forecaster
from mealguide.phases.calendar import BLEEDING, calendar_phases

LOGGED_AT = 3  # a diary score of 3 ("Moderate") or more counts as a logged symptom
LABELS = {"fatigue": "Fatigue", "cramps": "Cramps", "bloating": "Bloating",
          "cravings": "Cravings", "unstable_glucose": "Unstable glucose",
          "menses": "Menstrual phase", "luteal": "Luteal phase"}
SCORES = ("Not at all", "Very low", "Low", "Moderate", "High", "Very high")
# Today's signal, its deviation from the person's own past 28 days, label, unit, decimals
WATCH_SIGNALS = (
    ("resting_hr", "resting_hr_dev", "Resting heart rate", "bpm", 0),
    ("hrv_rmssd", "hrv_rmssd_dev", "Heart rate variability", "ms", 0),
    ("sleep_minutes", "sleep_minutes_dev", "Sleep", "h", 1),
    ("skin_temp", "skin_temp_dev", "Skin temperature", "°C", 1),
)
DEFAULT_PROFILE = {"profile_id": "you", "diet": "omnivore", "allergies": [],
                   "max_active_min": 30, "height_cm": 165, "weight_kg": 62, "age": 25,
                   "activity": "light", "goal": "maintain"}


@dataclass(frozen=True)
class Signal:
    label: str
    value: float | None
    change: float | None  # vs the person's own past 28 days
    unit: str
    decimals: int


@dataclass(frozen=True)
class Cycle:
    phase: str             # phase today, or "Unknown"
    day: int | None        # cycle day today, if a period start has been seen
    length: int | None     # estimated length, once one cycle is complete
    segments: tuple = ()   # (phase, first day, last day) for the estimated cycle
    window: tuple | None = None  # days until the next period, earliest and latest, if it varies


@dataclass(frozen=True)
class Outlook:
    """Everything the Today screen needs for one wearer at the end of one day."""

    day: int
    cycle: Cycle
    scores: dict               # symptom -> 0-5 check-in for today, None if not logged
    forecast: Forecast         # for day + 1
    triggers: list[Trigger]    # without the luteal fallback while that rule is switched off
    signals: tuple[Signal, ...]
    has_glucose: bool          # was today a valid CGM day?


def ensure_data() -> None:
    """Create the synthetic cohort on first run (data/synthetic/ is gitignored)."""
    if (paths.SYNTHETIC / "glucose.csv").exists():
        return
    paths.SYNTHETIC.mkdir(parents=True, exist_ok=True)
    for name, df in synthetic.generate().items():
        df.to_csv(paths.SYNTHETIC / f"{name}.csv", index=False)


@cache
def _forecaster() -> Forecaster:
    ensure_data()
    return Forecaster(synthetic=True)


@cache
def _knowledge() -> Knowledge:
    return Knowledge.load()


@cache
def _people() -> tuple[pd.DataFrame, pd.DataFrame]:
    """The four people's days, and their glucose readings with the hour of each."""
    rows, glucose = personas.build()
    hours = time_of_day(glucose["timestamp"]).dt.total_seconds() / 3600
    return rows, glucose.assign(hour=hours)[["id", "day_in_study", "hour", "glucose_value"]]


def wearers() -> list[str]:
    return [p["id"] for p in personas.people()]


def days(person: str) -> list[int]:
    return sorted(_people()[0].loc[person].index.tolist())


def _cycle(row: pd.Series) -> Cycle:
    day = None if pd.isna(row["calendar_day"]) else int(row["calendar_day"])
    if pd.notna(row["window_from"]):  # too variable for a phase: a window, not one date
        return Cycle("Unknown", day, None,
                     window=tuple(int(row[c] - row.name[1]) for c in ("window_from", "window_to")))
    if pd.isna(row["calendar_cycle_length"]):
        return Cycle("Unknown", day, None)
    length = round(row["calendar_cycle_length"])
    ovulation = length - 14  # same rule as phases/calendar.py
    bounds = (("Menstrual", 1, 5), ("Follicular", 6, ovulation - 6),
              ("Fertility", max(6, ovulation - 5), ovulation), ("Luteal", ovulation + 1, length))
    return Cycle(row["calendar_phase"], day, length,
                 tuple(b for b in bounds if b[2] >= b[1]))


def _signals(row: pd.Series) -> tuple[Signal, ...]:
    out = []
    for col, dev, label, unit, decimals in WATCH_SIGNALS:
        scale = 60 if col == "sleep_minutes" else 1
        value, change = (None if pd.isna(row[c]) else float(row[c]) / scale for c in (col, dev))
        out.append(Signal(label, value, change, unit, decimals))
    return tuple(out)


def diary(person: str, day: int) -> dict:
    """The wearer's own 0-5 scores for that day. None means not logged, which is never 0."""
    row = _people()[0].loc[(person, day)]
    return {s: None if pd.isna(row[f"{s}_score"]) else int(row[f"{s}_score"]) for s in SYMPTOMS}


def _rows(person: str, day: int, period: int | None) -> pd.DataFrame:
    """The wearer's days up to `day`. `period` is a period start the user just logged: it goes
    into the same calendar rule as the diary's own entries, and the phase is worked out again."""
    rows = _people()[0].loc[[person]]
    rows = rows[rows.index.get_level_values("day_in_study") <= day]
    if period is None:
        return rows
    rows = rows.reset_index()
    since = rows["day_in_study"] - period
    rows.loc[since == -1, "flow_volume"] = "Not at all"  # the rule needs a clear start
    rows.loc[since.between(0, 4), "flow_volume"] = "Moderate"
    rows = calendar_phases(rows)
    rows[["window_from", "window_to"]] = float("nan")  # a logged start replaces the window
    rows["phase_next"] = calendar_phase_at(rows["calendar_day"] + 1, rows["calendar_cycle_length"])
    for p in PHASES:
        rows[f"phase_next_{p}"] = (rows["phase_next"] == p).astype(float)
    return rows.set_index(["id", "day_in_study"])


def outlook(person: str, day: int, scores: dict | None = None, *, cgm: bool = True,
            watch: bool = True, period: int | None = None) -> Outlook:
    """Phase, tomorrow's risks, and what fires, for one wearer at the end of `day`.

    `scores` is a fresh 0-5 check-in (None = not logged). It replaces the diary entry the model
    sees, so it changes both the logged triggers and tomorrow's risks. `cgm` and `watch` say
    whether that device is connected: without a CGM there is no glucose forecast at all, and
    without a watch its signals are missing, not zero. `period` is a period start logged today.
    """
    base = _forecaster()
    row = _rows(person, day, period).loc[[(person, day)]].copy()
    if scores is not None:
        for s in SYMPTOMS:
            v = float("nan") if scores[s] is None else float(scores[s])
            row[f"{s}_score"] = v
            row[f"{s}_high"] = v if pd.isna(v) else float(v >= LOGGED_AT)
    if not cgm:
        row["glucose_cv"] = float("nan")  # what forecast() checks before forecasting glucose
    if not watch:
        row[[*WATCH, *(s[0] for s in WATCH_SIGNALS)]] = float("nan")
    view = copy.copy(base)  # shares the fitted models; only the row it reads differs
    view.rows = row
    fc = view.forecast(person, day + 1)
    today = row.iloc[0]
    return Outlook(day, _cycle(today), scores or diary(person, day), fc,
                   [x for x in triggers(fc) if x.target != "luteal" or LUTEAL_UPPER],
                   _signals(today), bool(pd.notna(today["glucose_cv"])))


def history(person: str, day: int, *, cgm: bool = True, watch: bool = True,
            period: int | None = None) -> list[dict]:
    """One entry per day up to and including `day`. Nothing later, so the app can't peek."""
    rows = _rows(person, day, period).loc[person]

    def number(value, decimals, shown=True):
        return round(float(value), decimals) if shown and pd.notna(value) else None

    return [{"day": int(d), "phase": r["calendar_phase"], "period": r["flow_volume"] in BLEEDING,
             "cycle_day": number(r["calendar_day"], 0),
             "scores": diary(person, d),
             "sleep_h": number(r["sleep_minutes"] / 60, 3, watch),
             "resting_hr": number(r["resting_hr"], 0, watch),
             "hrv": number(r["hrv_rmssd"], 0, watch), "skin_temp": number(r["skin_temp"], 1, watch),
             "glucose": number(r["glucose_median"], 0, cgm and pd.notna(r["glucose_cv"]))}
            for d, r in rows.sort_index().iterrows()]


def glucose_trace(person: str, day: int) -> pd.DataFrame:
    """Today's CGM readings: hour (0-24) and mg/dL."""
    g = _people()[1]
    g = g[(g["id"] == person) & (g["day_in_study"] == day)]
    return g[["hour", "glucose_value"]].rename(columns={"glucose_value": "mg_dl"})


def llm_ready() -> bool:
    """Is a local Ollama running with the configured model? Never contacts anything else."""
    backend = OllamaBackend()
    try:
        tags = requests.get(f"{backend.url}/api/tags", timeout=0.5).json()
    except (requests.RequestException, ValueError):
        return False
    return backend.model in {m.get("name") for m in tags.get("models", [])}


def meal_plan(profile: dict, fc: Forecast, mode: str = "rule", backend=None) -> PlanResult:
    """A checked plan for the forecast day. `mode` is "rule" (no LLM) or "grounded"."""
    if mode not in ("rule", "grounded"):
        raise ValueError("the app only offers the rule and grounded planners")
    if mode == "grounded" and backend is None:
        backend = OllamaBackend()
    return make_plan(profile, fc, mode, backend, _knowledge())


def swaps(profile: dict, fc: Forecast) -> dict[str, list[dict]]:
    """Every recipe the planner could offer for each meal, best first, with its own reason and
    portion. All of them already fit the diet, allergies and cooking time."""
    kb, prefs, trigs = _knowledge(), preferences(profile), triggers(fc)
    cards = fired_cards(trigs, kb.cards)
    wording = {c["id"]: c["allowed_wording"] for c in cards}
    energy = daily_target(profile["weight_kg"], profile["height_cm"], profile["age"],
                          profile["activity"], profile["goal"])
    kcal = meal_targets(energy.target, meals=3, snacks=1)
    found = candidates(kb.recipes, prefs, cards, kb.nutrition,
                       bloating=any(t.target == "bloating" for t in trigs))
    out = {}
    for slot, options in found.items():
        out[slot] = [{
            "recipe_id": c.recipe["id"],
            "why": wording[c.cards[0]] if c.cards else
            f"Fits your preferences and takes {c.recipe['active_time_min']} minutes hands-on.",
            "servings": scale_factor(kb.nutrition[c.recipe["id"]]["energy_kcal"],
                                     kcal["snack" if slot == "snack" else "meal"]),
        } for c in options]
    return out


def check_profile(profile: dict) -> None:
    """Raise ValueError for any answer the planner can't use."""
    preferences(profile)
    daily_target(profile["weight_kg"], profile["height_cm"], profile["age"],
                 profile["activity"], profile["goal"])


def fitting_recipes(profile: dict) -> int:
    return len(eligible(_knowledge().recipes, preferences(profile)))


def nutrition(recipe_id: str) -> dict:
    """Per-serving nutrition from USDA FoodData Central."""
    return _knowledge().nutrition[recipe_id]


def recipe(recipe_id: str) -> dict:
    return next(r for r in _knowledge().recipes if r["id"] == recipe_id)


def card(card_id: str) -> dict:
    return next(c for c in _knowledge().cards if c["id"] == card_id)


def cards_for(plan: PlanResult) -> list[dict]:
    """Cards to show with a plan: not the luteal-portions card while that rule is off."""
    return [card(c) for c in plan.cards if c != "luteal-portions" or LUTEAL_UPPER]


def reasons_for(plan: PlanResult, trigs: list[Trigger]) -> list[Trigger]:
    """Only the triggers this plan acts on. Retrieval keeps at most four cards, so on a busy day
    a trigger can fire and still not shape the meals."""
    used = {c["trigger"]["target"] for c in cards_for(plan)}
    return [t for t in trigs if t.target in used]


def example_profiles() -> list[dict]:
    return load_profiles()


def allergen_options() -> list[str]:
    return sorted(ALLERGENS)


def activity_options() -> list[str]:
    return list(ACTIVITY_FACTORS)


def results() -> dict[str, pd.DataFrame]:
    """The frozen aggregate results the How tide works screen reports (real data, no rows)."""
    return {"models": pd.read_csv(paths.RESULTS / "step2_models_real.csv"),
            "llm": pd.read_csv(paths.RESULTS / "llm_eval_summary_synthetic.csv")}
