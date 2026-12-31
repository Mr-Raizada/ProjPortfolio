# DSA practice

Solutions written while preparing for Google Data & AI Engineer interviews, chosen for relevance to data pipelines and streaming analytics. Each solution includes complexity notes and a passing `unittest` suite.

Run all tests from the repo root:

```bash
python -m unittest discover -s interview-prep/dsa -v
```

| Problem | File | Time / Space | Why it matters here |
|---|---|---|---|
| Sliding-window moving average | `sliding_window_moving_average.py` | O(1) amortized per update, O(window) space | Rolling defect rate / 7-day freshness mean over a SKU stream without rescanning |

## Verified local benchmark

`benchmark_moving_average.py` compares the incremental `deque` implementation against a naive O(window) rescan on a synthetic stream, asserting identical outputs before reporting timings. Reproduce from the repo root:

```bash
python interview-prep/dsa/benchmark_moving_average.py
```

Representative run (Python 3.11.9, local Windows machine; timings vary with hardware and load — not a production benchmark):

| Stream size `n` | Window | Incremental | Naive rescan | Speedup | Max abs diff |
|---|---|---|---|---|---|
| 100,000 | 100 | 0.1512 s | 0.3631 s | 2.4x | 0.00e+00 |
| 10,000 | 5,000 | 0.0141 s | 0.7334 s | 51.9x | 0.00e+00 |

The takeaway for interviews: with a small fixed window, Python's C-level `sum` keeps the naive loop competitive, so the constant-factor win is modest (~2x). The incremental design pays off as the window grows, because per-update cost stays O(1) instead of O(window) — here ~52x at window 5,000 on the same machine.
