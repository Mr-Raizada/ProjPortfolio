-- Run with: bq query --use_legacy_sql=false < sql/bqml_model.sql
-- Replace `catalog_quality` with your dataset name if different.

-- 1. Train a defect classifier on the scored catalog data.
CREATE OR REPLACE MODEL `catalog_quality.catalog_defect_model`
OPTIONS(
  model_type = 'LOGISTIC_REG',
  input_label_cols = ['defect_flag'],
  auto_split = TRUE
) AS
SELECT
  completeness_score,
  accuracy_score,
  consistency_score,
  timeliness_score,
  overall_score,
  defect_flag
FROM `catalog_quality.sku_quality_scored`;

-- 2. Evaluate: record AUC / precision / recall in the README.
SELECT * FROM ML.EVALUATE(MODEL `catalog_quality.catalog_defect_model`);

-- 3. Batch predict on rows that were not used for training.
SELECT
  sku_id,
  predicted_defect_flag,
  predicted_defect_flag_probs
FROM ML.PREDICT(
  MODEL `catalog_quality.catalog_defect_model`,
  (
    SELECT
      sku_id,
      completeness_score,
      accuracy_score,
      consistency_score,
      timeliness_score,
      overall_score
    FROM `catalog_quality.sku_quality_scored`
  )
)
LIMIT 20;

-- 4. Operational view: defect rate by category (for dashboards).
SELECT
  category,
  COUNT(*) AS skus,
  AVG(overall_score) AS avg_quality,
  SUM(defect_flag) AS defects
FROM `catalog_quality.sku_raw`
JOIN `catalog_quality.sku_quality_scored` USING (sku_id)
GROUP BY category
ORDER BY defects DESC;
