# Final plan, Nov 23 – Dec 11: Sensing-Driven Meal Guidance

*Status checked Dec 17: ticked boxes are done. Notes in italics say where the result differs
from the plan.*

## At a glance

All three research questions now have results:
- Step 1: glucose by phase.
- Step 2: next-day forecasts and `get_forecast`.
- Step 3: the 300-plan grounded vs ungrounded evaluation.

What's left is three things:

1. **The application.** We're building the full app, not a demo notebook or a dashboard on
   its own. A user fills in a short questionnaire, sees what phase they're in and what
   tomorrow looks like, logs how they feel, and gets a checked meal plan with the evidence
   behind it.
2. **Closing the analysis gaps.** RQ3 hand review and CIs, one paired test for Step 2, the
   Step 1 figures in shareable form, and four open decisions.
3. **The report, slides, and a clean public release** by Fri, Dec 11.

| Dates | Focus |
|---|---|
| Mon Nov 23 – Wed Nov 25 | Decisions, app skeleton end to end, analysis gaps closed |
| Thu Nov 26 – Sun Nov 29 | Thanksgiving: optional and light; nothing is due |
| Mon Nov 30 – Wed Dec 2 | App feature-complete; **app freeze Wed Dec 2** |
| Thu Dec 3 – Sun Dec 6 | Report draft; app deployed and tested by all three |
| Mon Dec 7 – Thu Dec 10 | Slides, final report, release review, tagged release |
| **Fri Dec 11** | **Submit** |

Check-ins: Mon Nov 23 (decisions, below), Wed Nov 25, Wed Dec 2 (app freeze),
Sun Dec 6 (report draft read-through), Thu Dec 10 (final).

## Where things stand (Nov 22)

| | Done and merged | Left |
|---|---|---|
| **Ava** (Step 1) | Replication on real data, written up (`docs/step1_results_template.md`); glucose variability by phase (CV, MAGE, TIR) with figures; LH coverage widened to 41% overall / 63% in 2022 (exploratory); per-day coverage rules; calendar phase; 20 synthetic profiles; demo notebook with a fixed forecast | Shareable figures (today's include participant dots, which can't leave her machine); report section |
| **Madhav** (Step 2) | Real-data model grid, calendar vs LH phase, headline model, SHAP, thresholds, `get_forecast`, frozen results (`docs/step2_results.md`) | Paired test for the cramps result; report section |
| **Sneha** (Step 3) | Schema, retrieval, prompts, local LLM, end-to-end pipeline, 300-plan RQ3 run with claims audit v1 and v2 | 40-plan hand review; bootstrap CIs per planner; swap in `get_forecast`; report section |
| **App** | `app/README.md` only | Everything below |

Cut, as the catch-up plan allowed: mediation analysis, sensor ablation, and the wear-gap
analysis. LightGBM was run and lost to LR, so it stays in the results as a comparison.

## Decisions for Mon, Nov 23

Each takes five minutes and unblocks code. Record the outcomes in `docs/decisions.md`.

- [ ] **Fatigue target ≥ 3 or ≥ 4?** At ≥ 3, fatigue is "high" on 56% of days and the app
  would warn on 59% of them. Suggested: ≥ 4 for fatigue only. Madhav reruns `make model`
  (about 15 minutes) if it changes.
- [ ] **Luteal portions on or off?** Suggested: off, as now. The evidence is about intake,
  not about symptoms improving.
- [ ] **Mood:** we don't forecast it, so the B6 card can never fire. Suggested: drop the
  card from the app and mention it in the report.
- [ ] **LLM in the app.** The public app runs on synthetic data only:
  - Suggested: rule-based plans in the public app.
  - The grounded LLM (Ollama) when someone runs the app locally.
  - Real participant days only ever in local mode, with the local model.
  - Has the instructor replied about LLM use? If not, this plan already complies.

## The application

### What a user does

1. **Welcome:** what the app does and doesn't do (general guidance, not medical advice; see
   a clinician for severe pain), and that everything stays in the browser session.
2. **Questionnaire:** the nine fields in `docs/preference_form.md`, including diet, allergies,
   cooking time, height, weight, age, activity, and goal, with cm/kg or ft/lb.
3. **Choose your data.**
   - Public app: one of the 8 synthetic wearers, and a day to start on.
   - Local mode: a real participant id. This needs `MCPHASES_HOME`, and the app is never
     deployed with it.
