# DSA practice

Solutions written while preparing for Google Data & AI Engineer interviews, chosen for relevance to data pipelines and streaming analytics. Each solution includes complexity notes and a passing `unittest` suite.

Run all tests from the repo root:

```bash
python -m unittest discover -s interview-prep/dsa -v
```

| Problem | File | Time / Space | Why it matters here |
|---|---|---|---|
| Sliding-window moving average | `sliding_window_moving_average.py` | O(1) amortized per update, O(window) space | Rolling defect rate / 7-day freshness mean over a SKU stream without rescanning |
