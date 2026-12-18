"""Grounded, extractive assistant API — no LLM key required.

Usage: uvicorn src.api:app --reload
"""
from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel, Field

from retrieve import search
from tools import TOOLS, dispatch

app = FastAPI(title="Catalog Quality RAG Assistant", version="1.0.0")


class Question(BaseModel):
    question: str
    top_k: int = Field(default=3, ge=1, le=6)


class ToolCall(BaseModel):
    name: str
    arguments: dict = Field(default_factory=dict)


@app.get("/health")
def health() -> dict:
    index_exists = (Path(__file__).resolve().parents[1] / "models" / "retriever.joblib").exists()
    return {"status": "ok" if index_exists else "index_missing"}


@app.get("/tools")
def list_tools() -> dict:
    return {"tools": TOOLS}


@app.post("/tools/call")
def call_tool(call: ToolCall) -> dict:
    return dispatch(call.name, call.arguments)


@app.post("/ask")
def ask(payload: Question) -> dict:
    results = search(payload.question, top_k=payload.top_k)
    if not results:
        return {
            "answer": "I could not find a grounded answer in the policy documents.",
            "sources": [],
            "mode": "extractive",
        }

    sentences = []
    for result in results:
        for sentence in result["text"].replace("\n", " ").split(". "):
            sentence = sentence.strip().rstrip(".")
            if len(sentence) >= 25:
                sentences.append(f"{sentence}.")
            if len(sentences) == 3:
                break
        if len(sentences) >= 3:
            break

    return {
        "answer": " ".join(sentences),
        "sources": [
            {"doc": result["doc"], "chunk_id": result["chunk_id"], "score": result["score"]}
            for result in results
        ],
        "confidence": results[0]["score"],
        "mode": "extractive (no LLM key required)",
    }
