# Catalog Quality Intelligence — GCP Data & AI Pipeline

A production-style, low-cost GCP project that mirrors the **Data and AI Engineer, Google Cloud** job description: ingest data at scale, design storage/processing on GCP, build data-quality governance, and apply ML.

Domain: e-commerce catalog SKU data — the same problem space as my Amazon catalog data-quality work (10,000+ SKUs/day).

## Architecture

```
Python generator (10K SKUs/day)
        ↓
Google Cloud Storage  (raw CSV landing zone)
        ↓
BigQuery  (raw table)
        ↓
Python quality-scoring framework  (completeness / accuracy / consistency / timeliness)
        ↓
BigQuery  (scored table)
        ↓
BigQuery ML  (LOGISTIC_REG defect classifier) → ML.EVALUATE → ML.PREDICT
```

## Why this maps to the role

| JD requirement | Where it appears here |
|---|---|
| Develop/troubleshoot data processing algorithms (Python, SQL) | `src/quality_scoring.py`, `src/pipeline.py` |
| Design, migrate, operationalise storage/processing on GCP | GCS + BigQuery loading in `src/load_to_bigquery.py` |
| Data quality and governance procedures | Multi-dimensional scoring framework + defect flags |
| Build ML/data science solutions | BigQuery ML model and batch predictions in `sql/` |
| Translate requirements into architecture | This README + trade-off notes below |

## Tech stack

Python, pandas, Google Cloud Storage, BigQuery, BigQuery ML, `google-cloud-storage`, `google-cloud-bigquery`.

## Quickstart

```bash
python -m venv .venv && . .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# 1. Generate a synthetic daily catalog file (10,000 SKUs, seeded defects)
python src/pipeline.py --rows 10000 --out data/skus.csv

# 2. Set your GCP variables
$env:PROJECT_ID = "your-gcp-project"    # PowerShell
$env:BUCKET = "your-gcp-bucket"
$env:DATASET = "catalog_quality"

# 3. Authenticate and create the bucket/dataset
gcloud auth application-default login
gcloud config set project $env:PROJECT_ID
gsutil mb gs://$env:BUCKET
bq mk --dataset $env:PROJECT_ID`:$env:DATASET

# 4. Load raw + scored data into BigQuery
python src/load_to_bigquery.py

# 5. Train and evaluate the model
bq query --use_legacy_sql=false < sql/bqml_model.sql
```

## Quality-scoring framework

Each SKU receives four dimension scores (0–1) plus a weighted overall score:

- **Completeness** — required attributes present (title, brand, category, image, description)
- **Accuracy** — valid price range, non-empty ASIN/SKU ID, plausible attribute values
- **Consistency** — category ↔ attribute coherence, currency/unit consistency
- **Timeliness** — `updated_at` recency

`defect_flag = 1` when `overall_score < 0.85` — this is the ML label. With the seeded ~12% injected defects this yields a ~13% defect rate, which is a usable class balance for the demo.

## Phase 2 — operationalise it (added)

Once the core pipeline works, these artifacts turn it from a notebook-style demo into something you can discuss like production work:

```bash
# Reproducible local benchmark (writes reports/local_benchmark.md)
python src/report.py --input data/skus_scored.csv --output reports/local_benchmark.md

# Serving views + warehouse assertions (replace `your-project` first)
bq query --use_legacy_sql=false < sql/quality_views.sql
bq query --use_legacy_sql=false < sql/validation_tests.sql

# Dashboard, refresh schedule and interview talking points
# see dashboards/README.md
```

| File | Purpose |
|---|---|
| `src/report.py` | Generates an honest local benchmark from the scored CSV |
| `sql/quality_views.sql` | BigQuery views for daily summary, category defects and dimension gaps |
| `sql/validation_tests.sql` | SQL assertions for counts, keys, score range, threshold and freshness |
| `dashboards/README.md` | Looker Studio setup, scheduled refresh, and trade-off notes |

BigQuery table names produced by `src/load_to_bigquery.py`: `sku_raw` and `sku_quality_scored` in the configured dataset.

## Trade-offs (be ready to explain these in an interview)

- **BigQuery ML vs Vertex AI:** BQML avoids container/serving infrastructure and keeps the demo inside the free tier. For real-time, low-latency serving I'd export the model to Vertex AI and put it behind an endpoint.
- **Batch vs streaming:** daily batch is enough for catalog quality. For high-velocity listings I'd move ingestion to Pub/Sub + Dataflow.
- **Synthetic data:** used because catalog data is confidential. The scoring logic is domain-real and can point at real feeds behind the same interface.

## Metrics to fill in after you run it

- Rows processed per run: **10,000** (configurable via `--rows`)
- Local generate + score time: **~7.5 s** (measured on this machine, includes Python startup)
- Defect rate detected: **13.1%** (1,310 of 10,000 SKUs)
- Model AUC / precision / recall from `ML.EVALUATE`: fill in after running `sql/bqml_model.sql`
- Estimated GCP cost per 10K rows: fill in from the Billing console (should be $0 within free tier)

> Keep these honest — Google interviewers probe numbers. Run it once and record the real values.

## Repo layout

```
data/                       sample/generated CSVs (gitignored except README)
src/pipeline.py             generate → score → write
src/quality_scoring.py      dimension scoring framework
src/load_to_bigquery.py     GCS upload + BigQuery load
sql/bqml_model.sql          CREATE MODEL / ML.EVALUATE / ML.PREDICT
sql/quality_views.sql       BigQuery serving views
sql/validation_tests.sql    SQL data-quality assertions
dashboards/README.md        Looker Studio + scheduling guide
src/report.py               local benchmark report generator
reports/local_benchmark.md  generated benchmark (no cloud claims)
requirements.txt
setup.ps1                   PowerShell setup commands
```
