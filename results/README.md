# results/

Scores, totals and figures, plus the 300 synthetic meal plans. Nothing here has participant-day rows.
Those go in `results/private/`, which is gitignored.

`<source>` is `real` (mcPHASES Interval 1) or `synthetic`.

## Step 2: forecasts

- `baselines_<source>.csv`: persistence and base-rate baselines (`make baselines`, or `make baselines SYNTHETIC=1`)
- `step2_models_<source>.csv`: every target x model (LR, LightGBM) x config, plus both baselines: pooled and within-person AUROC with CIs, AUPRC, Brier (`make model`)
- `step2_phase_comparison_<source>.csv`: calendar vs hormone-confirmed (LH) phase on forecast days with an LH label
- `step2_thresholds_<source>.csv`: how often each risk threshold fires for the headline model, and how often it's right
- `step2_headline_<source>.json`: the headline model the rule picked; `get_forecast` reads it
- `step2_shap_<source>.csv`, `figures/step2_shap_<source>.png`: mean |SHAP| per feature for the headline model (`make shap`)

## Step 3: meal plans

100 plans from each planner, for synthetic people and synthetic forecasts (`make evaluate`, AI model `llama3.2:3b`):

| Out of 100 plans | Rules, no AI | AI model alone | AI model with our cards and checks |
|---|---|---|---|
| Broke a diet, allergy or time limit | 0 | 26 | 0 |
| Had a health claim our check flagged | 0 | 99 | 10 |
| The same, with the first version of the check | 0 | 99 | 16 |

- `llm_outputs_synthetic.jsonl`: the 300 meal plans, with the AI model's reasons
- `llm_eval_synthetic.csv`: one row per plan with its check results
- `llm_eval_summary_synthetic.csv`: the scores per planner, with the current claims check
- `llm_eval_summary_synthetic_audit_v1.csv`: the same scores with the first version of the check
- `recipe_nutrition.csv`: nutrition per serving for the 50 recipes (`make coverage`)

How the plans were made and checked: [docs/llm_evaluation.md](../docs/llm_evaluation.md).

Step 1's results are in [docs/step1_results_template.md](../docs/step1_results_template.md).
