"""Required, membership and string contracts."""
from __future__ import annotations

import unittest

from pypaths import add_module_path

add_module_path()

from pyvalidate import normalize_string, one_of, required


class CheckTests(unittest.TestCase):
    def test_required_preserves_valid_inputs(self) -> None:
        for value in (0, False, "  text  ", [1], {"a": 1}, object()):
            self.assertIs(required(value), value)

    def test_required_rejects_missing_empty_and_blank(self) -> None:
        for value in (None, "", " \n\t", b"", bytearray(), [], (), {}, set(), frozenset()):
            with self.subTest(value_type=type(value).__name__), self.assertRaises(ValueError):
                required(value)

    def test_allowed_values_preserve_identity(self) -> None:
        value = ["a"]
        self.assertIs(one_of(value, [value]), value)
        self.assertEqual(one_of("ro", ("ro", "rw")), "ro")

    def test_allowed_values_refuse_unknown_and_empty_set(self) -> None:
        for allowed in ((), ("ro", "rw")):
            with self.assertRaises(ValueError) as caught:
                one_of("private-canary-value", allowed)
            self.assertNotIn("private-canary-value", str(caught.exception))

    def test_normalization_is_explicit_and_does_not_authorize(self) -> None:
        self.assertEqual(normalize_string(" \tname\n"), "name")
        self.assertEqual(normalize_string(" \t"), "")
        self.assertEqual(normalize_string("../file; echo name"), "../file; echo name")
        self.assertEqual(normalize_string("alpha beta"), "alpha beta")
        self.assertEqual(normalize_string("a b"), "a b")
        self.assertEqual(normalize_string("a~b"), "a~b")

    def test_normalization_rejects_controls_and_nonstrings(self) -> None:
        for value in ("a\nb", "a\x00b", "a\x1fb", "a\x7fb"):
            with self.assertRaises(ValueError):
                normalize_string(value)
        for value in (None, 3, True, b"name"):
            with self.assertRaises(TypeError):
                normalize_string(value)


if __name__ == "__main__":
    unittest.main()
