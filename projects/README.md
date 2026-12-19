# Projects

Small, job-relevant projects built to support my **Data & AI Engineer** profile. Metrics are either measured locally on synthetic data or left blank until a real cloud run is completed.

| Project | What it demonstrates | Status |
|---|---|---|
| [Catalog Quality Intelligence (GCP)](gcp-catalog-quality-pipeline/README.md) | Python -> GCS -> BigQuery -> quality scoring -> BigQuery ML; SQL views, assertions, Looker Studio guide | Local benchmark measured; GCP AUC/cost pending real run |
| [ML Defect Classifier](ml-defect-classifier/README.md) | Leakage-free features, logistic baseline vs random forest, MLflow/JSON tracking, SHAP/importance, PSI drift, FastAPI | Local metrics recorded; SHAP fallback used when package absent |
| [RAG + MCP Assistant](rag-mcp-assistant/README.md) | TF-IDF retrieval over synthetic policy docs, grounded answers with citations, MCP-style tools, eval set | Local eval recorded (small corpus regression check) |

## Notes

- Synthetic data is used where real catalog data is confidential.
- Cloud metrics are only filled after an actual GCP run (no guessed numbers).
- Each project includes trade-offs and interview talking points in its README.
