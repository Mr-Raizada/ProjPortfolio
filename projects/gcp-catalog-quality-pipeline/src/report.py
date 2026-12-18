"""Turn a scored CSV into a reproducible local benchmark report.

Usage:
    python src/report.py --input data/skus_scored.csv --output reports/local_benchmark.md

This reports local scoring behaviour only. It does NOT claim any GCP metrics,
model AUC or cloud cost — those must come from an actual GCP run.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd

from quality_scoring import DEFECT_THRESHOLD, WEIGHTS

DIMENSIONS = list(WEIGHTS)


def build_report(input_path: Path) -> str:
    df = pd.read_csv(input_path)

    if "defect_flag" not in df.columns:
        raise ValueError("Input CSV must contain a defect_flag column (run pipeline.py first).")

    rows = len(df)
    defects = int(df["defect_flag"].sum())
    defect_rate = defects / rows if rows else 0.0

    lines = [
        "# Local benchmark — Catalog Quality Intelligence",
        "",
        "> Generated from a seeded synthetic feed on the local machine. ",
        "> This is **not** a GCP benchmark and contains no cloud cost or model AUC figures.",
        "",
        f"- Source: `{input_path.as_posix()}`",
        f"- Rows scored: **{rows:,}**",
        f"- Defects flagged: **{defects:,}** ({defect_rate:.1%})",
        f"- Overall defect threshold: `< {DEFECT_THRESHOLD}`",
        "",
        "## Dimension averages",
        "",
        "| Dimension | Weight | Mean score |",
        "|---|---:|---:|",
    ]

    for dimension in DIMENSIONS:
        column = f"{dimension}_score"
        mean = df[column].mean() if column in df.columns else float("nan")
        lines.append(f"| {dimension} | {WEIGHTS[dimension]:.0%} | {mean:.4f} |")

    lines.extend(["", "## Defect rate by category", "", "| Category | Rows | Defects | Rate |", "|---|---:|---:|---:|"])

    if "category" in df.columns:
        grouped = df.groupby("category")["defect_flag"].agg(["size", "sum"])
        for category, values in grouped.sort_values("sum", ascending=False).iterrows():
            rate = values["sum"] / values["size"] if values["size"] else 0.0
            lines.append(f"| {category} | {int(values['size']):,} | {int(values['sum']):,} | {rate:.1%} |")

    means = {
        dimension: df[f"{dimension}_score"].mean()
        for dimension in DIMENSIONS
        if f"{dimension}_score" in df.columns
    }
    if means:
        weakest = min(means, key=means.get)
        lines.extend(
            [
                "",
                "## Where to look first",
                "",
                f"- Lowest mean dimension: `{weakest}` ({means[weakest]:.4f}). "
                "This is the most useful first hypothesis for a remediation sprint.",
                "- `invalid` is not an allowed category, so its high defect rate is expected "
                "and acts as a sanity check on the scoring logic.",
            ]
        )

    lines.extend(
        [
            "",
            "## Still to measure on GCP",
            "",
            "- AUC / precision / recall from `ML.EVALUATE` after running `sql/bqml_model.sql`.",
            "- BigQuery bytes billed and cost per 10K rows from the Billing console.",
            "- End-to-end GCS → BigQuery → BQML wall-clock time.",
            "",
        ]
    )
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", default="data/skus_scored.csv")
    parser.add_argument("--output", default="reports/local_benchmark.md")
    args = parser.parse_args()

    text = build_report(Path(args.input))
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(text, encoding="utf-8")
    print(f"wrote {output} ({len(text.splitlines())} lines)")


if __name__ == "__main__":
    main()
