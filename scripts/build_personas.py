"""Build Tide's four personas from segment-level mcPHASES statistics (see PERSONAS.md).

    python scripts/build_personas.py              real data (after the Step 1 pipeline)
    python scripts/build_personas.py --synthetic  the repo's synthetic data, to test the code

Real data needs, under MCPHASES_HOME (see .env):
    data/processed/daily_master_labeled.csv, cycle_summary.csv, coverage_report.csv
    data/raw/<mcPHASES zip>  (sleep, resting heart rate and glucose are read from it)
The synthetic run has no coverage_report.csv or cycle_summary.csv, so it rebuilds both
with the same rules as Ava's Step 1 scripts.

Writes
    personas.json                                  personas_template.json with data-derived
                                                   values filled in (aggregates only)
    <processed>/persona_segments.csv               segment-level aggregates (stays out of git)
A synthetic run writes both to data/synthetic/ instead, so it can't overwrite real output.

Privacy rules (PERSONAS.md, step 4): each person counts once; a segment with fewer than 5
distinct participants is suppressed and its persona keeps the authored values; ranges are
10th-90th percentiles, never min or max; no id, cycle id or study day is written out.
Missing stays missing: a 0 from a sensor counts as no reading, and a segment without CGM
gets glucose null, never 0.
"""

import argparse
import copy
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / "src"))

from mealguide import INTERVAL_1, KEYS, paths  # noqa: E402
from mealguide.cgm.daily_metrics import daily_cgm_metrics  # noqa: E402
from mealguide.data.io import read_table  # noqa: E402
from mealguide.features.fitbit_daily import resting_hr_daily  # noqa: E402

PI = ["id", "study_interval"]  # one participant-interval
MIN_PARTICIPANTS = 5
SEED = 6998
SPREAD_LIMIT = 8  # cycle lengths spread by this many days or more = variable
MIN_CYCLE, MAX_CYCLE = 18, 45  # same window as label_phases.py
BLEEDING = {"Light", "Somewhat Light", "Moderate", "Somewhat Heavy", "Heavy", "Very Heavy"}
SYMPTOMS = ["fatigue", "cramps", "bloating", "cravings"]
SEGMENT_ORDER = [  # first match wins
    ("variable_cycles", "alex"),
    ("full_coverage_regular", "maya"),
    ("wearable_no_cgm", "nina"),
    ("no_cycle_boundaries", "sophie"),
]
TODAY = 45  # personas_template.json: day 45 = Dec 16, the prototype's "today"


# ---------- inputs ----------

def _period_starts(daily: pd.DataFrame) -> pd.DataFrame:
    """First bleeding day after a non-bleeding or unobserved day (inspect_cycles.py)."""
    d = daily.sort_values(KEYS).copy()
    d["bleeding"] = d["flow_volume"].isin(BLEEDING)
    g = d.groupby(PI)
    prev_day, prev_bleed = g["day_in_study"].shift(), g["bleeding"].shift()
    start = d["bleeding"] & (prev_day.ne(d["day_in_study"] - 1) | prev_bleed.ne(True))
    return d.loc[start, KEYS]


def build_cycle_summary(daily: pd.DataFrame) -> pd.DataFrame:
    """Flow-based cycles with the provisional LH-peak rule from label_phases.py."""
    starts = _period_starts(daily)
    rows = []
    for (pid, interval), grp in daily.groupby(PI):
        days = sorted(starts.loc[(starts["id"] == pid) & (starts["study_interval"] == interval),
                                 "day_in_study"].astype(int).unique())
        for s, e in zip(days, days[1:], strict=False):
            if not MIN_CYCLE <= e - s <= MAX_CYCLE:
                continue
            cand = grp[(grp["day_in_study"] >= s + 5) & (grp["day_in_study"] <= e - 8)
                       & grp["lh"].notna()]
            quality = "no_valid_lh_peak"
            if len(cand) >= 3:
                peak, base = cand["lh"].max(), cand["lh"].median()
                if base > 0 and peak >= 10.0 and peak / base >= 2.5:
                    quality = "provisional_lh_peak"
            rows.append({"id": pid, "study_interval": interval, "cycle_length": e - s,
                         "phase_quality": quality})
    return pd.DataFrame(rows, columns=PI + ["cycle_length", "phase_quality"])


