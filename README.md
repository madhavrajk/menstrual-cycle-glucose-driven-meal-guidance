# Sensing-Driven Meal Guidance Across the Menstrual Cycle

COMS 6998 Mobile Health, Fall 2026 · Ava Ferrentino, Madhav Rajkondawar, Sneha Bapana

## Table of contents

| Section | What's in it |
|---|---|
| [Run the app](#run-the-app) | Set up and start tide on your computer |
| [Findings](#findings) | What we learned for each research question |
| [Limitations](#limitations) | What we can't claim, and what changed from the proposal |
| [How it works](#how-it-works) | From a day's data to tomorrow's meals, and who owns what |
| [Personas](#personas) | The four people in the app, and the data behind them |
| [Methods](#methods) | Phases, models and evaluation |
| [Code architecture](#code-architecture) | How the code and the app connect |
| [Run the research pipeline](#run-the-research-pipeline) | Commands for each step, with or without the study data |
| [Data rules](#data-rules-physionet-data-use-agreement) | How we protect participant data |
| [Folders](#folders) | Where everything is |
| [Contributing](#contributing) | How to propose a change |
| [More docs](#more-docs) | Proposal, decisions and detailed results |

## Overview

Apps and wearables increasingly tell people what to eat in each phase of their cycle, and some claim to warn
them about tomorrow's blood sugar. We tested whether that advice can be supported: can a smartwatch forecast
tomorrow's symptoms and unstable glucose, and can an AI model turn the forecast into meal advice that is safe
for the person and honest about its evidence?

We used [mcPHASES](https://physionet.org/content/mcphases/1.0.0/) (PhysioNet, restricted access): 42 young
adults with a Fitbit, a glucose sensor (CGM), urinary hormone tests and a daily symptom diary. The result is a
tested pipeline and **tide**, a working app that shows four fictional people.

![Three tide screens: Today with the cycle wheel, tomorrow's meals, and the cycle calendar](docs/images/tide_app.png)

## Run the app

tide runs on your own computer and shows four fictional people, the [personas](#personas). **You don't need the study data or an account.** You type the
commands into a terminal (Terminal on a Mac, Command Prompt on Windows).

### 1. Install the tools (first time only)

| Computer | What to install |
|---|---|
| Mac | [Homebrew](https://brew.sh), then run `brew install git python@3.12 libomp` |
| Ubuntu 24.04 | `sudo apt install git make python3.12-venv` |
| Windows | [Python 3.12](https://www.python.org/downloads/windows/) and [Git](https://git-scm.com/download/win) |

### 2. Download and set up (first time only)

Mac or Linux:

```bash
git clone https://github.com/madhavrajk/menstrual-cycle-glucose-driven-meal-guidance.git
cd menstrual-cycle-glucose-driven-meal-guidance
python3.12 -m venv ~/.venvs/meal-guidance
source ~/.venvs/meal-guidance/bin/activate
make setup
```

<details>
<summary>Windows (Command Prompt)</summary>

```bat
git clone https://github.com/madhavrajk/menstrual-cycle-glucose-driven-meal-guidance.git
cd menstrual-cycle-glucose-driven-meal-guidance
py -3.12 -m venv %USERPROFILE%\.venvs\meal-guidance
%USERPROFILE%\.venvs\meal-guidance\Scripts\activate
pip install -r requirements.txt
pip install -e .
```

</details>

### 3. Start the app

Mac or Linux:

```bash
source ~/.venvs/meal-guidance/bin/activate
make app
```

<details>
<summary>Windows (Command Prompt)</summary>

```bat
%USERPROFILE%\.venvs\meal-guidance\Scripts\activate
set PYTHONUTF8=1
python -m mealguide.app.server
```

</details>

Your browser opens http://localhost:8500. The first start can take up to a minute while it creates the synthetic data. Keep the terminal
open while you use the app, and press Ctrl+C to stop it. Next time, open a terminal in the project folder and do only this step. To get the latest version first, run `git pull`.

| Problem | Fix |
|---|---|
| An error mentions `libomp` (Mac) | `brew install libomp` |
| `python3.12: command not found` | Repeat step 1, then open a new terminal |
| `make: *** No rule to make target` | Go to the project folder first: `cd menstrual-cycle-glucose-driven-meal-guidance` |
| Port 8500 is busy | `make app PORT=8600`, or on Windows add `--port 8600` to the last command |

The outline on the left walks through all 17 screens of Ava's design. Eleven are the working app. The other six are design previews with
sample data, labeled on the page. More in [app/README.md](app/README.md).

## Findings

| Question | Answer |
|---|---|
| **Step 1.** Does glucose vary by cycle phase? | **The level does, slightly.** Median glucose was 2.2 mg/dL higher in the luteal than the follicular phase (95% CI 0.9 to 3.6; 33 people, 1,495 days), and stayed higher under every alternative definition we tried. Variability didn't rise: CV was 0.7 points lower, a less robust result |
| **RQ1.** Can a watch and cycle phase forecast next-day symptoms? | **Mostly no. The diary does the work.** The watch improved day-to-day tracking for cramps only (within-person AUROC 0.69 to 0.74; not yet tested for significance). Calendar phase added almost nothing |
| **RQ2.** Does glucose help, and can a watch alone flag unstable-glucose days? | **No to both.** Glucose didn't improve symptom forecasts. For unstable-glucose days, a watch was at chance (AUROC 0.48), and even today's glucose data gave only a weak forecast (0.59, against 0.57 for assuming tomorrow is like today) |
| **RQ3.** Is a grounded AI model safer than an ungrounded one? | **Safer on our automatic checks, with caveats.** Plans breaking a diet, allergy or time limit: 26% ungrounded, 0% grounded. Plans with a flagged health claim: 99% ungrounded, 10% grounded |

**Reading the symptom scores.** Ranking everyone's days together, the models score 0.84 to 0.89 (pooled AUROC),
but that mostly shows who has more symptoms overall. For one person's good and bad days they score 0.62 to 0.74
(within-person AUROC), and assuming tomorrow is like today does about as well, except for cramps.

**Reading RQ3:**
- The 0% is partly by design. Code removes unsuitable recipes before the grounded model sees them, and our planner
  with no AI model also scored 0% on both measures.
- We revised the claims check after reading the first results, because it flagged wording our own evidence cards
  use. Grounded plans went from 16% to 10%; ungrounded stayed at 99%. Both versions are in `results/`.
- The 300 meal plans and their scores are listed in [results/README.md](results/README.md#step-3-meal-plans).

Full results: [Step 1](docs/step1_results_template.md) · [Step 2](docs/step2_results.md) · [Step 3](docs/llm_evaluation.md)

## Limitations

- **Small, healthy sample.** 42 young adults with one watch model. The results may not hold for people with diabetes,
  PCOS or irregular cycles.
- **No record of meals.** Food drives most glucose swings, and the dataset doesn't say what anyone ate.
- **RQ3 is synthetic and automatic.** It covers 20 synthetic profiles, synthetic forecasts and one small model
  (`llama3.2:3b`). The check looks for set words and phrases, so it can miss mild overstatements. The planned hand review and
  confidence intervals aren't in the repo yet.
- **Nobody has eaten these meals.** We tested whether the advice fits and is worded carefully, not whether it helps.
  It's general guidance, not medical advice.

**Changed from the [proposal](COMS_6998_Proposal.pdf):** we cut the sensor-by-sensor comparison, the wear-gap analysis and
the mediation analysis. RQ3 used synthetic forecasts instead of real participant days, so no restricted data reached an AI model and the plans can be shared.
The main symptom model uses the watch and diary without cycle phase, because phase added almost nothing.

## How it works

How a day's data becomes tomorrow's meals:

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
| 1. Cycle phase | Does glucose vary by cycle phase? | Ava | `scripts/step1_data/`, `src/mealguide/phases/` |
| 2. Forecast | RQ1/RQ2: can a watch (plus phase, plus glucose) forecast symptoms and unstable glucose? | Madhav | `src/mealguide/{cgm,features,models}/` |
| 3. Meals | RQ3: is an AI model safer when it's grounded in checked recipes and evidence? | Sneha | `src/mealguide/guidance/`, `knowledge/` |
| tide app | All three steps in one place | Ava (design), Madhav (code) | `app/`, `src/mealguide/app/` |

## Personas

These are the four people in the tide app. They're fictional, and each stands for a group in mcPHASES with a different amount of data, so the app
has to work when readings are missing.

| | Maya Chen | Nina Patel | Alex Morgan | Sophie Williams |
|---|---|---|---|---|
| Shows | Full data | Watch, no glucose sensor | Cycles that vary | No cycle history |
| People in the group | 26 | 14 | 10 | Fewer than 5 |
| Cycle | 30 days | 31 days | 25 to 33 days | Unknown |
| Sleep | 6h 43m | 8h 36m | 7h 25m | None |
| Resting heart rate | 66 bpm | 72 bpm | 71 bpm | None |
| Glucose | 112 mg/dL | None | None | None |
| Diet (made up) | Omnivore, peanut allergy | Vegetarian | Pescatarian | Omnivore |

The cycle, sleep, heart rate and glucose values are group statistics from mcPHASES, never one person's data. Groups under 5 people
aren't reported, so Sophie has no values from the data. The app opens as Maya, and Settings switches
to the others. It reads these numbers from the file and makes up the earlier days around them. The planner has no pescatarian
option, so Alex gets vegetarian meals. The method is in [PERSONAS.md](PERSONAS.md) and the values are in [personas.json](personas.json).

## Methods

| Part | What we did |
|---|---|
| Cycle phase | For Step 1, phases set by the hormone (LH) surge. For forecasts and the app, a calendar estimate that uses past periods only, because a real app can't see the future |
| Glucose by phase | Mixed-effects models with a separate baseline for each person, on days with at least 70% of sensor readings |
| Forecast targets | Tomorrow's fatigue, cramps, bloating and cravings (rated 3 or more out of 5), and unstable glucose (variability in the person's own top third) |
| Features | Today's diary and past symptom rate, plus watch and glucose signals compared with the person's own past 28 days. Nothing from the future, which is [tested](tests/test_leakage.py) |
| Models | Logistic regression and LightGBM with fixed settings, against two simple baselines. Logistic regression did as well, so we use it |
| Evaluation | Each person is scored by a model trained without them (leave-one-subject-out). 95% confidence intervals from resampling people |
| Meal planning | 300 plans: 20 profiles x 5 scenarios x 3 planners (rules, ungrounded AI, grounded AI) |

## Code architecture

Arrows show what feeds what. The real and synthetic data have the same columns, so the same code runs on both.

```mermaid
flowchart LR
    real[("Real study data<br/>MCPHASES_HOME<br/>never in this repo")]
    fake[("Synthetic data<br/>data/synthetic/")]
    people[("The four personas<br/>personas.json")]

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
    results[("results/<br/>scores, totals and<br/>synthetic meal plans")]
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
    people --> appcode
    models --> results
    guidance --> results
    appcode <-- "JSON" --> screens
```

The app shows the four personas, and its models are trained on the synthetic data. It can't read the real data, even on a computer that has it.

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

Run these from the project folder with the environment active. Add `SYNTHETIC=1` where shown to use synthetic data.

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

It runs on your own computer through [Ollama](https://ollama.com), on synthetic profiles and forecasts only.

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
5. Public demos use synthetic data and the four personas only.

## Folders

```
app/                  the tide app's screens, artwork and Ava's 17 original designs
src/mealguide/
  data/               loads the real or synthetic tables
  phases/             cycle phase and the Step 1 analysis (Ava)
  cgm/                daily glucose metrics and targets (Madhav)
  features/           daily watch signals, compared with the person's past (Madhav)
  models/             training, scoring, the chosen model, get_forecast (Madhav)
  guidance/           triggers, recipes, AI prompts, checks, portions (Sneha)
  app/                the app's server and logic
  pipeline.py         runs Step 2
  synthetic.py        creates the synthetic people the app's models train on
scripts/step1_data/   builds the daily table from the zip (Ava; run with make step1)
scripts/build_personas.py
                      fills in personas.json from mcPHASES group statistics
knowledge/            recipes and evidence cards (Sneha)
results/              scores, totals and the 300 synthetic meal plans, never participant rows
notebooks/            synthetic profiles and a short demo
tests/                run with make test
docs/                 decisions, methods, results, weekly plans
```

## Contributing

Work on a branch and open a pull request into `main`. GitHub then checks that no data files are included,
runs the linter and tests, and runs the Step 2 baselines on synthetic data. More in
[docs/CONTRIBUTING.md](docs/CONTRIBUTING.md).

## More docs

| Topic | Where |
|---|---|
| The app and its design | [app/README.md](app/README.md) |
| Project proposal | [COMS_6998_Proposal.pdf](COMS_6998_Proposal.pdf) |
| The four personas behind the design | [PERSONAS.md](PERSONAS.md) |
| Decisions and why | [docs/decisions.md](docs/decisions.md) |
| Plans | [docs/Weekly Plan/ROADMAP.md](docs/Weekly%20Plan/ROADMAP.md) |
| Every data column | [docs/data_dictionary.md](docs/data_dictionary.md) |
| Running Step 1 | [docs/step1_replication.md](docs/step1_replication.md) |
| Preference questions | [docs/preference_form.md](docs/preference_form.md) |
| Result files | [results/README.md](results/README.md) |
