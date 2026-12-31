"""Reproducible local benchmark: incremental vs naive sliding-window average.

Run from the repo root:
    python interview-prep/dsa/benchmark_moving_average.py

Measures wall-clock time only; no cloud or production performance is claimed.
"""

from __future__ import annotations

import time

from sliding_window_moving_average import sliding_window_average

CASES = [(100_000, 100), (10_000, 5_000)]


def naive_moving_average(values: list[float], window: int) -> list[float]:
    """Baseline: rescan the whole window on every arrival, O(n * window)."""
    out = []
    for i in range(len(values)):
        start = max(0, i - window + 1)
        slice_ = values[start : i + 1]
        out.append(sum(slice_) / len(slice_))
    return out


def measure(fn, *args) -> tuple[float, list[float]]:
    started = time.perf_counter()
    result = fn(*args)
    return time.perf_counter() - started, result


def main() -> None:
    for n, window in CASES:
        values = [(i % 97) * 0.25 for i in range(n)]
        incremental_s, incremental = measure(sliding_window_average, values, window)
        naive_s, naive = measure(naive_moving_average, values, window)
        max_diff = max(abs(a - b) for a, b in zip(incremental, naive))
        assert max_diff < 1e-9, f"implementations disagree: {max_diff}"

        print(f"n={n}, window={window}")
        print(f"  incremental: {incremental_s:.4f} s")
        print(f"  naive:       {naive_s:.4f} s")
        print(f"  speedup:     {naive_s / incremental_s:.1f}x")
        print(f"  max |diff|:  {max_diff:.2e}")


if __name__ == "__main__":
    main()
