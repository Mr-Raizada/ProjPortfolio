"""Shared feature engineering for training, explanation, monitoring and serving.

Deliberately uses only raw catalog attributes — never the quality scores or the
defect label — so there is no target leakage.
"""
from __future__ import annotations

import numpy as np
import pandas as pd

CATEGORIES = ["electronics", "home", "fashion", "beauty", "sports"]
VALID_CURRENCIES = {"INR", "USD", "EUR"}

BASE_COLUMNS = [
    "price_log",
    "title_len",
    "brand_len",
    "description_len",
    "sku_id_len",
    "image_valid",
    "currency_valid",
    "category_invalid",
    "updated_age_days",
]
FEATURE_COLUMNS = BASE_COLUMNS + [f"category_{name}" for name in CATEGORIES]


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    """Return a fixed-order numeric feature frame suitable for the classifier."""
    features = pd.DataFrame(index=df.index)

    price = pd.to_numeric(df.get("price"), errors="coerce").fillna(0).clip(lower=0)
    features["price_log"] = np.log1p(price)

    for column, name in (
        ("title", "title_len"),
        ("brand", "brand_len"),
        ("description", "description_len"),
        ("sku_id", "sku_id_len"),
    ):
        features[name] = df.get(column, "").fillna("").astype(str).str.strip().str.len()

    features["image_valid"] = (
        df.get("image_url", "").fillna("").astype(str).str.startswith(("http://", "https://"))
        .astype(int)
    )
    features["currency_valid"] = (
        df.get("currency", "").fillna("").astype(str).str.upper().isin(VALID_CURRENCIES).astype(int)
    )

    updated = pd.to_datetime(df.get("updated_at"), errors="coerce", utc=True)
    age = (pd.Timestamp.utcnow() - updated).dt.total_seconds() / 86_400
    features["updated_age_days"] = age.fillna(365).clip(lower=0, upper=365)

    category = df.get("category", "").fillna("").astype(str).str.strip().str.lower()
    features["category_invalid"] = (~category.isin(CATEGORIES)).astype(int)
    for name in CATEGORIES:
        features[f"category_{name}"] = (category == name).astype(int)

    return features[FEATURE_COLUMNS].astype(float)
