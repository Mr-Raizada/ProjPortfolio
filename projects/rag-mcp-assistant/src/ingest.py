"""Chunk the policy docs and build a TF-IDF retrieval index.

Usage: python src/ingest.py
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer

DOC_DIR = Path("data/docs")
INDEX_PATH = Path("models/retriever.joblib")


def chunk_text(text: str, max_chars: int = 600) -> list[str]:
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    chunks: list[str] = []
    current = ""
    for paragraph in paragraphs:
        candidate = f"{current}\n\n{paragraph}".strip()
        if len(candidate) <= max_chars:
            current = candidate
            continue
        if current:
            chunks.append(current)
        current = paragraph
    if current:
        chunks.append(current)
    return chunks


def build_index(doc_dir: Path = DOC_DIR) -> dict:
    chunks = []
    for path in sorted(doc_dir.glob("*.md")):
        for index, text in enumerate(chunk_text(path.read_text(encoding="utf-8"))):
            chunks.append({"doc": path.name, "chunk_id": index, "text": text})

    if not chunks:
        raise SystemExit(f"no markdown documents found in {doc_dir}")

    vectorizer = TfidfVectorizer(
        lowercase=True, stop_words="english", ngram_range=(1, 2), sublinear_tf=True
    )
    matrix = vectorizer.fit_transform([chunk["text"] for chunk in chunks])
    return {"vectorizer": vectorizer, "matrix": matrix, "chunks": chunks}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--docs", default=str(DOC_DIR))
    parser.add_argument("--output", default=str(INDEX_PATH))
    args = parser.parse_args()

    artifact = build_index(Path(args.docs))
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(artifact, output)
    doc_count = len(list(Path(args.docs).glob("*.md")))
    print(f"indexed {len(artifact['chunks'])} chunks from {doc_count} docs -> {output}")


if __name__ == "__main__":
    main()