def build_coverage(daily: pd.DataFrame, synthetic: bool) -> pd.DataFrame:
    """Same counts as coverage_report.py (steps records stand in for Fitbit data)."""
    d = daily[KEYS].copy()
    sym = [c for c in SYMPTOMS if c in daily]
    horm = [c for c in ("lh", "estrogen", "estrogen_raw", "pdg") if c in daily]
    d["has_diary"] = daily[sym].notna().any(axis=1)
    d["has_hormones"] = daily[horm].notna().any(axis=1)
    def keyset(table):
        return set(read_table(table, synthetic, usecols=KEYS).itertuples(index=False, name=None))

    k = list(d[KEYS].itertuples(index=False, name=None))
    steps, glucose = keyset("steps"), keyset("glucose")
    d["has_fitbit_data"] = [x in steps for x in k]
    d["has_cgm"] = [x in glucose for x in k]
    cov = d.groupby(PI).agg(observed_days=("day_in_study", "nunique"),
                            diary_days=("has_diary", "sum"),
                            hormone_days=("has_hormones", "sum"),
                            fitbit_data_days=("has_fitbit_data", "sum"),
                            cgm_days=("has_cgm", "sum")).reset_index()
    cov["diary_pct"] = 100 * cov["diary_days"] / cov["observed_days"]
    cov["cgm_pct"] = 100 * cov["cgm_days"] / cov["observed_days"]
    return cov


def mira_cycle_lengths(daily: pd.DataFrame) -> pd.DataFrame:
    """Cycle lengths from Mira's labels: a cycle starts on the first day of each run of
    'Menstrual'. Used only where no flow-based cycle exists (all of 2024)."""
    d = daily.sort_values(KEYS)
    rows = []
    for (pid, interval), grp in d.groupby(PI):
        men = grp["mira_phase"].astype(str).str.lower().eq("menstrual").to_numpy()
        day = grp["day_in_study"].to_numpy()
        starts = [day[i] for i in range(len(day))
                  if men[i] and (i == 0 or not men[i - 1] or day[i - 1] != day[i] - 1)]
        for s, e in zip(starts, starts[1:], strict=False):
            if MIN_CYCLE <= e - s <= MAX_CYCLE:
                rows.append({"id": pid, "study_interval": interval, "cycle_length": e - s})
    return pd.DataFrame(rows, columns=PI + ["cycle_length"])


def load(synthetic: bool):
    src = paths.SYNTHETIC if synthetic else paths.PROCESSED
    if not (src / "daily_master_labeled.csv").exists():
        raise SystemExit(f"No daily_master_labeled.csv in {src}. "
                         + ("Run `make synthetic` first." if synthetic
                            else "Run the Step 1 pipeline first (make step1)."))
    daily = pd.read_csv(src / "daily_master_labeled.csv")
    if "cravings" not in daily and "foodcravings" in daily:
        daily = daily.rename(columns={"foodcravings": "cravings"})
    cyc_path, cov_path = src / "cycle_summary.csv", src / "coverage_report.csv"
    if not synthetic and not (cyc_path.exists() and cov_path.exists()):
        raise SystemExit(f"Missing {cyc_path.name} or {cov_path.name} in {src}. "
                         "Run the Step 1 pipeline first (make step1).")
    cycles = pd.read_csv(cyc_path) if cyc_path.exists() else build_cycle_summary(daily)
    coverage = pd.read_csv(cov_path) if cov_path.exists() else build_coverage(daily, synthetic)
    return daily, cycles, coverage


# ---------- per participant-interval ----------

def _positive(s: pd.Series) -> pd.Series:
    return s.where(s > 0)  # a 0 from a sensor is no reading


def sleep_per_night(synthetic: bool) -> pd.DataFrame:
    """Hours asleep per night: the longest main sleep ending that day. Unlike summing
    (sleep_daily), this can't double-count a night whose record appears more than once."""
    cols = ["id", "study_interval", "sleep_end_day_in_study", "minutesasleep", "mainsleep"]
    s = read_table("sleep", synthetic, usecols=cols)
    s = s[s["mainsleep"].astype(str).str.lower().isin(["true", "1"])]
    s = s.rename(columns={"sleep_end_day_in_study": "day_in_study"})
    night = s.groupby(KEYS, as_index=False)["minutesasleep"].max()
    night["sleep_hours"] = _positive(night["minutesasleep"]) / 60
    return night[night["sleep_hours"] <= 16]  # longer isn't one night's sleep


