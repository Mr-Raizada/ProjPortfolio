# Explainability report — catalog defect classifier

- Method: **model feature_importances_ (install shap for SHAP values)**
- Background sample: 600 synthetic SKUs
- Model: `random_forest`

| Rank | Feature | Mean importance |
|---:|---|---:|
| 1 | `updated_age_days` | 0.5293 |
| 2 | `image_valid` | 0.1697 |
| 3 | `brand_len` | 0.1391 |
| 4 | `price_log` | 0.0680 |
| 5 | `title_len` | 0.0480 |
| 6 | `category_invalid` | 0.0374 |
| 7 | `category_home` | 0.0022 |
| 8 | `category_electronics` | 0.0021 |
| 9 | `category_fashion` | 0.0017 |
| 10 | `category_beauty` | 0.0015 |
| 11 | `category_sports` | 0.0009 |
| 12 | `description_len` | 0.0000 |
| 13 | `sku_id_len` | 0.0000 |
| 14 | `currency_valid` | 0.0000 |

## How to read this

High-importance features are the fields the model relies on most to flag a defect. They should align with the rule-based quality framework; if they do not, investigate leakage or a mislabelled feed before trusting the model.
