# Catalog Defect Classifier — ML engineering companion

A local, reproducible ML project that predicts catalog defects on the same 10,000 synthetic SKUs used by the GCP flagship pipeline. It exists to show the **ML engineering** around a model — tracking, explanation, drift checks and serving — not just `fit()`.

## Why it is separate from the GCP project

The GCP project trains a BigQuery ML model. This project trains an equivalent local classifier so the full lifecycle can be demonstrated without cloud credentials. The two share data but not code: this one deliberately builds features from **raw attributes only**.

> **No target leakage:** the label `defect_flag` is derived from `overall_score`, so `overall_score` and the four dimension scores are never used as inputs. Features come from title length, brand, description, price, currency, image URL, category and update recency.

## Pipeline

```
sku_quality_scored.csv (raw columns only)
        ↓
features.py          deterministic feature frame (14 numeric features)
        ↓
train.py             logistic regression vs random forest, stratified 80/20 split
        ↓            MLflow tracking (JSON fallback when MLflow is absent)
models/defect_classifier.joblib
        ↓
explain.py           SHAP values (feature-importance fallback)
monitor.py           PSI drift check on a simulated shifted feed
serve.py             FastAPI /predict endpoint
```

## Run it

```bash
pip install -r requirements.txt

python src/train.py  --data ../gcp-catalog-quality-pipeline/data/skus_scored.csv
python src/explain.py --data ../gcp-catalog-quality-pipeline/data/skus_scored.csv
python src/monitor.py --data ../gcp-catalog-quality-pipeline/data/skus_scored.csv
python -m unittest discover -s tests

python src/serve.py
# POST http://localhost:8000/predict  {"title_len": 4, "image_valid": 0, ...}
```

MLflow and SHAP are optional. If they are not installed the scripts write an equivalent JSON/markdown record using the model's own importances, and say so in the output.

## Measured local results

Filled from the commands above — see `mlruns_local/run.json`, `reports/explainability.md` and `reports/drift.json`.

| Metric | Value |
|---|---|
| Best model | `random_forest` (logistic regression baseline: AUC 0.9510) |
| ROC-AUC | **0.9947** |
| Precision | 0.6119 |
| Recall | **0.9809** |
| F1 | 0.7537 |
| Drift flags (> 0.2 PSI) | 4 of 14 features under the simulated promotion feed |

The drift flags are `price_log` (0.5585), `image_valid` (0.4240), `updated_age_days` (0.2327) and `title_len` (2.1990). `title_len` is an artifact of the synthetic ID numbering — the second half of the feed contains more five-digit SKU IDs — not a semantic change. Treat that as a reminder to inspect a drift alert before acting on it. SHAP was not installed when these reports were generated, so `explain.py` used the model's built-in feature importances and labelled the fallback explicitly.

## Interview talking points

- **Leakage discipline:** excluding the rule-engine scores means the model learns from raw catalog signals, which is what you would actually have at inference time.
- **Class balance:** defects are ~13% of rows, so the split is stratified and models use `class_weight="balanced"`; recall matters as much as AUC for a review-triage use case.
- **Simple baseline first:** logistic regression is trained alongside the random forest so the complexity is justified by a measured AUC difference.
- **Monitoring without a platform:** PSI is transparent, cheap and easy to explain; in production I would emit the same scores to Cloud Monitoring with an alert on the threshold.
- **Serving boundary:** the API accepts engineered features, so feature computation stays testable and identical between training and inference.