def per_interval(daily, cycles, coverage, synthetic: bool) -> pd.DataFrame:
    pi = coverage[PI + ["observed_days", "diary_pct", "cgm_pct", "cgm_days",
                        "fitbit_data_days", "hormone_days"]].copy()
    pi["fitbit_pct"] = 100 * pi["fitbit_data_days"] / pi["observed_days"]

    flow = cycles.groupby(PI).agg(
        n_flow_cycles=("cycle_length", "size"),
        flow_len_median=("cycle_length", "median"),
        flow_spread=("cycle_length", lambda s: s.max() - s.min()),
        n_lh_peaks=("phase_quality", lambda s: (s == "provisional_lh_peak").sum()),
    ).reset_index()
    mira = mira_cycle_lengths(daily).groupby(PI).agg(
        n_mira_cycles=("cycle_length", "size"),
        mira_len_median=("cycle_length", "median"),
        mira_spread=("cycle_length", lambda s: s.max() - s.min()),
    ).reset_index()
    pi = pi.merge(flow, on=PI, how="left").merge(mira, on=PI, how="left")
    for c in ("n_flow_cycles", "n_mira_cycles", "n_lh_peaks"):
        pi[c] = pi[c].fillna(0).astype(int)
    use_flow = pi["n_flow_cycles"] > 0
    pi["cycles_from_mira"] = ~use_flow & (pi["n_mira_cycles"] > 0)
    pi["n_cycles"] = np.where(use_flow, pi["n_flow_cycles"], pi["n_mira_cycles"])
    pi["cycle_len"] = np.where(use_flow, pi["flow_len_median"], pi["mira_len_median"])
    pi["cycle_spread"] = np.where(use_flow, pi["flow_spread"], pi["mira_spread"])

    fat = daily[PI].copy()
    fat["fatigue_score"] = pd.to_numeric(daily.get("fatigue_score"), errors="coerce")
    pi = pi.merge(fat.groupby(PI, as_index=False)["fatigue_score"].median(), on=PI, how="left")

    sl = sleep_per_night(synthetic)
    rhr = resting_hr_daily(synthetic)
    cgm = daily_cgm_metrics(read_table("glucose", synthetic,
                                       usecols=KEYS + ["timestamp", "glucose_value"]))
    cgm = cgm[cgm["cgm_valid"]].reset_index() if "id" not in cgm else cgm[cgm["cgm_valid"]]
    cgm["glucose_mgdl"] = _positive(cgm["glucose_mean"])
    for df, col in ((sl, "sleep_hours"), (rhr, "resting_hr"), (cgm, "glucose_mgdl")):
        pi = pi.merge(df.groupby(PI, as_index=False)[col].median(), on=PI, how="left")
    sd = sl.groupby(PI, as_index=False)["sleep_hours"].std().rename(
        columns={"sleep_hours": "sleep_sd"})  # night-to-night variation within a person
    return pi.merge(sd, on=PI, how="left")


def assign_segment(r) -> str | None:
    n, spread = r["n_cycles"], r["cycle_spread"]
    regular = n >= 1 and pd.notna(spread) and spread < SPREAD_LIMIT
    # Step 1 looks for LH peaks only in flow-based (2022) cycles, so "no LH peak" can only
    # count against cycles it actually checked, not Mira-label cycles (2024)
    no_peak = r["n_lh_peaks"] == 0 and not r["cycles_from_mira"]
    if n >= 2 and (spread >= SPREAD_LIMIT or no_peak):
        return "variable_cycles"
    if (r["study_interval"] == INTERVAL_1 and r["cgm_pct"] >= 50 and r["diary_pct"] >= 50
            and r["n_lh_peaks"] >= 1 and regular):
        return "full_coverage_regular"
    if r["cgm_days"] == 0 and r["fitbit_pct"] >= 50 and r["hormone_days"] > 0 and regular:
        return "wearable_no_cgm"
    if n == 0:
        return "no_cycle_boundaries"
    return None  # fits no persona; counted, not used


# ---------- segment aggregates ----------

STATS = ["cycle_len", "sleep_hours", "sleep_sd", "resting_hr", "glucose_mgdl", "fatigue_score"]


