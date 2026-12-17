# Sensing-Driven Meal Guidance Across the Menstrual Cycle

COMS 6998 Mobile Health, Fall 2026 · Ava Ferrentino, Madhav Rajkondawar, Sneha Bapana

This project forecasts tomorrow's symptoms and unstable glucose from a smartwatch, a short daily diary
and, when there is one, a glucose sensor. It then turns the forecast into a day of meals that fits the
person's diet, with the evidence behind each one. It uses the
[mcPHASES](https://physionet.org/content/mcphases/1.0.0/) dataset (PhysioNet, restricted access).

**Contents:** [Run the app](#run-the-app) · [How it works](#how-it-works) · [Code architecture](#code-architecture) ·
[Run the research pipeline](#run-the-research-pipeline) · [Data rules](#data-rules-physionet-data-use-agreement) ·
[Results](#results) · [Folders](#folders) · [More docs](#more-docs)

## Run the app

The tide app runs on your own computer with made-up people, so **you don't need the study data**.
You need Python 3.12.

**First time only**, in a terminal:

```bash
git clone https://github.com/madhavrajk/menstrual-cycle-glucose-driven-meal-guidance.git
cd menstrual-cycle-glucose-driven-meal-guidance
python3.12 -m venv ~/.venvs/meal-guidance      # keep it outside OneDrive
source ~/.venvs/meal-guidance/bin/activate
make setup                                     # packages, this project, and the commit checks
```

**Every time**, from the project folder:

```bash
source ~/.venvs/meal-guidance/bin/activate
git pull                                       # on the main branch
make app                                       # opens http://localhost:8500
```

The first start takes a few extra seconds to create the made-up data. Press Ctrl+C to stop.

| Problem | Fix |
|---|---|
| On a Mac, an error mentions `libomp` | `brew install libomp`, then try again |
| Port 8500 is busy | `make app PORT=8600` |
| No `make` (Windows) | Create the environment with `py -3.12 -m venv %USERPROFILE%\.venvs\meal-guidance` and activate it with `%USERPROFILE%\.venvs\meal-guidance\Scripts\activate`. For setup, run `pip install -r requirements.txt`, `pip install -e .` and `pre-commit install`. For the app, run `python -m mealguide.app.server` |
| A teammate's `localhost` link doesn't open | `localhost` is always your own computer, so each person runs the app themselves |

The outline on the left of the page walks through all 17 of Ava's final screens. More in [app/README.md](app/README.md).

## How it works

Three steps, each feeding the next:

```mermaid
flowchart TB
    diary["Daily diary<br/>symptoms, periods"]
    watch["Smartwatch<br/>heart rate, sleep,<br/>skin temperature"]
    cgm["Glucose sensor<br/>optional"]
    prefs["Preferences<br/>diet, allergies, time"]

    phase["<b>Step 1 · Phase</b><br/>estimated from<br/>logged periods"]
    model["<b>Step 2 · Forecast</b><br/>tomorrow's risk for<br/>4 symptoms and<br/>unstable glucose"]
    trigger["<b>Step 3 · What needs help?</b><br/>1. symptoms logged today<br/>2. any risk of 0.5 or more<br/>3. otherwise, the phase"]
    recipes["Recipes that fit"]
    cards["Matching<br/>evidence cards"]
    planner["Planner<br/>rules, or a<br/>local AI model"]
    check{"Fits the<br/>person?"}
    plan["Tomorrow's meals,<br/>portions and reasons"]
    reject["Not shown"]

    diary --> phase
    diary --> model
    watch --> model
    cgm -.-> model
    phase -- "glucose only" --> model
    model --> trigger
    phase --> trigger
    diary --> trigger
    trigger --> cards --> planner
    prefs --> recipes --> planner
    planner --> check
    check -- yes --> plan
    check -- no --> reject
```

- **Glucose is never guessed.** Without a valid sensor day there is no glucose forecast.
- **The phase is mostly a fallback.** It didn't improve the symptom forecasts, so only the glucose model
  uses it, and it guides meals only when nothing was logged or forecast.
- **The AI model never decides what's safe.** Code picks the recipes it may choose from, checks its
  answer, and sets the portions. If the answer fails, the app shows the rule-based plan instead. It plans with rules unless you choose the AI model in Settings.

### Who owns what

| Step | Question | Owner | Code |
|---|---|---|---|
| 1. Cycle phase | Does glucose vary by phase? | Ava | `scripts/step1_data/`, `src/mealguide/phases/` |
| 2. Forecast | RQ1/RQ2: can a watch (plus phase, plus glucose) forecast symptoms and unstable glucose? | Madhav | `src/mealguide/{cgm,features,models}/` |
| 3. Meals | RQ3: is an AI model safer when it's grounded in checked recipes and evidence? | Sneha | `src/mealguide/guidance/`, `knowledge/` |
| App | All three steps in one place | Design: Ava | `app/`, `src/mealguide/app/` |

## Code architecture

Arrows show what feeds what. The real and made-up data have the same columns, so the same code runs on both.

```mermaid
flowchart LR
    real[("Real study data<br/>MCPHASES_HOME<br/>never in this repo")]
    fake[("Made-up data<br/>data/synthetic/")]

    subgraph pkg["src/mealguide/"]
        data["data/<br/>loads tables"]
        phases["phases/<br/>cycle phase"]
        cgm["cgm/<br/>glucose metrics, targets"]
        features["features/<br/>daily watch signals"]
        models["models/<br/>training, scoring,<br/>get_forecast"]
        guidance["guidance/<br/>triggers, recipes,<br/>planner, checks"]
        appcode["app/<br/>the app's server"]
    end

    knowledge[("knowledge/<br/>50 recipes,<br/>14 evidence cards")]
    ollama["Ollama<br/>local AI, optional"]
    results[("results/<br/>totals and scores only")]
    screens["tide screens<br/>top-level app/ folder"]

    real --> data
    fake --> data
    data --> phases --> models
    data --> cgm --> models
    data --> features --> models
    models -- "Forecast" --> guidance
    knowledge --> guidance
    ollama <-.-> guidance
    guidance --> appcode
    models --> appcode
    models --> results
    guidance --> results
    appcode <-- "JSON" --> screens
```

The app always uses the made-up data. It can't read the real data, even on a computer that has it.

### The hand-offs

| From → to | What's passed | Made by |
|---|---|---|
| Step 1 → Step 2 | `daily_master_labeled.csv`: one row per person per day, with diary and phase | `make step1` |
| Inside Step 2 | `cgm_daily.csv` and `fitbit_daily.csv`: daily glucose and watch signals | `make cgm`, `make features` |
| Step 2 → Step 3 | A `Forecast`: phase, risks from 0 to 1, and symptoms logged that day | `get_forecast(id, day)` in `models/forecast_api.py` |
| Step 3 → app | A `PlanResult`: meals, reasons, portions and check results | `make_plan(...)` in `guidance/plan.py` |

The CSV files stay on each person's computer. We share code, never files.

### What happens when you use the app

```mermaid
sequenceDiagram
    actor You
    participant Screens as Screens
    participant API as App server
    participant Models as Step 2 models
    participant Guidance as Step 3 planner

    You->>Screens: Answer the daily check-in
    Screens->>API: Scores, preferences, day
    API->>Models: Today's row, with your scores
    Models-->>API: Tomorrow's risks
    API->>Guidance: Forecast and preferences
    Guidance-->>API: Checked meals and reasons
    API-->>Screens: Today, cycle and meal plan
    Screens-->>You: Updated screens
```

The screens are in `app/js/`, and the server is `src/mealguide/app/` (`server.py`, `api.py`, `service.py`). Your
answers stay in the open page and are gone when you reload it.

## Run the research pipeline

Run these from the project folder with the environment active. Add `SYNTHETIC=1` where shown to use made-up data.

### Without the study data

```bash
make test                              # all tests
make baselines SYNTHETIC=1             # Step 2, start to finish: data, features, simple baselines
make model SYNTHETIC=1                 # every Step 2 model (about 2 minutes)
make shap SYNTHETIC=1                  # what the chosen model relies on
make forecast ID=3 DAY=40 SYNTHETIC=1  # one forecast and what it triggers
make step1-replication SYNTHETIC=1     # Step 1 analysis
make plan MODE=rule                    # one day of meals, no AI model needed
```

### With the study data

Sign the PhysioNet agreement and download your own copy first. Then, once:

```bash
cp .env.example .env                                 # data goes in ~/mcphases, outside OneDrive
make data SRC=~/Downloads/<your mcPHASES download>   # zip or folder; checks it, then installs it
```

Step 1 needs the zip, not an extracted folder.

```mermaid
flowchart LR
    d["make data<br/>once"] --> s1["make step1<br/>daily table with phases"]
    s1 --> rep["make step1-replication<br/>glucose by phase"]
    s1 --> base["make baselines<br/>glucose, watch, baselines"]
    base --> m["make model<br/>full comparison"]
    m --> sh["make shap<br/>explanations"]
    m --> f["make forecast<br/>one person, one day"]
```

`make step1-replication` runs `make step1` for you. `make baselines` and `make model` run `make cgm` and
`make features` for you.

### Step 3 with the AI model

It runs on your own computer through [Ollama](https://ollama.com), on made-up profiles and forecasts only.

```bash
ollama pull llama3.1:8b       # once, about 5 GB
ollama serve                  # leave it running in its own terminal
```

On a Mac with 8 GB of memory, pull `llama3.2:3b` instead and set `OLLAMA_MODEL=llama3.2:3b` in `.env`.

```bash
make plan                     # one day, using the AI model with evidence
make plan PROFILE=synthetic-07 SCENARIO=luteal_cravings_bloating MODE=ungrounded
make evaluate                 # RQ3: 20 profiles x 5 scenarios x 3 planners (300 plans)
make rescore                  # check the saved plans' claims again, without the AI model
```

> **Careful:** `make evaluate` replaces the saved RQ3 results in `results/`, even for a quick run
> with `LIMIT=4`. To undo a quick run, use `git checkout -- results/`, which discards every uncommitted change in that folder.

### Recipes and nutrition

`make coverage` checks the recipes' nutrition and tags, and `make fdc` looks up missing foods. `make fdc` needs a free
USDA key (`FDC_API_KEY` in `.env`). Details: [knowledge/README.md](knowledge/README.md).

## Data rules (PhysioNet data use agreement)

1. Each person signs the agreement and downloads their own copy. Never share files, links, or access.
2. Never commit participant data. `data/` is gitignored, and a pre-commit hook blocks data files.
3. Keep the raw zip **outside OneDrive** (set `MCPHASES_HOME` in `.env`). Anything inside this folder syncs to the cloud.
4. No real participant rows go to a hosted LLM until the LLM setup in `docs/decisions.md` is approved.
5. Public demos use `data/synthetic/` only.

## Results

On real data, except RQ3, which uses made-up profiles.

| Question | What we found |
|---|---|
| **Step 1:** does glucose vary by phase? | Median glucose was 2.2 mg/dL higher in the luteal than the follicular phase (95% CI 0.9 to 3.6; 33 people). Whether this replicates the published late-follicular pattern is inconclusive |
| **RQ1:** can a watch forecast symptoms? | Symptoms can be forecast (AUROC 0.84 to 0.89), but mostly from the person's own diary. The watch helped with cramps only, and that still needs a paired test |
| **RQ2:** do phase and glucose help? | Calendar phase added almost nothing. Without a glucose sensor, unstable glucose can't be forecast; with one, only weakly (AUROC 0.60) |
| **RQ3:** is a grounded AI model safer? | Yes, by our automatic checks. Plans breaking a diet, allergy or time limit: 26% ungrounded, 0% grounded. Plans with an unsupported health claim: 99% ungrounded, 10% grounded (16% under our first, stricter check). Model: `llama3.2:3b` |

Details: [Step 1](docs/step1_results_template.md) · [Step 2](docs/step2_results.md) · [Step 3](docs/llm_evaluation.md)

## Folders

```
app/                  the tide app's screens, artwork and Ava's 17 original designs
src/mealguide/
  data/               loads the real or made-up tables
  phases/             cycle phase and the Step 1 analysis (Ava)
  cgm/                daily glucose metrics and targets (Madhav)
  features/           daily watch signals, compared with the person's past (Madhav)
  models/             training, scoring, the chosen model, get_forecast (Madhav)
  guidance/           triggers, recipes, AI prompts, checks, portions (Sneha)
  app/                the app's server and logic
  pipeline.py         runs Step 2
  synthetic.py        creates the made-up people
scripts/step1_data/   builds the daily table from the zip (Ava; run with make step1)
knowledge/            recipes and evidence cards (Sneha)
results/              scores and totals only, never participant rows
notebooks/            made-up profiles and a short demo
tests/                run with make test
docs/                 decisions, methods, results, weekly plans, slides
```

## Contributing

Work on a branch and open a pull request into `main`. GitHub then checks that no data files are included,
runs the linter and tests, and runs the Step 2 baselines on made-up data. More in
[docs/CONTRIBUTING.md](docs/CONTRIBUTING.md).

## More docs

| Topic | Where |
|---|---|
| The app and its design | [app/README.md](app/README.md) |
| Decisions and why | [docs/decisions.md](docs/decisions.md) |
| Plans | [docs/Weekly Plan/ROADMAP.md](docs/Weekly%20Plan/ROADMAP.md) |
| Every data column | [docs/data_dictionary.md](docs/data_dictionary.md) |
| Running Step 1 | [docs/step1_replication.md](docs/step1_replication.md) |
| Preference questions | [docs/preference_form.md](docs/preference_form.md) |
| Result files | [results/README.md](results/README.md) |
| Slides | [docs/presentation/](docs/presentation/) |
