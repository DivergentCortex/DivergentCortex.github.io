"""Finite bounds and lossless settings conversion regressions."""
from __future__ import annotations

import unittest

from pypaths import add_module_path

add_module_path()

from pyvalidate import in_range, positive_number, to_bool, to_int


class NumberTests(unittest.TestCase):
    def test_bounds_are_inclusive_and_preserve_input(self) -> None:
        for value in (0, 1, 1.5, 2):
            self.assertIs(in_range(value, minimum=0, maximum=2), value)
        huge = 10 ** 1000
        self.assertIs(in_range(huge), huge)

    def test_bounds_reject_nonfinite_nonnumeric_and_booleans(self) -> None:
        for value in (float("nan"), float("inf"), -float("inf")):
            with self.assertRaises(ValueError):
                in_range(value)
        for value in (True, False, "1", None, object()):
            with self.assertRaises(TypeError):
                in_range(value)

    def test_bounds_reject_outside_values_and_invalid_configuration(self) -> None:
        with self.assertRaises(ValueError):
            in_range(-1, minimum=0)
        with self.assertRaises(ValueError):
            in_range(3, maximum=2)
        with self.assertRaises(ValueError):
            in_range(1, minimum=2, maximum=1)
        with self.assertRaises(ValueError):
            in_range(1, minimum=float("nan"))
        with self.assertRaises(TypeError):
            in_range(1, maximum=True)

    def test_positive_timeout_contract(self) -> None:
        for value in (1, 0.001, 10 ** 1000):
            self.assertIs(positive_number(value), value)
        for value in (0, -0.0, -1, float("nan"), float("inf")):
            with self.assertRaises(ValueError):
                positive_number(value)
        with self.assertRaises(TypeError):
            positive_number(True)

    def test_integer_conversion_never_truncates(self) -> None:
        for value, expected in ((2, 2), (2.0, 2), (" +2 ", 2), ("-2", -2), ("0", 0)):
            self.assertEqual(to_int(value), expected)
        for value in (1.1, float("nan"), float("inf"), "1.0", "", "+", "1_000", "private-canary-value"):
            with self.assertRaises(ValueError) as caught:
                to_int(value)
            self.assertNotIn("private-canary-value", str(caught.exception))
        for value in (True, False, None, b"1"):
            with self.assertRaises(TypeError):
                to_int(value)

    def test_boolean_conversion_uses_canonical_word_sets(self) -> None:
        for value in (True, 1, " true ", "YES", "y", "on", "1"):
            self.assertIs(to_bool(value), True)
        for value in (False, 0, " false ", "NO", "n", "off", "0"):
            self.assertIs(to_bool(value), False)
        for value in (None, 1.0, 2, "", "private-canary-value", object()):
            with self.assertRaises(ValueError) as caught:
                to_bool(value)
            self.assertNotIn("private-canary-value", str(caught.exception))

    def test_pydb_pool_settings_composition(self) -> None:
        pool_min = to_int("0")
        pool_max = to_int("5")
        self.assertEqual(in_range(pool_min, minimum=0, maximum=pool_max), 0)
        self.assertEqual(in_range(pool_max, minimum=1), 5)
        with self.assertRaises(ValueError):
            in_range(to_int("6"), minimum=0, maximum=pool_max)
        with self.assertRaises(ValueError):
            in_range(to_int("0"), minimum=1)


if __name__ == "__main__":
    unittest.main()
