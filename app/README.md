# tide

The tide app: Ava's final "tide v4" screens running on this project's own models. It shows
our four fictional [personas](../PERSONAS.md) only and cannot read `MCPHASES_HOME`.

```bash
make app             # opens http://localhost:8500; first run creates data/synthetic/ if needed
make app PORT=8600   # if that port is busy
```

It runs on your own computer and isn't reachable from others. Every visit starts at the
first Onboarding page: what you enter is kept only until the page is closed or reloaded. The fonts
load from Google; offline, the app uses plainer ones.

## The walkthrough

The page shows one phone. The outline on the left lists all 17 of Ava's v4 screens in her four steps,
and the arrows beside the phone (or the arrow keys) go through them in order. Using the app itself moves
the outline too.

Eleven of the screens are the working app. The other six (Connect devices, Discover, Insights, Weekly
rhythm, Understanding your phase and the missing-data board) are her designs with her sample data, so
their numbers differ from the app's. In a narrow window only the app is shown.

## The design

`designs/` holds the source of all 17 v4 screens, unchanged; `js/designs.js` shows the six that aren't in
the app. Ava's clickable prototype is at
<https://claude.ai/artifact/HKoaEsQKsiMh3ehp3eujhM#play-Prototype>.


`screens/` holds Ava's v4 screen files, `tide.css` her stylesheet and `images/` her illustrations and
icons. `js/template.js` fills the `{{ values }}` in those files and changes nothing else, so to
change how a screen looks, edit its file in `screens/`.

The files differ from the prototype only where the app needs it:

- Wording: "Tomorrow's idea" because plans are for the next day, Dexcom G6 and Fitbit because those
  are the study's devices, and 70 to 140 mg/dL instead of "your typical range".
- Preferences: the portions step, which sizes meals, is put together from her own controls. Dislikes,
  goals and cooking comfort aren't asked because the planner doesn't use them.
- Check-in: four questions, because the models read four scores. Cramps reuses her energy icons.
- Settings: the demo controls pick a persona (Maya, Nina, Alex or Sophie) and a day. Their names and initials
  replace "Maya" and "M" on the screens.
- Today and Cycle: for cycles that vary a lot, the next period is a window of dates, as in her prototype.
- `How.html` (study results) has no v4 version and is put together from her Settings pieces.
- Discover, Insights, Weekly rhythm, the phase guide, Connect devices and the missing-data board
  aren't in the working app, only in the walkthrough.

She drew 12 dishes for 50 recipes, so each recipe shows the closest one (`js/common.js`).

## What's real

| Screen | What's behind it |
|---|---|
| Today | Cycle phase (`phases/calendar.py`); "Why this?" shows tomorrow's forecast (`get_forecast`'s model) |
| Check-in, energy buttons | Scores that go into the model, so the forecast and tomorrow's meals change |
| Meals, Recipe, Grocery list | The checked plan from `guidance/plan.py`; every swap fits the person |
| Cycle | Logged periods, estimates and predictions; "Log period" works the phase out again |
| Diary, Health data | The persona's check-ins, watch signals and glucose (`personas.json`, with earlier days made up around it) |
| How tide works | The study's results, read from `results/` |

Glucose appears only with a connected sensor and is never estimated from the watch. A missing reading
is left out, never shown as zero. The Notifications switches, and the Privacy switches other than
Glucose, only look like they work, as in the prototype.

Meal plans are rule-based by default. If Ollama is running with the model named in `OLLAMA_MODEL`,
Settings also offers the local AI planner; a plan that fails a check falls back to the rules.

## Code

`js/food.js`, `js/body.js` and `js/setup.js` work out each screen's values. They ask
`src/mealguide/app/api.py` (JSON) for data, which calls `service.py` (logic). `personas.py`
turns `personas.json` into each person's days. `server.py` serves it.
