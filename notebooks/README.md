# notebooks/

Exploration only. Anything reusable moves into `src/mealguide/`.

Outputs are stripped on commit (nbstripout via pre-commit), because a printed dataframe is
participant data. Name notebooks `<initials>_<topic>.ipynb`, e.g. `mr_cgm_coverage.ipynb`.

- `synthetic_profiles.json`: 20 invented evaluation profiles with diet, allergy,
  cooking-time, and portion-calculator inputs. These are not dataset participants.
- `synthetic_forecast_demo.ipynb`: single-person walkthrough with a fixed forecast
  fixture and a catalog recipe checked by the project's restriction rules. Use the
  installed project Python environment. It keeps the fixture so it
  runs without any data. The finished forecast code is `get_forecast` in
  `src/mealguide/models/forecast_api.py`. To try it, run `make baselines SYNTHETIC=1`, then
  `make forecast ID=3 DAY=40 SYNTHETIC=1`.
