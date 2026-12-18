# Catalog Quality RAG Assistant (with MCP-style tools)

A small, fully local retrieval-augmented assistant for catalog policy questions. It grounds every answer in one of six synthetic policy documents and returns the source filenames with similarity scores.

This project extends two ideas already in my profile — **MCP servers on AWS** and **BPE/LLM tooling** — into a concrete AI engineering artefact: document chunking, retrieval, tool schemas, evaluation and a serving API.

## Why TF-IDF first?

There is no API key or embedding service required, so the whole loop runs offline and deterministically. It is the right baseline before paying for embeddings or a hosted LLM. The README explains the upgrade path to Vertex AI embeddings + Gemini.

```
data/docs/*.md  →  ingest.py (chunk + TF-IDF)  →  models/retriever.joblib
                                                        ↓
                                    retrieve.py (cosine top-k)
                                        ↓              ↓
                                  api.py /ask     tools.py (MCP-style)
                                                        ↓
                                            optional mcp_server.py
                                                        ↓
                                     evaluate.py (8 labelled questions)
```

## Tools

| Tool | Purpose |
|---|---|
| `search_docs(query, top_k)` | Ranked policy snippets with `doc`, `chunk_id`, `score` |
| `get_doc(name)` | Full text of one policy document |
| `score_sku(attributes)` | Quality score from the shared GCP project's framework |

Schemas follow the MCP shape (`name`, `description`, `inputSchema`) and are listed at `GET /tools`. `mcp_server.py` registers the same functions with the Python MCP SDK when installed; nothing else depends on that SDK.

## Run it

```bash
pip install -r requirements.txt

python src/ingest.py
python src/evaluate.py

uvicorn src.api:app --reload
# GET  http://localhost:8000/health
# GET  http://localhost:8000/tools
# POST http://localhost:8000/ask      {"question": "What makes an image URL valid?"}
# POST http://localhost:8000/tools/call  {"name": "score_sku", "arguments": {...}}

# Optional real MCP transport:
pip install mcp
python src/mcp_server.py
```

## Measured local results

From `reports/eval.md` (8 hand-labelled questions, top-3 retrieval):

| Metric | Value |
|---|---|
| `hit_rate@3` | **100.0%** (8/8) |
| `MRR@3` | **1.000** |
| Index size | 13 chunks from 6 documents |
| Answer mode | Extractive — no LLM key required |

Small corpus, so these numbers are a regression check, not a production RAG claim.

## Interview talking points

- **Grounding and citations:** the API returns source documents with every answer, which makes errors traceable.
- **Chunking:** paragraph-aware chunks of up to 600 characters keep rules intact while limiting context size.
- **Baseline before complexity:** TF-IDF plus cosine similarity is cheap and testable; the next step would be Vertex AI embeddings with the same retriever interface.
- **Tool boundaries:** read-only retrieval and a pure scoring function are safe to expose; no shell or arbitrary network tool is offered.
- **Evaluation:** a labelled question set catches regressions when chunking or vectorisation changes.

## Data note

All policy documents are synthetic examples written for this project. They are not copies of any employer's internal documentation.
