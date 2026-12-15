"""http_url scheme and shape contract."""
from __future__ import annotations

import unittest

from pypaths import add_module_path

add_module_path()

from pyvalidate import http_url


class HttpUrlTests(unittest.TestCase):
    def test_accepts_absolute_http_and_https_urls_and_trims(self) -> None:
        self.assertEqual(http_url(" https://example.org/a?b=1#c "), "https://example.org/a?b=1#c")
        self.assertEqual(http_url("HTTP://Example.org:8080/x"), "HTTP://Example.org:8080/x")

    def test_refuses_other_schemes_and_relative_forms(self) -> None:
        for value in ("javascript:alert(1)", "data:text/html,x", "file:///etc/passwd", "ftp://example.org/a",
                      "//example.org/a", "example.org/a", "/a/b", "https://", "http:///path", "https:example.org"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                http_url(value)

    def test_refuses_malformed_authority_controls_and_nonstrings(self) -> None:
        for value in ("http://[::1", "https://exa\nmple.org"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                http_url(value)
        for value in (None, 3, b"https://example.org"):
            with self.subTest(value=value), self.assertRaises(TypeError):
                http_url(value)

    def test_refusal_does_not_echo_the_value(self) -> None:
        with self.assertRaises(ValueError) as caught:
            http_url("javascript:private-canary-value")
        self.assertNotIn("private-canary-value", str(caught.exception))


if __name__ == "__main__":
    unittest.main()
