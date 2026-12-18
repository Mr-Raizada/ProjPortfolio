# Dashboard & scheduling guide

These steps are intentionally console-based so they work without extra IAM or CLI flags.

## 1. Create the serving views

Replace `your-project` in [`sql/quality_views.sql`](../sql/quality_views.sql) with your `PROJECT_ID`, then run:

```bash
bq query --use_legacy_sql=false < sql/quality_views.sql
```

Three views are created:

| View | Question it answers |
|---|---|
| `vw_quality_summary` | How many SKUs were scored per day, and what was the defect rate? |
| `vw_defects_by_category` | Which categories produce the most defects? |
| `vw_dimension_gaps` | Which quality dimension (completeness / accuracy / consistency / timeliness) needs attention? |

## 2. Run warehouse assertions

Replace `your-project` in [`sql/validation_tests.sql`](../sql/validation_tests.sql) and run it. Every row with `failed_rows > 0` is a failed check: row counts must match, IDs must be present and unique, scores must be within `[0, 1]`, the defect flag must match the 0.85 threshold, and the feed must not be stale beyond 30 days.

## 3. Looker Studio dashboard

1. Open [Looker Studio](https://lookerstudio.google.com/) → **Create → Report**.
2. Add a BigQuery data source pointing to `your-project.catalog_quality.vw_quality_summary`.
3. Add these charts:
   - **Time series**: `feed_date` vs `defect_rate` and `avg_overall_score`.
   - **Scorecard**: `SUM(defects)` and `AVG(avg_overall_score)`.
   - **Bar chart** from `vw_defects_by_category`: `category` vs `defect_rate`, sorted descending.
   - **Stacked bar** from `vw_dimension_gaps`: `incomplete`, `inaccurate`, `inconsistent`, `stale` by category.
4. Add a filter on `feed_date` for "last 30 days" and share the report with view-only access.

## 4. Schedule daily refresh

In BigQuery console → **Scheduled queries → New scheduled query**:

- Query: the contents of `sql/quality_views.sql` (or a `CREATE OR REPLACE TABLE ...` snapshot query if you prefer immutable history).
- Destination: a table such as `catalog_quality.quality_daily_snapshot` if snapshotting.
- Schedule: daily, e.g. `every day at 07:00 Asia/Kolkata`.
- Use the same service account that has `bigquery.dataEditor` on the dataset.

> Note: scheduling through the console avoids guessing `bq` CLI flags, and the configuration is visible/reviewable in GCP IAM.

## Interview talking points

- Why views instead of materialised tables: views stay fresh and cost nothing to store; switch to a scheduled snapshot table when history or stable BI performance matters.
- Why assertions live in SQL: they run where the data lives and can be wired into a scheduled query or data-quality alert.
- Why the dashboard separates *rate* from *volume*: a category with a high rate but tiny volume is less urgent than a moderately high rate on a large category.
