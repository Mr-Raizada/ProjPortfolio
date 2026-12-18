"""Run with: python -m unittest discover -s tests"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from monitor import psi, apply_simulated_drift
from features import build_features
import pandas as pd


class DriftTests(unittest.TestCase):
    def test_identical_distributions_have_zero_psi(self):
        values = list(range(100))
        self.assertAlmostEqual(psi(values, values), 0.0, places=6)

    def test_applied_drift_is_detected(self):
        frame = pd.DataFrame(
            {
                "price": [100.0 + i for i in range(100)],
                "title": ["item"] * 100,
                "brand": ["acme"] * 100,
                "description": ["desc"] * 100,
                "sku_id": [f"SKU{i:05d}" for i in range(100)],
                "image_url": ["https://example.com/a.jpg"] * 100,
                "currency": ["INR"] * 100,
                "updated_at": ["2026-01-01T00:00:00Z"] * 100,
                "category": ["home"] * 100,
            }
        )
        reference = build_features(frame)
        current = build_features(apply_simulated_drift(frame))
        self.assertGreater(psi(reference["price_log"], current["price_log"]), 0.2)


if __name__ == "__main__":
    unittest.main()
