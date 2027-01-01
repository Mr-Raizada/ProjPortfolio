# Learning log

Short, technically accurate notes written alongside the portfolio projects. Each entry includes a command that verifies the claim locally. No cloud costs, cloud AUCs, or production numbers are estimated here.

## 2027-01-01 — Target leakage in the defect classifier

**Concept:** Target leakage happens when a training feature encodes the label (or is only available after the label is known). The model then scores well on a held-out split but fails in production because that feature is unavailable or already gives away the answer.

**Where it shows up in my projects:** In `projects/gcp-catalog-quality-pipeline`, the rule engine computes `overall_score` from four dimensions and defines the label as `defect_flag = (overall_score < 0.85)`. In `projects/ml-defect-classifier`, `features.py` therefore builds 14 numeric features from **raw catalog attributes only** (title/brand/description lengths, price, image URL, currency, category one-hots, update age) and never passes `overall_score` or the dimension scores to the model.

**Verified effect (local, synthetic 10,000 rows, logistic regression, stratified 80/20 split, `random_state=42`):**

| Feature set | ROC-AUC |
|---|---|
| Leakage-free (14 raw-attribute features) | **0.9510** |
| Same features + leaked `overall_score` | **0.9998** |

Adding one column that is a deterministic function of the label pushes AUC to near-perfect. That gain is fake: at inference on a new SKU you would have to run the rule engine to obtain `overall_score`, and the rule engine already returns `defect_flag` directly. The leakage-free model is the one that actually adds value — probabilistic triage from raw attributes before the full scoring pass.

**Verify** from `projects/ml-defect-classifier`:

```bash
python -c "
import sys; sys.path.insert(0, 'src')
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from features import build_features
df = pd.read_csv('../gcp-catalog-quality-pipeline/data/skus_scored.csv')
x = build_features(df); y = df['defect_flag'].astype(int)
x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, random_state=42, stratify=y)
m = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000, class_weight='balanced'))
m.fit(x_train, y_train)
clean = roc_auc_score(y_test, m.predict_proba(x_test)[:, 1])
xl = x.copy(); xl['overall_score'] = df['overall_score']
xl_train, xl_test, _, _ = train_test_split(xl, y, test_size=0.2, random_state=42, stratify=y)
m.fit(xl_train, y_train)
leaked = roc_auc_score(y_test, m.predict_proba(xl_test)[:, 1])
print(f'rows={len(df)} clean_features={x.shape[1]} clean_auc={clean:.4f} leaked_auc={leaked:.4f}')
"
```

Expected: `clean_features=14 clean_auc=0.9510 leaked_auc=0.9998` (synthetic data; exact floats can vary slightly with library versions).