def segments(pi: pd.DataFrame, min_participants: int) -> pd.DataFrame:
    pi = pi.copy()
    pi["segment"] = pi.apply(assign_segment, axis=1)
    rows = []
    for seg, _ in SEGMENT_ORDER + [(None, None)]:
        part = pi[pi["segment"].isna()] if seg is None else pi[pi["segment"] == seg]
        n_people = part["id"].nunique()
        row = {"segment": seg or "unassigned", "participant_intervals": len(part),
               "participants": n_people}
        ok = seg is not None and n_people >= min_participants
        row["suppressed"] = seg is not None and not ok
        # each person counts once: average a person's intervals first
        person = part.groupby("id")[STATS + ["cycles_from_mira"]].mean(numeric_only=True)
        for col in STATS:
            v = person[col].dropna()
            row[f"{col}_n"] = int(v.size) if ok else None
            enough = ok and v.size >= min_participants
            row[f"{col}_median"] = round(float(v.median()), 2) if enough else None
            row[f"{col}_p10"] = round(float(v.quantile(0.10)), 2) if enough else None
            row[f"{col}_p90"] = round(float(v.quantile(0.90)), 2) if enough else None
        row["shareCyclesFromMiraLabels"] = (round(float(part["cycles_from_mira"].mean()), 2)
                                            if ok and len(part) else None)
        rows.append(row)
    return pd.DataFrame(rows)


# ---------- morph into personas ----------

def _clean(rec: dict) -> dict:
    """pandas stores a missing statistic as NaN; make it None so it can't leak through."""
    return {k: (None if isinstance(v, float) and not np.isfinite(v) else v)
            for k, v in rec.items()}


def _round(x: float) -> int:
    return int(np.floor(x + 0.5))  # 26.5 -> 27, not Python's round-half-to-even


def _hm(hours: float) -> str:
    m = _round(hours * 60)
    return f"{m // 60}h {m % 60:02d}m"


def energy_from_fatigue(f: float) -> int:
    """Median fatigue (0 'Not at all', 1 'Very Low', 2 'Low', 3 'Moderate', 4 'High',
    5 'Very High') -> the app's energy (1 low, 2 okay, 3 good, 4 great)."""
    return 4 if f < 1 else 3 if f < 2 else 2 if f < 3.5 else 1


def _sample_nights(rng, med, sd, n=14) -> list[float]:
    """Two weeks of example nights around the segment median, with the segment's typical
    night-to-night spread. Sampled, not copied from anyone's series."""
    sd = 0.75 if sd is None or not np.isfinite(sd) else sd
    return [round(float(x), 1) for x in np.clip(rng.normal(med, sd, n), med - 2.5, med + 2.5)]


