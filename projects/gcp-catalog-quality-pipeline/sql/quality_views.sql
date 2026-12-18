-- BigQuery views for the Catalog Quality Intelligence dashboard.
-- Replace `your-project` with your PROJECT_ID before running.
-- Run with: bq query --use_legacy_sql=false < sql/quality_views.sql

CREATE OR REPLACE VIEW `your-project.catalog_quality.vw_quality_summary` AS
SELECT
  DATE(updated_at) AS feed_date,
  COUNT(*) AS skus,
  ROUND(AVG(overall_score), 4) AS avg_overall_score,
  ROUND(AVG(completeness_score), 4) AS avg_completeness,
  ROUND(AVG(accuracy_score), 4) AS avg_accuracy,
  ROUND(AVG(consistency_score), 4) AS avg_consistency,
  ROUND(AVG(timeliness_score), 4) AS avg_timeliness,
  SUM(defect_flag) AS defects,
  ROUND(SAFE_DIVIDE(SUM(defect_flag), COUNT(*)), 4) AS defect_rate
FROM `your-project.catalog_quality.sku_quality_scored`
GROUP BY feed_date
ORDER BY feed_date DESC;

CREATE OR REPLACE VIEW `your-project.catalog_quality.vw_defects_by_category` AS
SELECT
  category,
  COUNT(*) AS skus,
  SUM(defect_flag) AS defects,
  ROUND(SAFE_DIVIDE(SUM(defect_flag), COUNT(*)), 4) AS defect_rate,
  ROUND(AVG(overall_score), 4) AS avg_overall_score
FROM `your-project.catalog_quality.sku_quality_scored`
GROUP BY category
ORDER BY defects DESC;

CREATE OR REPLACE VIEW `your-project.catalog_quality.vw_dimension_gaps` AS
SELECT
  category,
  COUNT(*) AS skus,
  COUNTIF(completeness_score < 1) AS incomplete,
  COUNTIF(accuracy_score < 1) AS inaccurate,
  COUNTIF(consistency_score < 1) AS inconsistent,
  COUNTIF(timeliness_score < 1) AS stale,
  ROUND(AVG(overall_score), 4) AS avg_overall_score
FROM `your-project.catalog_quality.sku_quality_scored`
GROUP BY category
ORDER BY incomplete DESC;
