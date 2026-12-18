"""Population Stability Index (PSI) drift check for numeric features.

Usage:
    python src/monitor.py --data ../gcp-catalog-quality-pipeline/data/skus_scored.csv

A simulated drift is applied to the "current" half so the report is reproducible
without production traffic. PSI > 0.2 is the usual investigation threshold.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import pandas as pd

from features import build_features

THRESHOLD = 0.2
BINS = 10


def psi(reference: np.ndarray, current: np.ndarray) -> float:
    reference = np.asarray(reference, dtype=float)
    current = np.asarray(current, dtype=float)

    # Binary / low-cardinality features need an explicit split at the midpoint;
    # quantile bins would otherwise collapse into a single bucket and hide drift.
    unique = np.unique(np.concatenate([reference, current]))
    if len(unique) <= 2:
        low, high = float(unique.min()), float(unique.max())
        edges = np.array([low - 0.5, (low + high) / 2, high + 0.5])
    else:
        edges = np.unique(np.quantile(reference, np.linspace(0, 1, BINS + 1)))
        # Open-ended bins ensure values outside the reference range are counted
        # instead of silently dropped by np.histogram.
        edges = np.concatenate(([-np.inf], edges, [np.inf]))
    if len(edges) < 2:
        return 0.0
    ref_counts, _ = np.histogram(reference, bins=edges)
    cur_counts, _ = np.histogram(current, bins=edges)
    ref_pct = np.clip(ref_counts / max(ref_counts.sum(), 1), 1e-6, 1)
    cur_pct = np.clip(cur_counts / max(cur_counts.sum(), 1), 1e-6, 1)
    return float(np.sum((cur_pct - ref_pct) * np.log(cur_pct / ref_pct)))


def apply_simulated_drift(frame: pd.DataFrame) -> pd.DataFrame:
    """Simulate a promotional-feed change: many deep discounts and missing images."""
    drifted = frame.copy()
    discounted = drifted.index[::3]
    drifted.loc[discounted, "price"] = 49.0
    drifted.loc[drifted.index[::5], "image_url"] = ""
    return drifted


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", default="../gcp-catalog-quality-pipeline/data/skus_scored.csv")
    parser.add_argument("--output", default="reports/drift.json")
    args = parser.parse_args()

    df = pd.read_csv(args.data)
    split = len(df) // 2
    reference = build_features(df.iloc[:split])
    current = build_features(apply_simulated_drift(df.iloc[split:]))

    scores = {
        column: round(psi(reference[column].to_numpy(), current[column].to_numpy()), 4)
        for column in reference.columns
    }
    flagged = {name: value for name, value in scores.items() if value > THRESHOLD}

    report = {
        "method": "PSI with 10 reference quantiles",
        "threshold": THRESHOLD,
        "reference_rows": len(reference),
        "current_rows": len(current),
        "drift_simulation": "one third of prices reset to 49.0 and 20% of image URLs removed in current half",
        "scores": scores,
        "flagged": flagged,
    }

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"wrote {output}; flagged {len(flagged)} of {len(scores)} features")


if __name__ == "__main__":
    main()
