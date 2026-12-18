"""Generate a synthetic daily catalog feed, score it, and write two CSVs.

Usage:
    python src/pipeline.py --rows 10000 --out data/skus.csv
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import pandas as pd

from quality_scoring import score_dataframe

CATEGORIES = ["electronics", "home", "fashion", "beauty", "sports"]
CURRENCIES = ["INR", "USD", "EUR"]


def generate_catalog(rows: int, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    ids = [f"SKU{i:07d}" for i in range(1, rows + 1)]

    df = pd.DataFrame(
        {
            "sku_id": ids,
            "title": ["Catalog item " + str(i) for i in range(1, rows + 1)],
            "brand": rng.choice(["acme", "northwind", "globex", "unknown", ""], rows),
            "category": rng.choice(CATEGORIES, rows),
            "description": ["A useful product for everyday use."] * rows,
            "image_url": ["https://images.example.com/" + i + ".jpg" for i in ids],
            "price": rng.uniform(99, 25_000, rows).round(2),
            "currency": rng.choice(CURRENCIES, rows),
            "updated_at": [
                (pd.Timestamp.utcnow() - pd.Timedelta(days=int(d))).isoformat()
                for d in rng.integers(0, 30, rows)
            ],
        }
    )

    # Inject realistic defects (~12%) so the ML label is not trivial.
    n = int(rows * 0.12)
    idx = rng.choice(rows, n, replace=False)
    df.loc[idx[: n // 4], "title"] = ""
    df.loc[idx[n // 4 : n // 2], "image_url"] = ""
    df.loc[idx[n // 2 : 3 * n // 4], "price"] = -1.0
    df.loc[idx[3 * n // 4 :], "category"] = "invalid"
    return df


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rows", type=int, default=10_000)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--out", type=str, default="data/skus.csv")
    args = parser.parse_args()

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)

    raw = generate_catalog(args.rows, args.seed)
    scored = score_dataframe(raw)

    raw.to_csv(out, index=False)
    scored_path = out.with_name(out.stem + "_scored.csv")
    scored.to_csv(scored_path, index=False)

    print(f"rows={len(scored)}")
    print(f"defects={int(scored['defect_flag'].sum())} ({scored['defect_flag'].mean():.1%})")
    print(f"raw      -> {out}")
    print(f"scored   -> {scored_path}")


if __name__ == "__main__":
    main()
