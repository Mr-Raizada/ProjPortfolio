"""Evaluate retrieval quality against a small labelled question set.

Usage: python src/evaluate.py
"""
from __future__ import annotations

import json
from pathlib import Path

from retrieve import search

QUESTIONS = Path("data/eval_questions.json")
OUTPUT = Path("reports/eval.md")


def main() -> None:
    cases = json.loads(QUESTIONS.read_text(encoding="utf-8"))
    top_k = 3
    hits = 0
    reciprocal_rank = 0.0
    scores = []

    for case in cases:
        results = search(case["question"], top_k=top_k)
        scores.extend(result["score"] for result in results)
        for rank, result in enumerate(results, start=1):
            if result["doc"] == case["expected_doc"]:
                hits += 1
                reciprocal_rank += 1 / rank
                break

    total = len(cases)
    hit_rate = hits / total if total else 0.0
    mrr = reciprocal_rank / total if total else 0.0
    mean_score = sum(scores) / len(scores) if scores else 0.0

    lines = [
        "# Retrieval evaluation",
        "",
        f"- Questions: **{total}**",
        f"- `hit_rate@{top_k}`: **{hit_rate:.1%}** ({hits}/{total})",
        f"- `MRR@{top_k}`: **{mrr:.3f}**",
        f"- Mean cosine score of retrieved chunks: **{mean_score:.4f}**",
        "",
        "| # | Question | Expected doc | Result |",
        "|---:|---|---|---|",
    ]

    for index, case in enumerate(cases, start=1):
        results = search(case["question"], top_k=top_k)
        found = case["expected_doc"] in [result["doc"] for result in results]
        lines.append(
            f"| {index} | {case['question']} | `{case['expected_doc']}` | "
            f"{'PASS' if found else 'MISS'} |"
        )

    lines.extend(
        [
            "",
            "This is a small, hand-labelled set used to catch regressions when chunking or "
            "vectorisation changes. It is not a claim about production RAG quality.",
            "",
        ]
    )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"hit_rate@{top_k}={hit_rate:.1%} mrr={mrr:.3f} -> {OUTPUT}")


if __name__ == "__main__":
    main()
