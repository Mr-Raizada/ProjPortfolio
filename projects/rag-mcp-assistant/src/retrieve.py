"""TF-IDF retrieval over the indexed policy documents."""
from __future__ import annotations

from pathlib import Path

import joblib

INDEX_PATH = Path("models/retriever.joblib")


def load_index(path: Path = INDEX_PATH) -> dict:
    if not path.exists():
        raise SystemExit(f"missing {path} — run src/ingest.py first")
    return joblib.load(path)


def search(query: str, top_k: int = 3, index: dict | None = None) -> list[dict]:
    index = index or load_index()
    query_vector = index["vectorizer"].transform([query])
    scores = (index["matrix"] @ query_vector.T).toarray().ravel()
    ranked = scores.argsort()[::-1][:top_k]

    results = []
    for position in ranked:
        score = float(scores[position])
        if score <= 0:
            continue
        chunk = index["chunks"][position]
        results.append({**chunk, "score": round(score, 4)})
    return results
