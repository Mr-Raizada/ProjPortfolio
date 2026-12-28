# Interview prep — project deep dives

Notes for discussing the projects in this repo in a Data & AI Engineer interview. Every number below is either measured locally on synthetic data or explicitly marked as pending a real cloud run.

## 60-second pitch: Catalog Quality Intelligence (GCP)

> "I built a GCP counterpart to the catalog data-quality work I do at Amazon. A seeded Python generator lands 10,000 synthetic SKUs in Cloud Storage, BigQuery loads the raw and scored tables, and a four-dimension scoring framework — completeness, accuracy, consistency and timeliness — flags defects at a 0.85 threshold. A BigQuery ML logistic-regression classifier predicts defects from the scored feed. I then added serving views, SQL validation assertions and a Looker Studio setup guide so the pipeline can be operated, not just run once. Locally it scores 10,000 rows in about 7.5 seconds and flags 1,310 defects (13.1%). The GCP AUC and cost are still blank because I haven't run it on my own project yet."

## Questions I should be ready to answer

**How do you avoid target leakage in the ML classifier?**
The label `defect_flag` is derived from `overall_score`, so the classifier never sees `overall_score` or any of the four dimension scores. It builds 14 numeric features from raw attributes only (title/brand/description lengths, price, image URL, currency, category one-hots, update age). A random forest reached local ROC-AUC 0.9947 against a logistic regression baseline of 0.9510.

**Why not just deploy the rule engine instead of a model?**
Rules are deterministic and easy to audit — they remain the source of truth for labels. The model is for probabilistic triage on high-volume feeds: it can rank borderline listings for review and generalise to partially noisy attributes. In production I would use rules for hard blocks and the model for prioritisation.

**Why BigQuery ML instead of Vertex AI?**
BQML keeps training and batch prediction inside the warehouse with minimal infrastructure and stays within the free tier for a demo. For low-latency online serving I would export the model to Vertex AI and put an endpoint behind it.

**Batch or streaming?**
Daily batch fits catalog quality today, matching the 10,000+ SKUs/day cadence I know from Amazon. For high-velocity listing updates I would move ingestion to Pub/Sub + Dataflow with the same scoring function reused in the streaming step.

**What did you learn from the local benchmark?**
Timeliness had the lowest mean dimension score (0.7186) because the generator spreads updates over 30 days while the freshness window is 7 days. That shows the framework surfaces an actionable root cause, not just a single pass/fail label. The `invalid` category has a 39.0% defect rate, which is a useful sanity check on the scoring logic.

**How does the RAG assistant ground its answers?**
Six synthetic policy documents are chunked paragraph-by-paragraph up to 600 characters and indexed with TF-IDF. `/ask` returns an extractive answer plus source filenames and cosine scores. The MCP-style tools (`search_docs`, `get_doc`, `score_sku`) are read-only or pure functions, with `score_sku` reusing the GCP project's scoring framework rather than duplicating rules. Eight labelled questions give `hit_rate@3` 100% and `MRR@3` 1.000 — a regression check on a small corpus, not a production claim.

**Why TF-IDF and not embeddings?**
No API key or embedding service is needed, so the loop is offline and deterministic. It is the correct baseline before paying for Vertex AI embeddings + Gemini. The retriever interface stays the same when I swap the vectoriser.

**How do you monitor a model after launch?**
The classifier project computes Population Stability Index (PSI) per numeric feature between a reference and current window, using reference quantiles with open-ended bins; >0.2 triggers investigation. On a simulated promotion feed, four of 14 features were flagged. One flag (`title_len`, 2.199) turned out to be an artifact of synthetic five-digit SKU IDs in the second half of the feed — a good example of why an alert needs human inspection before action.

## Numbers I can defend vs numbers I must not claim

| Defensible today | Not yet measured |
|---|---|
| Amazon work: 10,000+ SKUs/day, -40% manual review, +25% accuracy | GCP AUC / precision / recall from `ML.EVALUATE` |
| Local GCP pipeline: 10,000 rows, 1,310 defects (13.1%), ~7.5 s | BigQuery bytes billed and GCP cost per 10K rows |
| ML classifier: RF AUC 0.9947, recall 0.9809, F1 0.7537 | Online serving latency on Cloud Run |
| RAG eval: 8 questions, hit_rate@3 100%, MRR@3 1.000 | Production retrieval accuracy on real policy docs |

## Before an interview

Run the GCP pipeline on your own project (`setup.ps1` with `PROJECT_ID`, `BUCKET`, `DATASET`) and fill the AUC and cost cells in `projects/gcp-catalog-quality-pipeline/README.md`. Never estimate cloud numbers you have not observed.
