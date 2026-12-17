"""scripts/build_personas.py: segment rules, suppression, and what reaches personas.json."""

import importlib.util
import json
from pathlib import Path

import numpy as np
import pandas as pd
import pytest

REPO = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("build_personas", REPO / "scripts/build_personas.py")
bp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bp)

BASE = {"observed_days": 60, "diary_pct": 0.0, "cgm_pct": 0.0, "cgm_days": 0,
        "fitbit_pct": 0.0, "hormone_days": 0, "n_cycles": 0, "cycle_len": np.nan,
        "cycle_spread": np.nan, "n_lh_peaks": 0, "cycles_from_mira": False,
        "sleep_hours": 7.0, "sleep_sd": 0.8, "resting_hr": 60.0, "glucose_mgdl": np.nan,
        "fatigue_score": np.nan}
KINDS = {
    "maya": dict(study_interval=2022, diary_pct=80, cgm_pct=90, cgm_days=50, fitbit_pct=90,
                 hormone_days=40, n_cycles=2, cycle_len=27, cycle_spread=2, n_lh_peaks=2,
                 glucose_mgdl=99.0, fatigue_score=2.0),
    "nina": dict(study_interval=2024, fitbit_pct=95, hormone_days=30, n_cycles=1,
                 cycle_len=31, cycle_spread=0, cycles_from_mira=True, sleep_hours=7.4),
    "alex": dict(study_interval=2022, fitbit_pct=90, n_cycles=3, cycle_len=33,
                 cycle_spread=14, n_lh_peaks=1, fatigue_score=3.0),
    "sophie": dict(study_interval=2024, fitbit_pct=40),
}


def frame(counts):
    rows, pid = [], 0
    for kind, n in counts.items():
        for i in range(n):
            pid += 1
            r = {**BASE, **KINDS[kind], "id": pid}
            if r["n_cycles"]:
                r["cycle_len"] += i % 5 - 2  # people differ
            rows.append(r)
    return pd.DataFrame(rows)


def template():
    return json.loads((REPO / "personas_template.json").read_text())


def test_segment_rules_first_match_wins():
    pi = frame({"maya": 1, "nina": 1, "alex": 1, "sophie": 1})
    assert list(pi.apply(bp.assign_segment, axis=1)) == [
        "full_coverage_regular", "wearable_no_cgm", "variable_cycles", "no_cycle_boundaries"]
    # a full-coverage person with spread cycles is Alex, not Maya
    r = pi.iloc[0].copy()
    r["cycle_spread"] = 9
    assert bp.assign_segment(r) == "variable_cycles"
    # 2024: two regular Mira-label cycles and no LH-peak check -> Nina, not Alex
    n = pi.iloc[1].copy()
    n["n_cycles"], n["cycle_spread"] = 2, 3
    assert bp.assign_segment(n) == "wearable_no_cgm"
    # 2022: two regular flow cycles but no LH peak found -> Alex
    m = pi.iloc[0].copy()
    m["n_lh_peaks"] = 0
    assert bp.assign_segment(m) == "variable_cycles"


def test_small_segment_is_suppressed_and_keeps_authored_values():
    seg = bp.segments(frame({"maya": 6, "nina": 6, "alex": 3, "sophie": 6}), 5)
    alex = seg.set_index("segment").loc["variable_cycles"]
    assert alex["suppressed"] and pd.isna(alex["cycle_len_median"])
    out = bp.morph(template(), seg, "test")
    assert out["personas"]["alex"]["cycle"] == template()["personas"]["alex"]["cycle"]
    assert out["derived"]["personas"]["alex"]["filled"] == []


def test_morph_fills_values_and_keeps_missing_missing():
    seg = bp.segments(frame({"maya": 6, "nina": 6, "alex": 6, "sophie": 6}), 5)
    out = bp.morph(template(), seg, "test")
    maya, nina, alex = (out["personas"][k] for k in ("maya", "nina", "alex"))
    # Maya-segment lengths 25, 26, 27, 28, 29, 25 -> median 26.5, rounded half up to 27
    assert maya["glucose"] == 99 and maya["energy"] == 2 and maya["cycle"]["len"] == 27
    assert maya["summary"].startswith("Regular 27-day cycle")
    assert not any(isinstance(v, float) and v != v for v in maya["health"].values())
    assert maya["cycle"]["starts"][-1] == template()["personas"]["maya"]["cycle"]["starts"][-1]
    assert nina["glucose"] is None and alex["glucose"] is None  # no CGM: null, never 0
    assert nina["energy"] == template()["personas"]["nina"]["energy"]  # no diary: authored
    assert out["derived"]["personas"]["nina"]["shareCyclesFromMiraLabels"] == 1.0
    lo, hi = alex["cycle"]["minLen"], alex["cycle"]["maxLen"]
    assert lo < alex["cycle"]["len"] < hi and f"{lo} to {hi} days" in alex["summary"]
    assert len(maya["health"]["sleepNights"]) == 14
    # ranges are 10th-90th percentiles, not min-max (alex lengths 31, 31, 32, 33, 34, 35)
    a = seg.set_index("segment").loc["variable_cycles"]
    assert a["cycle_len_p10"] == 31 and a["cycle_len_p90"] < 35


def test_no_ids_or_days_in_outputs():
    seg = bp.segments(frame({"maya": 6, "nina": 6, "alex": 6, "sophie": 6}), 5)
    assert not {"id", "day_in_study", "cycle_id"} & set(seg.columns)
    text = json.dumps(bp.morph(template(), seg, "test")["derived"])
    assert "day_in_study" not in text and '"id"' not in text


def test_period_starts_and_mira_cycles():
    days = list(range(1, 71))
    flow = ["Moderate" if d in (1, 2, 29, 30, 57) else "Not at all" for d in days]
    mira = ["Menstrual" if d in (1, 2, 29, 30, 57) else "Follicular" for d in days]
    daily = pd.DataFrame({"id": 1, "study_interval": 2022, "day_in_study": days,
                          "flow_volume": flow, "mira_phase": mira, "lh": 5.0})
    assert list(bp.build_cycle_summary(daily)["cycle_length"]) == [28, 28]
    assert list(bp.mira_cycle_lengths(daily)["cycle_length"]) == [28, 28]


def test_real_run_refuses_low_threshold(monkeypatch):
    monkeypatch.setattr("sys.argv", ["build_personas.py", "--min-participants", "2"])
    with pytest.raises(SystemExit):
        bp.main()


def test_energy_scale():
    assert [bp.energy_from_fatigue(f) for f in (0, 1, 2, 3, 3.5, 5)] == [4, 3, 2, 2, 1, 1]


def test_duplicate_sleep_rows_count_once(monkeypatch):
    rows = pd.DataFrame({"id": 1, "study_interval": 2024, "sleep_end_day_in_study": [5, 5, 5, 6],
                         "minutesasleep": [420, 420, 420, 0], "mainsleep": True})
    monkeypatch.setattr(bp, "read_table", lambda *a, **k: rows)
    night = bp.sleep_per_night(False)
    assert list(night["sleep_hours"]) == [7.0]  # duplicates once, a 0 is no reading