4. **Today:**
   - The phase timeline (calendar phase, or "not enough history yet").
   - Tomorrow's risks in plain words ("cramps: higher than usual, 3 in 4 alerts like this
     were right").
   - What triggered the advice (logged, forecast, or phase).
   - Yesterday's glucose trace, sleep, and resting HR vs the person's usual.
5. **Check-in:** rate today's fatigue, cramps, bloating, and cravings (0–5). Anything ≥ 3
   becomes a logged trigger right away.
6. **Meal plan:**
   - 3 meals + 1 snack, with servings and a "why" for each, plus the evidence cards behind
     them (wording, certainty, citation).
   - The day's nutrition and energy range.
   - A visible "checked" badge: restrictions, allergens, and claims.
7. **How it works:** the model results, limitations, and data use, in plain language, with
   the numbers from `results/`.

### How it's built

- **Streamlit** (already in `requirements.txt`), multipage, in `app/`.
- A thin, tested **service layer** in `src/mealguide/app/`, so the UI holds no logic:
  - `profile_from_form(answers)` returns validated preferences;
  - `today(person, day, logged)` returns a `Forecast` from `get_forecast`, with check-in
    answers merged into `logged`;
  - `plan(profile, forecast, mode)` calls Sneha's `make_plan`.
- **State:** `st.session_state` only. No database, and nothing is written to disk.
- **Startup (public app):** generate the synthetic data and fit the models once with
  `st.cache_resource`, because `data/synthetic/` isn't in git.
- **Tests:**
  - unit tests for the service layer;
  - Streamlit `AppTest` smoke tests that click through every page, run in CI.
- **Deploy:** Streamlit Community Cloud from the public repo, `APP_MODE=demo`. Demo mode
  refuses to read `MCPHASES_HOME`.
- **Run locally:**
  - `make app` for the synthetic demo;
  - `make app LOCAL=1` for real data with Ollama.

### Definition of done (Wed, Dec 2)

- A new user gets from the welcome page to a checked meal plan in under 2 minutes on the
  public URL.
- Each of the 5 Step 3 scenarios can be reached from some synthetic wearer and day, and
  each produces a sensible plan.
- An allergy or a vegan diet is never violated (the code check runs on every plan, as in
  the evaluation).
- Every page passes `AppTest` in CI. No page shows real data in demo mode.
- All three of us have clicked through it on our own laptops.

## Ava: questionnaire, check-in, Step 1 in shareable form

