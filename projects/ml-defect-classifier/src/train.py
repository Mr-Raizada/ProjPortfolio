"""Train and evaluate a catalog defect classifier on the synthetic SKU feed.

Usage (from the project root):
    python src/train.py --data ../gcp-catalog-quality-pipeline/data/skus_scored.csv

Logs to MLflow when installed; otherwise writes an equivalent local JSON record.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from features import FEATURE_COLUMNS, build_features


def evaluate(model, x_test, y_test) -> dict[str, float]:
    probability = model.predict_proba(x_test)[:, 1]
    prediction = (probability >= 0.5).astype(int)
    return {
        "roc_auc": round(float(roc_auc_score(y_test, probability)), 4),
        "precision": round(float(precision_score(y_test, prediction, zero_division=0)), 4),
        "recall": round(float(recall_score(y_test, prediction, zero_division=0)), 4),
        "f1": round(float(f1_score(y_test, prediction, zero_division=0)), 4),
    }


def log_run(params: dict, metrics: dict) -> str:
    try:
        import mlflow

        mlflow.set_tracking_uri(Path("mlruns").resolve().as_uri())
        mlflow.set_experiment("catalog-defect-classifier")
        with mlflow.start_run():
            mlflow.log_params(params)
            mlflow.log_metrics(metrics)
        return "mlflow"
    except ImportError:
        target = Path("mlruns_local/run.json")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(
            json.dumps({"params": params, "metrics": metrics}, indent=2), encoding="utf-8"
        )
        return f"json fallback ({target})"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", default="../gcp-catalog-quality-pipeline/data/skus_scored.csv")
    parser.add_argument("--model-out", default="models/defect_classifier.joblib")
    args = parser.parse_args()

    data = Path(args.data)
    if not data.exists():
        raise SystemExit(f"missing {data} — run the GCP pipeline's src/pipeline.py first")

    df = pd.read_csv(data)
    x = build_features(df)
    y = df["defect_flag"].astype(int)
    x_train, x_test, y_train, y_test = train_test_split(
        x, y, test_size=0.2, random_state=42, stratify=y
    )

    models = {
        "logistic_regression": make_pipeline(
            StandardScaler(), LogisticRegression(max_iter=2000, class_weight="balanced")
        ),
        "random_forest": RandomForestClassifier(
            n_estimators=150, max_depth=8, class_weight="balanced", random_state=42, n_jobs=-1
        ),
    }

    results = {}
    for name, model in models.items():
        model.fit(x_train, y_train)
        results[name] = evaluate(model, x_test, y_test)
        print(f"{name}: {results[name]}")

    best_name = max(results, key=lambda name: results[name]["roc_auc"])
    best_model = models[best_name]
    best_metrics = results[best_name]

    artifact = {
        "model": best_model,
        "features": FEATURE_COLUMNS,
        "name": best_name,
        "metrics": best_metrics,
    }
    model_path = Path(args.model_out)
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(artifact, model_path)

    logged_to = log_run(
        {
            "best_model": best_name,
            "n_estimators": 150,
            "max_depth": 8,
            "test_size": 0.2,
            "feature_count": len(FEATURE_COLUMNS),
        },
        best_metrics,
    )

    print(f"best={best_name} logged_to={logged_to}")
    print(f"model -> {model_path}")


if __name__ == "__main__":
    main()
