"""MCP-style tools exposed by the assistant.

The tool schemas follow the Model Context Protocol shape (name, description,
JSON input schema) and are dispatched by name. The optional mcp_server.py wires
the same functions to the Python MCP SDK.
"""
from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd

from retrieve import search

# Reuse the scoring framework from the GCP flagship project instead of copying rules.
GCP_SRC = Path(__file__).resolve().parents[2] / "gcp-catalog-quality-pipeline" / "src"
sys.path.insert(0, str(GCP_SRC))
from quality_scoring import score_dataframe  # noqa: E402

TOOLS = [
    {
        "name": "search_docs",
        "description": "Search catalog policy documents and return ranked snippets with source filenames.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Natural-language question"},
                "top_k": {"type": "integer", "default": 3},
            },
            "required": ["query"],
        },
    },
    {
        "name": "get_doc",
        "description": "Return the full text of one policy document by filename.",
        "inputSchema": {
            "type": "object",
            "properties": {"name": {"type": "string"}},
            "required": ["name"],
        },
    },
    {
        "name": "score_sku",
        "description": "Score a catalog SKU with the shared multi-dimensional quality framework.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "attributes": {
                    "type": "object",
                    "description": "Mapping of SKU attribute names to values",
                }
            },
            "required": ["attributes"],
        },
    },
]


def search_docs(query: str, top_k: int = 3) -> dict:
    return {"results": search(query, top_k=top_k)}


def get_doc(name: str) -> dict:
    root = Path(__file__).resolve().parents[1] / "data" / "docs"
    candidates = [p for p in root.glob("*.md") if p.name == name or p.stem == name]
    if not candidates:
        return {"error": f"document not found: {name}"}
    return {"name": candidates[0].name, "text": candidates[0].read_text(encoding="utf-8")}


def score_sku(attributes: dict) -> dict:
    row = pd.DataFrame([attributes])
    scored = score_dataframe(row).iloc[0]
    return {
        "overall_score": float(scored["overall_score"]),
        "defect_flag": int(scored["defect_flag"]),
        "dimensions": {
            name: float(scored[f"{name}_score"])
            for name in ("completeness", "accuracy", "consistency", "timeliness")
        },
    }


def dispatch(name: str, arguments: dict | None = None) -> dict:
    arguments = arguments or {}
    handlers = {
        "search_docs": lambda: search_docs(**arguments),
        "get_doc": lambda: get_doc(**arguments),
        "score_sku": lambda: score_sku(**arguments),
    }
    if name not in handlers:
        return {"error": f"unknown tool: {name}"}
    try:
        return handlers[name]()
    except TypeError as exc:
        return {"error": f"invalid arguments for {name}: {exc}"}
