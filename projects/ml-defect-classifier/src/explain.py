"""Explain the trained classifier with SHAP (with a safe built-in fallback).

Usage:
    python src/explain.py --data ../gcp-catalog-quality-pipeline/data/skus_scored.csv
"""
from __future__ import annotations

import argparse
from pathlib import Path

import joblib
import pandas as pd

from features import build_features


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", default="../gcp-catalog-quality-pipeline/data/skus_scored.csv")
    parser.add_argument("--model", default="models/defect_classifier.joblib")
    parser.add_argument("--sample", type=int, default=600)
    parser.add_argument("--output", default="reports/explainability.md")
    args = parser.parse_args()

    artifact = joblib.load(args.model)
    model = artifact["model"]
    df = pd.read_csv(args.data).head(args.sample)
    x = build_features(df)
    names = list(x.columns)

    method = "tree-agnostic fallback"
    importances = None
    try:
        import shap

        explainer = shap.TreeExplainer(model) if hasattr(model, "estimators_") else shap.Explainer(model, x)
        values = explainer.shap_values(x) if hasattr(explainer, "shap_values") else explainer(x).values
        if isinstance(values, list):
            values = values[1]
        importances = abs(values).mean(axis=0)
        method = "SHAP mean |value|"
    except ImportError:
        if hasattr(model, "feature_importances_"):
            importances = model.feature_importances_
            method = "model feature_importances_ (install shap for SHAP values)"
        elif hasattr(model, "steps"):
            coefficients = model[-1].coef_[0]
            importances = abs(coefficients)
            method = "|logistic coefficient| (install shap for SHAP values)"

    if importances is None:
        raise SystemExit("could not derive importances from this model")

    ranking = sorted(zip(names, importances), key=lambda pair: pair[1], reverse=True)
    lines = [
        "# Explainability report — catalog defect classifier",
        "",
        f"- Method: **{method}**",
        f"- Background sample: {len(x)} synthetic SKUs",
        f"- Model: `{artifact['name']}`",
        "",
        "| Rank | Feature | Mean importance |",
        "|---:|---|---:|",
    ]
    lines.extend(
        f"| {rank} | `{name}` | {float(value):.4f} |"
        for rank, (name, value) in enumerate(ranking, start=1)
    )
    lines.extend(
        [
            "",
            "## How to read this",
            "",
            "High-importance features are the fields the model relies on most to flag a defect. "
            "They should align with the rule-based quality framework; if they do not, investigate "
            "leakage or a mislabelled feed before trusting the model.",
            "",
        ]
    )

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text("\n".join(lines), encoding="utf-8")
    print(f"wrote {output} using {method}")


if __name__ == "__main__":
    main()
