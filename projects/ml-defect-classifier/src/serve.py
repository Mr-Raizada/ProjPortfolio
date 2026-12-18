"""Minimal FastAPI scoring service for the trained defect classifier.

Usage:
    python src/serve.py
    # POST http://localhost:8000/predict with a JSON body of feature values
"""
from __future__ import annotations

from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from features import FEATURE_COLUMNS

app = FastAPI(title="Catalog Defect Classifier", version="1.0.0")
MODEL_PATH = Path("models/defect_classifier.joblib")


class SkuFeatures(BaseModel):
    price_log: float = Field(default=7.5, ge=0, description="log1p(price)")
    title_len: float = 40
    brand_len: float = 8
    description_len: float = 40
    sku_id_len: float = 10
    image_valid: float = Field(default=1, ge=0, le=1)
    currency_valid: float = Field(default=1, ge=0, le=1)
    category_invalid: float = Field(default=0, ge=0, le=1)
    updated_age_days: float = Field(default=2, ge=0)
    category_electronics: float = 0
    category_home: float = 0
    category_fashion: float = 0
    category_beauty: float = 0
    category_sports: float = 0


@app.get("/health")
def health() -> dict:
    return {"status": "ok" if MODEL_PATH.exists() else "model_missing"}


@app.post("/predict")
def predict(features: SkuFeatures) -> dict:
    if not MODEL_PATH.exists():
        raise HTTPException(status_code=503, detail="train the model first: python src/train.py")

    artifact = joblib.load(MODEL_PATH)
    row = pd.DataFrame(
        [[getattr(features, name) for name in FEATURE_COLUMNS]], columns=FEATURE_COLUMNS
    )
    probability = float(artifact["model"].predict_proba(row)[0, 1])
    return {
        "model": artifact["name"],
        "defect_probability": round(probability, 4),
        "predicted_defect": probability >= 0.5,
        "training_metrics": artifact["metrics"],
    }
