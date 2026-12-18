-- Data-quality assertions for the warehouse layer.
-- Replace `your-project` with your PROJECT_ID before running.
-- Every row returned with failed_rows > 0 is a failed test.

SELECT 'raw_and_scored_row_counts_match' AS test_name,
       IF(raw_rows = scored_rows, 0, 1) AS failed_rows
FROM (
  SELECT
    (SELECT COUNT(*) FROM `your-project.catalog_quality.sku_raw`) AS raw_rows,
    (SELECT COUNT(*) FROM `your-project.catalog_quality.sku_quality_scored`) AS scored_rows
)

UNION ALL

SELECT 'sku_id_not_null', COUNTIF(sku_id IS NULL OR TRIM(sku_id) = '')
FROM `your-project.catalog_quality.sku_quality_scored`

UNION ALL

SELECT 'sku_id_unique', COUNT(*) - COUNT(DISTINCT sku_id)
FROM `your-project.catalog_quality.sku_quality_scored`

UNION ALL

SELECT 'overall_score_in_range',
       COUNTIF(overall_score < 0 OR overall_score > 1)
FROM `your-project.catalog_quality.sku_quality_scored`

UNION ALL

SELECT 'defect_flag_matches_threshold',
       COUNTIF((overall_score < 0.85 AND defect_flag != 1)
               OR (overall_score >= 0.85 AND defect_flag != 0))
FROM `your-project.catalog_quality.sku_quality_scored`

UNION ALL

SELECT 'feed_not_stale_beyond_30_days',
       COUNTIF(DATE_DIFF(CURRENT_DATE(), DATE(updated_at), DAY) > 30)
FROM `your-project.catalog_quality.sku_quality_scored`;
