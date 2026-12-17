"""The four people the app shows: Maya, Nina, Alex, and Sophie, read from `personas.json`.

Taken from the file as it is: names, cycle lengths and period dates, devices, today's readings
and energy, the last two weeks of sleep, the week's check-ins, diet, allergies, and cooking time.

The app also needs earlier days (a "usual" to compare today with, and the features the models
read), which the file doesn't have. Those are made up around each person's own numbers with a
fixed seed, using the same effects as the synthetic cohort in `synthetic.py`. Nothing here comes
from a participant's record, and nobody here is used to train a model.

A device someone doesn't have gives no readings at all: missing, never zero.
"""

import json
import re

import numpy as np
import pandas as pd

from mealguide import INTERVAL_1, KEYS, paths
from mealguide.cgm.daily_metrics import daily_cgm_metrics
from mealguide.cgm.targets import add_next_day, label_high_cv, symptom_high
from mealguide.features.fitbit_daily import DEV_COLS
from mealguide.features.rolling import past_baseline_deviation
from mealguide.models.configs import SYMPTOMS, add_model_features
from mealguide.phases.calendar import calendar_phases
from mealguide.synthetic import MEALS_H, _phase, _score

FILE = paths.REPO_ROOT / "personas.json"
TODAY = 45  # the file counts days from Nov 1, and its "today" is Dec 16
LEAD = 3    # days before the first known period, so the calendar rule sees it start
NEW_USER_DAYS = 7
SEED = 6998
# The planner has no pescatarian option. Vegetarian is the closest one that always fits.
DIET = {"all": "omnivore", "pesc": "vegetarian", "veg": "vegetarian", "vegan": "vegan"}
ALLERGY = {"treenuts": "tree_nuts", "dairy": "milk", "gluten": "wheat", "eggs": "egg"}
FATIGUE = {1: 3, 2: 2, 3: 1, 4: 0}  # energy (1 low to 4 great) -> the 0-5 score the models read
SAID = {"energy low": ("fatigue", 3), "energy okay": ("fatigue", 2), "energy good": ("fatigue", 1),
        "mild cramps": ("cramps", 1), "cramps": ("cramps", 3), "mild bloating": ("bloating", 2),
        "cravings sweet": ("cravings", 3)}


def load() -> dict:
    return json.loads(FILE.read_text())["personas"]


def starts(p: dict) -> list[int]:
    """Every known period start, oldest first, as file days."""
    if not p["cycle"]["starts"]:
        return []
    days = [p["cycle"]["starts"][-1]]
    for length in reversed(p["cycle"]["historyLens"]):
        days.insert(0, days[0] - length)
    return days


def first_day(p: dict) -> int:
    """The file day that is day 1 in the app."""
    return starts(p)[0] - LEAD if starts(p) else TODAY - NEW_USER_DAYS + 1


def today(p: dict) -> int:
    return TODAY - first_day(p) + 1


def profile(p: dict) -> dict:
    """The answers the survey starts from."""
    prefs = p["prefs"]
    return {"diet": DIET[prefs["diet"]],
            "allergies": sorted(ALLERGY.get(a, a) for a, on in prefs["allergy"].items() if on),
            "max_active_min": int(prefs["time"].split("-")[-1])}


def people() -> list[dict]:
    """What the screens need to know about each person."""
    return [{"id": key, "name": p["first"], "initial": p["initial"],
             "first_day": 1, "last_day": today(p), "watch": "fitbit" in p["devices"],
             "cgm": "stelo" in p["devices"], "profile": profile(p)} for key, p in load().items()]


def _check_ins(p: dict) -> dict[int, dict]:
    """Scores from the week the file writes out, by file day. Days without a check-in are None."""
    out = {}
    for date, entries in p["diary"].items():
        said = " · ".join(e[2] for e in entries if e[1] == "check").lower().split(" · ")
        out[TODAY - 16 + int(date)] = dict(SAID[x] for x in said if x in SAID)
    out[TODAY] = {} if p["energy"] is None else {"fatigue": FATIGUE[p["energy"]]}
    return out


def _number(text: str) -> float:
    return float(re.search(r"[-+]?[\d.]+", text)[0])


def _glucose(rng, level: float, spike: float, exact: bool) -> np.ndarray:
    """A day of 5-minute readings with a rise after each meal and its median at `level`."""
    t = np.arange(288) * 5
    g = rng.normal(0, 3, 288)
    for h in MEALS_H:
        g += max(spike, 5) * np.exp(-0.5 * ((t - h * 60 - 40) / 35) ** 2)
    g = (g - np.median(g) + level).round()
    if exact:
        g[-1] = level
    return g