- [x] **Mon–Tue, questionnaire page.** All fields from `docs/preference_form.md`:
  - unit conversion;
  - the form's rules (allergens are hard limits, unknown values refused, under-18s not
    asked about weight goals);
  - an optional-fields path that still produces a plan.

  Calls `profile_from_form` (Madhav's service layer). Fill `notebooks/synthetic_profiles.json`
  answers into the form for a "try an example" button.
  *Done as tide's Preferences screens. Metric units only, and no example button.*
- [x] **Tue–Wed, welcome page and safety copy.** Disclaimers, clinician prompt, and data-use
  note. Keep wording within what the evidence cards allow.
  *Done as tide's Onboarding screens. The clinician line is in Settings, not on the
  welcome page.*
- [x] **Mon Nov 30 – Tue Dec 1, check-in page.** Four 0–5 sliders. Hand the logged
  symptoms to `today(...)`. Show which ones will trigger advice.
  *Done as tide's Daily check-in: four questions on the 0 to 5 scale.*
- [ ] **Wed Nov 25, Step 1 figures without participant dots.** Equal-person means with CIs
  only, so they can go in the report and the public repo. Commit them to `results/figures/`.
- [x] **Dec 3–6, report: data and Step 1.** From `docs/step1_results_template.md` and
  `docs/step1_replication.md`.
  *In the report draft dated Dec 15.*
- [ ] **Dec 7–9, release review.**
  - `git log --all --stat` shows no data file anywhere in history.
  - No participant rows in notebooks, figures, or results.
  - The public app has no real-data path.
- [ ] The demo notebook is replaced by the app. Delete it, or point it at `get_forecast`.

## Madhav: app foundation, Today page, deploy, Step 2 wrap-up

- [x] **Mon–Tue, app skeleton.**
  - `app/` multipage layout and `src/mealguide/app/` service layer (above).
  - Demo vs local mode, cached startup, and `make app`.
  - One page that runs the whole chain on synthetic data: profile → forecast → rule plan.

  This is the integration point everyone else builds on; it lands first.
  *Done as the tide app (`make app`). It has no local real-data mode: it shows the four
  personas only.*
- [x] **Tue–Wed, Today page.** Phase timeline, tomorrow's risks with the PPV wording from
  `results/step2_thresholds_*.csv`, trigger reasons, the glucose trace, and sleep/HR vs
  usual. Glucose risk is shown only after a valid CGM day, as `get_forecast` already does.
  *Done across tide's Today, Cycle and Health data screens. Risks show as percentages,
  without the wording on how often alerts are right.*
- [ ] **Wed Nov 25, paired test.** A paired participant bootstrap for "watch beats history
  on cramps" (within-person 0.691 → 0.745) and "+glucose beats persistence". Add both to
  `docs/step2_results.md`.
- [x] **Wed Nov 25, CI for the app.** `AppTest` smoke tests in `make test`.
  *Done with the app tests in `tests/test_app.py`, which `make test` and CI run. They
  aren't Streamlit `AppTest` tests.*
- [x] **Mon Nov 30 – Tue Dec 1, How-it-works page.** Step 2 numbers, the SHAP figure, and
  limitations, in plain words.
  *Done as tide's How tide works screen, with the Step 2 and Step 3 results. No SHAP
  figure.*
- [ ] **Wed Dec 2, deploy.** Streamlit Community Cloud, demo mode, and the URL in the README.
- [x] **Dec 3–6, report: Step 2.** From `docs/step2_results.md`.
  *In the report draft dated Dec 15.*
- [ ] **Dec 7–10, tagged release** (`v1.0`) after Ava's review. The app URL and report go
  in the README.

## Sneha: meal-plan page, RQ3 wrap-up

- [ ] **Mon–Tue, swap in `get_forecast`.** `guidance/evaluate.py` and `plan.py` accept
  `--person/--day` (real data, local model only) next to the synthetic scenarios. Rule mode
  on a few real days is a good first check.
- [x] **Tue–Wed, meal-plan page.**
  - Calls `plan(profile, forecast, mode)`.
  - Shows meals, servings, "why", evidence cards (wording, certainty, citation), nutrition
    totals, and the energy range.
  - Shows the checks as a badge.
  - The mode picker offers grounded only when Ollama answers, and falls back to rule mode
    with a note.

  *Done as tide's Meals, Recipe and Why this? screens, with the planner choice in
  Settings. Nutrition is per recipe: no day totals, energy range or checks badge.*
- [ ] **Wed Nov 25, bootstrap CIs per planner.** Resample the 20 profiles. Add them to
  `results/llm_eval_summary_synthetic.csv` and `docs/llm_evaluation.md`.
- [ ] **Mon Nov 30 – Tue Dec 1, hand review.** 40 blinded plans, as in
  `docs/llm_evaluation.md`. **Second reviewer: Ava** (she isn't an author of the prompts).
  Report Cohen's κ and how often the audit agreed.
- [ ] **Wed Dec 2, plan page polish.** Loading state while the LLM runs. A friendly
  message when no recipe fits (e.g. vegan + soy + 10-minute limit).
- [x] **Dec 3–6, report: Step 3.**
  *In the report draft dated Dec 15.*

## Everyone: report and slides

- [x] **Thu Dec 3, outline agreed:** intro, related work, data, Step 1, Step 2, Step 3, the
  app, discussion, and limitations. Each person owns their step; Madhav owns the app
  section; Sneha owns related work; Ava owns intro and data.
- [x] **Sun Dec 6, full draft.** Everyone reads everyone's section.
  *Draft dated Dec 15. It has no app section yet.*
- [x] **Tue Dec 8, slides.** One section each, plus a 2-minute live app demo (have a
  screen recording as backup).
  *14 slides in Google Slides: 8 minutes, with a 1-minute live demo.*
- [ ] **Thu Dec 10, final read-through,** release tag, and submission check.

## Risks

| Risk | Signal | Fallback |
|---|---|---|
| App runs late | Skeleton not end to end by Wed Nov 25 | Drop the How-it-works page and the check-in sliders (use the logged field on the Today page); keep questionnaire → Today → plan |
| Public app is slow to start (data generation + model fitting) | Over 60 s on Streamlit Cloud | Commit a small precomputed synthetic forecast table (synthetic, so allowed) instead of fitting on startup |
| LLM unusable in the hosted app | No Ollama on Streamlit Cloud | Rule mode in the public app (planned); show grounded plans in the local demo and slides |
| Fatigue threshold change shifts Step 2 numbers | Decision on Nov 23 | Rerun `make model` and `make shap` the same day; the results doc is regenerated from the CSVs |
| Data leaks into the public repo or app | Release review | CI already blocks data files; demo mode can't read `MCPHASES_HOME`; Ava's review checks history |
