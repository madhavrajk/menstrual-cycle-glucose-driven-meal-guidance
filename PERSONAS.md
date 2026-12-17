# Tide personas

Tide is our cycle-aware nutrition prototype. We use four personas to show how the app should behave when the data behind it is rich, partial, irregular or missing.

The personas are **fictional people based on real mcPHASES data**. Each one represents a group of participant-intervals that share a data-coverage and cycle pattern (a "segment"). Their cycle lengths, sleep, resting heart rate, glucose and energy come from that group's statistics wherever the data has them. We use only group-level statistics, as our [data rules](README.md#data-rules-physionet-data-use-agreement) require: no persona is a real participant, and no individual record, id, date or time series is copied into the output.

- [`personas_template.json`](personas_template.json): the authored version of each persona (names, diet, cooking time, recommended meal, app scenario and example readings). Every value in it is an authored example.
- [`scripts/build_personas.py`](scripts/build_personas.py): applies the method below to the processed mcPHASES outputs and writes `personas.json` (the template with data-derived values filled in) and `data/processed/persona_segments.csv` (segment-level aggregates only, kept out of git). The `derived` block in `personas.json` lists which fields came from the data and how many participants each segment has.

The committed [`personas.json`](personas.json) was made from the real data. Maya, Nina and Alex use their group's statistics. Sophie's group has fewer than 5 people, so Sophie keeps the authored values. The tide app reads this file, so it shows the same four people and numbers (see [The personas in the app](#the-personas-in-the-app)).

## Method

1. **Start from the cleaned pipeline outputs.** The method uses `coverage_report.csv`, `cycle_summary.csv` and `daily_master_labeled.csv`, plus sleep, resting heart rate and glucose from the original download.
2. **Summarize each participant-interval first.** Sleep, resting heart rate, glucose, fatigue and cycle length are averaged per person before anything else, so each person counts once.
3. **Assign each participant-interval to one segment** (the first match wins, so the segments don't overlap):

   | Persona | Segment | Rule |
   |---|---|---|
   | Alex | Variable cycles | At least 2 cycles, and cycle lengths spread by 8+ days or no qualifying LH peak |
   | Maya | Full coverage, regular | 2022, CGM on 50%+ of days, diary on 50%+ of days, at least one provisional LH peak, cycle spread under 8 days |
   | Nina | Wearable, no CGM | No CGM days, Fitbit data on 50%+ of days, hormone data present, at least one cycle, cycle spread under 8 days |
   | Sophie | No usable cycle boundaries | No cycle could be identified from flow or Mira labels |

4. **Protect privacy.**
   - A segment needs at least 5 distinct participants, or its statistics are suppressed (written as null) and the persona keeps its authored values.
   - Ranges use the 10th and 90th percentiles, never the min or max.
   - No ids, cycle ids or study days are written out.
5. **Morph into a persona.**
   - Cycle length comes from the segment median. For variable cycles, the predicted window comes from the 10th to 90th percentile.
   - Example sleep, resting heart rate and glucose come from segment medians.
   - Energy comes from the segment's median self-reported fatigue.
   - Day-by-day example data (like a few weeks of sleep) is sampled from the segment's typical values with a fixed seed. It is not copied from anyone's series.
6. **Keep missing data missing.** A reading of 0 is treated as no reading. If a segment has no CGM, the persona's glucose is null, not zero.

### A note on 2024 cycles

2024 has no recorded menstrual flow, so `cycle_summary.csv` has no 2024 cycles. For segments where flow-based cycles don't exist, the method estimates cycle length from Mira's own phase labels (a cycle starts on the first day of each run of "Menstrual"). These estimates are lower confidence and are counted in `shareCyclesFromMiraLabels` so we can report them honestly.

## Why these four

While preparing MCPHASES we found a few things that shaped the app:

- **Data coverage is uneven.** 2022 has symptom diaries, bleeding reports and CGM. 2024 has hormone and wearable data but almost no diary entries, no recorded flow and no CGM.
- **Missing is not zero.** Missing 2024 CGM should never be read as zero glucose. The app follows the same rule.
- **Phase labels are uncertain.** Our LH-based labeling is exploratory and not clinically validated. Of 70 cycles inspected, 59 had a provisional LH peak and 11 didn't. 3,913 of 5,659 participant-days were left unclassified. Where both labels existed, about 88% (1,536 of 1,746) agreed with Mira, which describes agreement, not accuracy.
- **Cycle boundaries depend on bleeding reports.** Missing bleeding entries can create false boundaries, and only cycles of 18 to 45 days were inspected.
- **Wearable records aren't proof of wear.** The Fitbit indicator shows that step records exist, not verified wear time.

## The personas

These are the current values in `personas.json`. **Bold** values come from mcPHASES group statistics, and the rest are authored. Energy maps the segment's median fatigue (0 "not at all" to 5 "very high") to the app's scale: under 1 great, under 2 good, under 3.5 okay (so "moderate" fatigue shows as okay), otherwise low. Sleep is the longest main sleep each night, so a night recorded twice is counted once. Example nights of sleep are sampled with a fixed seed around the segment median, using the segment's typical night-to-night spread.

| | Maya Chen | Nina Patel | Alex Morgan | Sophie Williams |
|---|---|---|---|---|
| Segment | Full coverage, regular | Wearable, no CGM | Variable cycles | No usable cycle boundaries |
| People in the segment | 26 | 14 | 10 | Fewer than 5 |
| Cycle | **30 days** | **31 days** | **25 to 33 days** (10th to 90th percentile) | No history |
| Today in the prototype | Day 22, luteal | Day 8, follicular | Day 17 since period, phase uncertain | Unknown |
| Devices | Fitbit, CGM | Fitbit | Fitbit | None |
| Glucose | **112 mg/dL** | Not available | Not available | Not available |
| Sleep | **6h 43m** | **8h 36m** | **7h 25m** | Not available |
| Resting heart rate | **66 bpm** | **72 bpm** | **71 bpm** | Not available |
| Energy | **Okay** | Good (authored: no usable diary data in this segment) | **Okay** | Not reported yet |
| Diet (authored) | Omnivore, peanut allergy | Vegetarian | Pescatarian | Omnivore |
| Cooking time (authored) | About 35 minutes | About 15 minutes | About 20 minutes | 10 to 20 minutes |
| Recommended meal (authored) | Dinner: black bean and sweet potato chili | Lunch: chickpea and quinoa bowl | Dinner: salmon, rice and roasted vegetables | Breakfast: overnight oats with berries |

Diet, cooking time and meals aren't in mcPHASES, so they're authored design choices, not data. A person with data in both 2022 and 2024 can be in two segments.

### Maya: full coverage
Rich 2022-style data: CGM, diary and a provisional LH peak. Tide can show an estimated phase, a single predicted date, wearable trends and glucose context. Even here, the phase is called an estimate.

### Nina: wearable, no CGM
The 2024 pattern. Glucose is hidden or marked "no sensor connected". Guidance leans on sleep, resting heart rate and check-ins. Her cycle length may come from Mira labels, which we flag as lower confidence.

### Alex: variable cycles
Cycles that vary a lot, or have no qualifying LH peak. Tide doesn't label a phase for Alex and shows the next period as a window. General guidance and self-reports come first.

### Sophie: no usable history
No cycle boundaries could be found. Tide shows onboarding, explains how estimates work, asks for a period date, and gives general guidance only. Insights say there isn't enough data yet.

## The personas in the app

`make app` opens as Maya, and Settings switches to Nina, Alex or Sophie. [`src/mealguide/app/personas.py`](src/mealguide/app/personas.py) reads `personas.json`, so if the file is rebuilt, the app follows.

- **Taken from the file as it is:** names, cycle lengths and period dates, devices, today's readings and energy, the last two weeks of sleep, the week's check-ins, diet, allergies and cooking time.
- **Made up around those numbers, with a fixed seed:** earlier days, which the app needs to say what's usual for someone and to make a forecast.
- **Worked out by the app:** the phase, tomorrow's forecast, the "above your usual" notes and the meals. The meals, tips and notes written in `personas.json` aren't shown.
- The app calls the real date "today", where the prototype's is always December 16.
- The planner has no pescatarian option, so Alex gets vegetarian meals. For Sophie's 10 to 20 minutes it uses 20.

## Rules all personas follow

1. Labeled: every health reading in the prototype is marked as simulated, because no reading belongs to a real person.
2. No zeros for missing data: null means not available.
3. No precise predictions without enough information: variable cycles get a window, no history gets no prediction.
4. Phases are estimates, with an explanation of what they're based on.
5. Diet and allergies come first in every meal suggestion.
6. No medical claims. Tide gives general food guidance and doesn't diagnose anything.

## Reproduce

From the project root, after the Step 1 pipeline has written `daily_master_labeled.csv`, `cycle_summary.csv` and `coverage_report.csv` to `data/processed/` (with the original ZIP in `data/raw/`):

```
python scripts/build_personas.py
```

It prints how many participants each segment has, which were suppressed, and which fields it filled for each persona. `python scripts/build_personas.py --synthetic` runs it on the repo's synthetic data instead (after `make synthetic`) and writes to `data/synthetic/`, so it can't overwrite real output. Check the printout and `personas.json` before committing it: it should hold only segment-level values.
