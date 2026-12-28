"""Unit tests for sliding_window_moving_average."""

import unittest

from sliding_window_moving_average import MovingAverage, sliding_window_average


class TestMovingAverage(unittest.TestCase):
    def test_partial_then_full_window(self):
        self.assertEqual(sliding_window_average([1, 3, 5, 7, 9], 3), [1.0, 2.0, 3.0, 5.0, 7.0])

    def test_window_of_one_returns_values(self):
        self.assertEqual(sliding_window_average([2, -4, 6.5], 1), [2.0, -4.0, 6.5])

    def test_window_larger_than_stream(self):
        self.assertEqual(sliding_window_average([10, 20], 5), [10.0, 15.0])

    def test_empty_stream(self):
        self.assertEqual(sliding_window_average([], 3), [])

    def test_matches_naive_recomputation(self):
        values = [4, 8, 15, 16, 23, 42, 0, -3, 7]
        for window in range(1, len(values) + 2):
            expected = [
                sum(values[max(0, i - window + 1) : i + 1]) / len(values[max(0, i - window + 1) : i + 1])
                for i in range(len(values))
            ]
            self.assertEqual(sliding_window_average(values, window), expected)

    def test_streaming_class_matches_batch_helper(self):
        tracker = MovingAverage(4)
        streamed = [tracker.next(v) for v in [1, 2, 3, 4, 5, 6]]
        self.assertEqual(streamed, sliding_window_average([1, 2, 3, 4, 5, 6], 4))

    def test_invalid_window_rejected(self):
        for bad in (0, -1, 2.5, True, "3"):
            with self.subTest(window=bad):
                with self.assertRaises(ValueError):
                    MovingAverage(bad)
                with self.assertRaises(ValueError):
                    sliding_window_average([1, 2], bad)

    def test_queue_size_bounded_by_window(self):
        tracker = MovingAverage(3)
        for v in range(20):
            tracker.next(v)
        self.assertEqual(len(tracker._values), 3)


if __name__ == "__main__":
    unittest.main()
