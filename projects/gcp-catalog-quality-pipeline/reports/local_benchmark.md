# Local benchmark — Catalog Quality Intelligence

> Generated from a seeded synthetic feed on the local machine. 
> This is **not** a GCP benchmark and contains no cloud cost or model AUC figures.

- Source: `data/skus_scored.csv`
- Rows scored: **10,000**
- Defects flagged: **1,310** (13.1%)
- Overall defect threshold: `< 0.85`

## Dimension averages

| Dimension | Weight | Mean score |
|---|---:|---:|
| completeness | 35% | 0.9492 |
| accuracy | 30% | 0.9850 |
| consistency | 20% | 0.9244 |
| timeliness | 15% | 0.7186 |

## Defect rate by category

| Category | Rows | Defects | Rate |
|---|---:|---:|---:|
| beauty | 1,984 | 266 | 13.4% |
| sports | 1,870 | 243 | 13.0% |
| electronics | 1,961 | 230 | 11.7% |
| fashion | 1,916 | 230 | 12.0% |
| home | 1,969 | 224 | 11.4% |
| invalid | 300 | 117 | 39.0% |

## Where to look first

- Lowest mean dimension: `timeliness` (0.7186). This is the most useful first hypothesis for a remediation sprint.
- `invalid` is not an allowed category, so its high defect rate is expected and acts as a sanity check on the scoring logic.

## Still to measure on GCP

- AUC / precision / recall from `ML.EVALUATE` after running `sql/bqml_model.sql`.
- BigQuery bytes billed and cost per 10K rows from the Billing console.
- End-to-end GCS → BigQuery → BQML wall-clock time.