def morph(template: dict, seg: pd.DataFrame, source: str, seed: int = SEED) -> dict:
    out = copy.deepcopy(template)
    rng = np.random.default_rng(seed)
    by = {r["segment"]: _clean(r) for r in seg.to_dict("records")}
    derived = {}
    for segname, key in SEGMENT_ORDER:
        p, s = out["personas"][key], by[segname]
        filled = []
        if s["suppressed"] or key == "sophie":
            derived[key] = {"segment": segname, "participants": s["participants"],
                            "suppressed": bool(s["suppressed"]), "filled": []}
            continue
        cyc = p["cycle"]
        if s["cycle_len_median"] is not None:
            last = cyc["starts"][-1]  # keep today's cycle day as authored
            if cyc["mode"] == "variable":
                lo, hi = _round(s["cycle_len_p10"]), _round(s["cycle_len_p90"])
                cyc.update(len=_round(s["cycle_len_median"]), minLen=lo, maxLen=hi)
                lens = sorted(int(x) for x in rng.integers(lo, hi + 1, cyc["historyCycles"]))
                lens[0], lens[-1] = lo, hi  # the window the app shows
                cyc["historyLens"] = [int(x) for x in rng.permutation(lens)]
                cyc["starts"] = [last - cyc["historyLens"][-1], last]
                p["summary"] = p["summary"].replace(
                    p["summary"].split(",")[0], f"Variable cycles of {lo} to {hi} days")
                ins = p["insights"]
                ins["title"] = f"Your cycles vary a lot, from {lo} to {hi} days."
                filled += ["cycle.len", "cycle.minLen", "cycle.maxLen", "cycle.historyLens"]
            else:
                L = _round(s["cycle_len_median"])
                cyc.update(len=L, historyLens=[L] * cyc["historyCycles"])
                cyc["starts"] = [last - L * i for i in range(len(cyc["starts"]) - 1, -1, -1)]
                old = p["summary"].split(",")[0]
                p["summary"] = p["summary"].replace(old, f"Regular {L}-day cycle")
                filled += ["cycle.len", "cycle.historyLens"]
        h = p["health"]
        if s["sleep_hours_median"] is not None:
            sh = s["sleep_hours_median"]
            h.update(sleep=_hm(sh), sleepHours=round(sh, 1),
                     sleepNights=_sample_nights(rng, sh, s["sleep_sd_median"]))
            if key == "nina":
                p["insights"]["text"] = (f"Based on your Fitbit and check-ins. You sleep about "
                                         f"{sh:.1f} hours on most nights.")
            filled += ["health.sleep", "health.sleepHours", "health.sleepNights"]
        if s["resting_hr_median"] is not None:
            r = _round(s["resting_hr_median"])
            h.update(rhr=f"{r} bpm", restingHr=r)
            filled += ["health.rhr", "health.restingHr"]
        sleep_txt = (f"{h['sleepHours']:.1f} hours" if key == "nina" else h["sleep"])
        rhr_txt = h["restingHr"] or h["rhr"].split()[0]
        h["line"] = f"Slept {sleep_txt}. Resting heart rate {rhr_txt}."
        if key == "maya" and s["glucose_mgdl_median"] is not None:
            p["glucose"] = _round(s["glucose_mgdl_median"])
            filled.append("glucose")
        if key != "maya":
            p["glucose"] = None  # no CGM in these segments: missing, never 0
        if s["fatigue_score_median"] is not None:
            p["energy"] = energy_from_fatigue(s["fatigue_score_median"])
            filled.append("energy")
        derived[key] = {"segment": segname, "participants": int(s["participants"]),
                        "suppressed": False, "filled": filled,
                        "shareCyclesFromMiraLabels": s["shareCyclesFromMiraLabels"]}
    out["note"] = ("All people, dates and measurements are synthetic. Fields listed under "
                   f"'derived' come from segment-level aggregates of {source} computed by "
                   "scripts/build_personas.py; all other values are authored. Names, diets, "
                   "meals and app scenarios are authored.")
    out["derived"] = {"source": source, "minParticipants": MIN_PARTICIPANTS, "seed": seed,
                      "personas": derived}
    return out


def main() -> None:
    global MIN_PARTICIPANTS
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--synthetic", action="store_true", help="use data/synthetic/ (testing)")
    ap.add_argument("--min-participants", type=int, default=MIN_PARTICIPANTS,
                    help="suppression threshold (keep 5 for real data)")
    args = ap.parse_args()
    if not args.synthetic and args.min_participants < 5:
        raise SystemExit("Real data must keep --min-participants at 5 or more.")
    MIN_PARTICIPANTS = args.min_participants

    daily, cycles, coverage = load(args.synthetic)
    pi = per_interval(daily, cycles, coverage, args.synthetic)
    seg = segments(pi, args.min_participants)

    seg_dir = paths.SYNTHETIC if args.synthetic else paths.PROCESSED
    json_out = paths.SYNTHETIC / "personas.json" if args.synthetic else REPO / "personas.json"
    seg.to_csv(seg_dir / "persona_segments.csv", index=False)
    template = json.loads((REPO / "personas_template.json").read_text())
    source = "the repo's synthetic test data" if args.synthetic else "MCPHASES"
    personas = morph(template, seg, source)
    json_out.write_text(json.dumps(personas, indent=2, ensure_ascii=False) + "\n")

    print(f"Segments ({'synthetic' if args.synthetic else 'real'} data; "
          f"suppressed below {args.min_participants} participants):")
    for r in seg.to_dict("records"):
        flag = "  SUPPRESSED, authored values kept" if r["suppressed"] else ""
        print(f"  {r['segment']:<22} {r['participants']:>3} participants "
              f"({r['participant_intervals']} participant-intervals){flag}")
    for key, d in personas["derived"]["personas"].items():
        print(f"  {key}: filled {', '.join(d['filled']) or 'nothing (authored values kept)'}")
    print(f"Wrote {json_out} and {seg_dir / 'persona_segments.csv'}")


if __name__ == "__main__":
    main()
