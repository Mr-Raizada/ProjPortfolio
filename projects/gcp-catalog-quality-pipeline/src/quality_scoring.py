"""Multi-dimensional catalog data-quality scoring framework.

Each dimension returns a score in [0, 1]. The weighted overall score drives a
binary defect flag used as the label for BigQuery ML.
"""
from __future__ import annotations

import pandas as pd

REQUIRED_ATTRIBUTES = ["title", "brand", "category", "image_url", "description"]
ALLOWED_CATEGORIES = {"electronics", "home", "fashion", "beauty", "sports"}

WEIGHTS = {
    "completeness": 0.35,
    "accuracy": 0.30,
    "consistency": 0.20,
    "timeliness": 0.15,
}
DEFECT_THRESHOLD = 0.85


def completeness_score(row: pd.Series) -> float:
    present = sum(bool(str(row.get(col, "")).strip()) for col in REQUIRED_ATTRIBUTES)
    return present / len(REQUIRED_ATTRIBUTES)


def accuracy_score(row: pd.Series) -> float:
    checks = []
    try:
        price = float(row.get("price", 0))
        checks.append(0.0 < price < 100_000)
    except (TypeError, ValueError):
        checks.append(False)

    sku = str(row.get("sku_id", "")).strip()
    checks.append(len(sku) >= 6)
    checks.append(str(row.get("currency", "")).strip().upper() in {"INR", "USD", "EUR"})
    checks.append(str(row.get("image_url", "")).startswith(("http://", "https://")))
    return sum(checks) / len(checks)


def consistency_score(row: pd.Series) -> float:
    category = str(row.get("category", "")).strip().lower()
    checks = [category in ALLOWED_CATEGORIES]

    title = str(row.get("title", "")).strip().lower()
    # A title that repeats the category verbatim is a common catalog defect.
    checks.append(not (title and title == category))

    brand = str(row.get("brand", "")).strip().lower()
    checks.append(not brand or brand not in {"unknown", "n/a", "none"})
    return sum(checks) / len(checks)


def timeliness_score(row: pd.Series, max_age_days: int = 7) -> float:
    updated = pd.to_datetime(row.get("updated_at"), errors="coerce", utc=True)
    if pd.isna(updated):
        return 0.0
    age_days = (pd.Timestamp.utcnow() - updated).days
    return 1.0 if age_days <= max_age_days else max(0.0, 1 - (age_days - max_age_days) / 30)


def score_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Return a copy with dimension scores, overall score and defect_flag."""
    scored = df.copy()
    for name, fn in (
        ("completeness_score", completeness_score),
        ("accuracy_score", accuracy_score),
        ("consistency_score", consistency_score),
        ("timeliness_score", timeliness_score),
    ):
        scored[name] = scored.apply(fn, axis=1).round(4)

    scored["overall_score"] = sum(
        scored[f"{dim}_score"] * weight for dim, weight in WEIGHTS.items()
    ).round(4)
    scored["defect_flag"] = (scored["overall_score"] < DEFECT_THRESHOLD).astype(int)
    return scored
