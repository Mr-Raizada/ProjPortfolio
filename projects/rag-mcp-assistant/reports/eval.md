# Retrieval evaluation

- Questions: **8**
- `hit_rate@3`: **100.0%** (8/8)
- `MRR@3`: **1.000**
- Mean cosine score of retrieved chunks: **0.1532**

| # | Question | Expected doc | Result |
|---:|---|---|---|
| 1 | What are the rules for a valid product image URL? | `image-requirements.md` | PASS |
| 2 | What should I do when the price is negative or the currency is unsupported? | `price-and-currency.md` | PASS |
| 3 | Which top-level categories are accepted in the catalog? | `category-coherence.md` | PASS |
| 4 | How long should a product title be and can it repeat the category name? | `title-guidelines.md` | PASS |
| 5 | What is the difference between a defect and a suppression? | `suppression-and-defects.md` | PASS |
| 6 | How should an MCP server authorize callers and limit tools? | `mcp-deployment-notes.md` | PASS |
| 7 | What makes a listing stale and how do I fix it? | `suppression-and-defects.md` | PASS |
| 8 | Why must the numeric price exclude the currency symbol? | `price-and-currency.md` | PASS |

This is a small, hand-labelled set used to catch regressions when chunking or vectorisation changes. It is not a claim about production RAG quality.
