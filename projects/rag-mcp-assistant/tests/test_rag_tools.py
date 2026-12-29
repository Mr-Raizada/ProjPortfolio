"""Unit tests for RAG ingestion, TF-IDF retrieval and MCP-style tool dispatch.

Run from projects/rag-mcp-assistant:
    python -m unittest discover -s tests -v
"""

from __future__ import annotations

import sys
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ingest import build_index, chunk_text  # noqa: E402
from retrieve import search  # noqa: E402
from tools import TOOLS, dispatch, get_doc, score_sku  # noqa: E402


class TestChunking(unittest.TestCase):
    def test_packs_paragraphs_up_to_limit(self):
        text = "First paragraph.\n\nSecond paragraph.\n\nThird paragraph."
        chunks = chunk_text(text, max_chars=40)
        self.assertEqual(chunks, ["First paragraph.\n\nSecond paragraph.", "Third paragraph."])

    def test_empty_or_whitespace_input(self):
        self.assertEqual(chunk_text(""), [])
        self.assertEqual(chunk_text("\n\n   \n"), [])

    def test_single_paragraph_longer_than_limit_kept_intact(self):
        long = "word " * 200
        self.assertEqual(chunk_text(long.strip(), max_chars=50), [long.strip()])


class TestRetrieval(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.index = build_index(Path(__file__).resolve().parents[1] / "data" / "docs")

    def test_index_built_from_synthetic_policy_docs(self):
        self.assertEqual(len(self.index["chunks"]), 13)
        self.assertEqual(self.index["matrix"].shape[0], 13)

    def test_top_result_matches_query_topic(self):
        results = search("price currency", top_k=3, index=self.index)
        self.assertTrue(results)
        self.assertLessEqual(len(results), 3)
        self.assertIn("price-and-currency.md", [r["doc"] for r in results])
        self.assertGreater(results[0]["score"], 0)

    def test_scores_descending_and_unrelated_query_returns_empty(self):
        results = search("image requirements", top_k=5, index=self.index)
        scores = [r["score"] for r in results]
        self.assertEqual(scores, sorted(scores, reverse=True))
        self.assertEqual(search("zzzzqqqqxxxx", top_k=3, index=self.index), [])

    def test_top_k_zero_returns_empty(self):
        self.assertEqual(search("price", top_k=0, index=self.index), [])

    def test_build_index_uses_only_markdown_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "policy.md").write_text("Alpha policy about prices.", encoding="utf-8")
            (root / "notes.txt").write_text("Ignored text file.", encoding="utf-8")
            index = build_index(root)
            self.assertEqual(len(index["chunks"]), 1)
            self.assertEqual(index["chunks"][0]["doc"], "policy.md")


class TestTools(unittest.TestCase):
    def test_tool_schemas_have_names_and_required_fields(self):
        self.assertEqual([t["name"] for t in TOOLS], ["search_docs", "get_doc", "score_sku"])
        for tool in TOOLS:
            self.assertTrue(tool["description"])
            self.assertEqual(tool["inputSchema"]["type"], "object")
            self.assertTrue(tool["inputSchema"].get("required"))

    def test_get_doc_by_filename_and_stem_and_missing(self):
        found = get_doc("title-guidelines.md")
        self.assertEqual(found["name"], "title-guidelines.md")
        self.assertIn("title", found["text"].lower())
        self.assertEqual(get_doc("title-guidelines")["name"], found["name"])
        self.assertIn("error", get_doc("does-not-exist.md"))

    def test_score_sku_matches_shared_gcp_scoring_framework(self):
        from quality_scoring import score_dataframe

        attributes = {
            "title": "Wireless Mouse",
            "brand": "Acme",
            "category": "electronics",
            "image_url": "https://example.com/mouse.jpg",
            "description": "Ergonomic wireless mouse",
            "price": 999.0,
            "sku_id": "SKU123456",
            "currency": "INR",
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        result = dispatch("score_sku", {"attributes": attributes})
        expected = score_dataframe(pd.DataFrame([attributes])).iloc[0]
        self.assertEqual(result["overall_score"], float(expected["overall_score"]))
        self.assertEqual(result["defect_flag"], int(expected["defect_flag"]))
        self.assertEqual(result["dimensions"]["timeliness"], 1.0)
        self.assertEqual(result["defect_flag"], 0)

    def test_dispatch_error_paths(self):
        self.assertIn("error", dispatch("unknown_tool", {}))
        self.assertIn("error", dispatch("get_doc", {"wrong_arg": "x"}))
        self.assertIn("error", dispatch("search_docs", {"top_k": 1}))


if __name__ == "__main__":
    unittest.main()
