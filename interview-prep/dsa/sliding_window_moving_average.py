"""Sliding-window moving average over a stream of numbers.

Interview relevance: computing a rolling defect rate or 7-day freshness metric
on a high-volume catalog feed without rescanning the whole stream on every
arrival. The standard approach keeps a queue of the last `window` values and
an incremental running sum.

Complexity:
    MovingAverage.next: O(1) amortized time, O(window) space.
    sliding_window_average: O(n) time, O(min(window, n)) working space
    (O(n) for the returned list of n averages).
"""

from collections import deque


class MovingAverage:
    """Maintain the mean of the most recent `window` values in a data stream.

    The running sum is updated by subtracting the value that leaves the window
    and adding the new arrival, so each `next` call avoids a O(window) sum.

    Args:
        window: Positive integer size of the rolling window.

    Raises:
        ValueError: If `window` is not a positive integer.
    """

    def __init__(self, window: int) -> None:
        if not isinstance(window, int) or isinstance(window, bool) or window <= 0:
            raise ValueError("window must be a positive integer")
        self.window = window
        self._values: deque[float] = deque()
        self._total: float = 0.0

    def next(self, value: float) -> float:
        """Add `value` to the stream and return the current window mean.

        Before the stream has `window` items, the mean is over all items seen.
        """
        self._values.append(value)
        self._total += value
        if len(self._values) > self.window:
            self._total -= self._values.popleft()
        return self._total / len(self._values)


def sliding_window_average(values: list[float], window: int) -> list[float]:
    """Return the moving average after each element of `values` arrives.

    Args:
        values: Sequence of numeric observations (e.g. hourly defect counts).
        window: Positive integer size of the rolling window.

    Returns:
        A list of the same length as `values`, where entry i is the mean of
        values[max(0, i - window + 1) : i + 1].

    Raises:
        ValueError: If `window` is not a positive integer.
    """
    tracker = MovingAverage(window)
    return [tracker.next(value) for value in values]


if __name__ == "__main__":
    sample = [1, 3, 5, 7, 9]
    print(sliding_window_average(sample, window=3))