def _days(key: str, p: dict, seed: list[int]) -> tuple[pd.DataFrame, pd.DataFrame]:
    """One row per day up to today, and the glucose readings (empty without a sensor)."""
    rng = np.random.default_rng(seed)
    begins, checks, now = starts(p), _check_ins(p), p["health"]
    lengths = [*p["cycle"]["historyLens"], p["cycle"]["len"]]
    if now:
        hours, minutes = map(int, re.findall(r"\d+", now["sleep"]))
        nights = dict(zip(range(TODAY - len(now["sleepNights"]), TODAY), now["sleepNights"],
                          strict=True)) | {TODAY: hours + minutes / 60}
        heart, hrv = _number(now["rhr"]), _number(now["hrv"])
        warmer = _number(now["temp"]) * 5 / 9
    rows, readings, spike = [], [], 30.0

    for day in range(first_day(p), TODAY + 1):
        n = day - first_day(p) + 1
        cycle = next((i for i in reversed(range(len(begins))) if begins[i] <= day), None)
        if begins:  # the days before the first period are the end of an earlier cycle
            phase = "Luteal" if cycle is None else _phase(day - begins[cycle], lengths[cycle])
            ago = [_phase(TODAY - begins[-1], lengths[-1]) == "Luteal", phase == "Luteal"]
            shift = int(ago[1]) - int(ago[0])  # luteal effects, relative to today
        else:
            phase, shift = "Unknown", 0
        luteal, menses = phase == "Luteal", phase == "Menstrual"
        row = {"id": key, "study_interval": INTERVAL_1, "day_in_study": n, "lh_phase": None,
               "flow_volume": "Moderate" if menses else "Not at all" if begins else None}

        asleep = float("nan")
        if now:
            here = day == TODAY
            spread = np.std(now["sleepNights"])
            asleep = 60 * (nights[day] if day in nights else
                           np.clip(rng.normal(now["sleepHours"], spread),
                                   now["sleepHours"] - 2.5, now["sleepHours"] + 2.5))
            rest = heart if here else heart + 2.5 * shift + rng.normal(0, 1.5)
            row |= {"sleep_minutes": round(asleep), "resting_hr": rest,
                    "night_hr": rest + 14 + (0 if here else rng.normal(0, 0.3)),
                    "hrv_rmssd": hrv if here else hrv - 6 * shift + rng.normal(0, 0.8),
                    "skin_temp": 34 + (warmer if here else 0.3 * luteal + rng.normal(0, 0.15)),
                    "sleep_efficiency": np.clip(rng.normal(90, 4), 60, 100),
                    "steps": rng.normal(8640, 93)}
        else:
            row |= dict.fromkeys(("sleep_minutes", "sleep_efficiency", "steps", *DEV_COLS))

        short = max(0.0, (420 - asleep) / 60) if now else 0.0
        latent = {"fatigue": 1 + 1.2 * luteal + 1.0 * menses + 0.6 * short,
                  "cramps": 0.3 + 2.5 * menses, "bloating": 1 + 1.0 * luteal + 0.8 * menses,
                  "cravings": 1 + 1.3 * luteal}
        if day in checks:
            scores = checks[day]
        else:
            scores = {s: _score(rng, latent[s]) for s in SYMPTOMS} if begins and \
                rng.random() > 0.15 else {}
        rows.append(row | {f"{s}_score": scores.get(s) for s in SYMPTOMS})

        if p["glucose"] is not None:
            spike = (0.5 * spike + 12 + 12 * luteal + 6 * menses + 5 * short + rng.normal(0, 6))
            level = p["glucose"] + (0 if day == TODAY else 3 * shift + round(rng.normal(0, 2)))
            readings.append(pd.DataFrame({
                "id": key, "study_interval": INTERVAL_1, "day_in_study": n,
                "timestamp": [f"{m // 60:02d}:{m % 60:02d}:00" for m in range(0, 1440, 5)],
                "glucose_value": _glucose(rng, level, spike, day == TODAY)}))
    glucose = pd.concat(readings, ignore_index=True) if readings else pd.DataFrame()
    return pd.DataFrame(rows), glucose


def _hide_unclear_phase(rows: pd.DataFrame, p: dict) -> pd.DataFrame:
    """Cycles that vary a lot get no phase, only a window for the next period, from the shortest
    to the longest cycle completed so far."""
    rows["window_from"] = rows["window_to"] = np.nan
    if p["cycle"]["mode"] != "variable":
        return rows
    begins = [d - first_day(p) + 1 for d in starts(p)]
    for i, begin in enumerate(begins[2:], start=2):
        done = np.diff(begins[:i + 1])
        since = rows["day_in_study"] >= begin
        rows.loc[since, ["window_from", "window_to"]] = begin + done.min(), begin + done.max()
    rows["calendar_phase"], rows["calendar_cycle_length"] = "Unknown", np.nan
    return rows


def build() -> tuple[pd.DataFrame, pd.DataFrame]:
    """The same table the models are trained on, for these four people, and the glucose readings.

    The steps after the raw days are the pipeline's own (`pipeline.build_model_table`)."""
    daily, glucose = [], []
    for i, (key, p) in enumerate(load().items()):
        rows, readings = _days(key, p, [SEED, i])
        daily.append(_hide_unclear_phase(calendar_phases(rows), p))
        glucose.append(readings)
    readings = pd.concat([g for g in glucose if len(g)], ignore_index=True)
    table = pd.concat([d.astype({c: float for c in d if c.endswith("_score") or c in (
        "sleep_minutes", "sleep_efficiency", "steps", *DEV_COLS)}) for d in daily])
    table = past_baseline_deviation(table, DEV_COLS)
    table = table.merge(label_high_cv(daily_cgm_metrics(readings)), on=KEYS, how="left")
    table = add_next_day(table, "high_cv")
    for s in SYMPTOMS:
        table[f"{s}_high"] = symptom_high(table, s)
        table = add_next_day(table, f"{s}_high")
    return add_model_features(table).set_index(["id", "day_in_study"]), readings
