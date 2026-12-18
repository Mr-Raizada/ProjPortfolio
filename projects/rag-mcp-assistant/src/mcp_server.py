"""Optional real MCP server using the Python MCP SDK.

Install with: pip install mcp
Run with:    python src/mcp_server.py

The HTTP API in api.py works without this dependency; this file simply exposes
the exact same tools over MCP when the SDK is available.
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

try:
    from mcp.server.fastmcp import FastMCP
except ImportError as exc:
    raise SystemExit("MCP SDK not installed. Run: pip install mcp") from exc

from tools import get_doc, score_sku, search_docs

mcp = FastMCP("catalog-quality-assistant")


@mcp.tool()
def search_docs_tool(query: str, top_k: int = 3) -> dict:
    """Search catalog policy documents and return ranked snippets."""
    return search_docs(query, top_k=top_k)


@mcp.tool()
def get_doc_tool(name: str) -> dict:
    """Return the full text of a policy document by filename or stem."""
    return get_doc(name)


@mcp.tool()
def score_sku_tool(attributes: dict) -> dict:
    """Score a SKU with the shared catalog data-quality framework."""
    return score_sku(attributes)


if __name__ == "__main__":
    mcp.run()
