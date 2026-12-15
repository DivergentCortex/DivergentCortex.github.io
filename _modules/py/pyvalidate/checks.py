"""Required values, allowed values and explicit string normalization."""
from __future__ import annotations

from collections.abc import Collection
from typing import TypeVar

_T = TypeVar("_T")
_EMPTY_TYPES = (str, bytes, bytearray, list, tuple, dict, set, frozenset)
_ASCII_PRINTABLE_START = 32
_ASCII_DELETE = 127


def required(value: _T | None) -> _T:
    """Reject missing or empty values, preserving zero, False and object identity."""
    if value is None or (isinstance(value, _EMPTY_TYPES) and len(value) == 0):
        raise ValueError("Required value is missing or empty.")
    if isinstance(value, str) and not value.strip():
        raise ValueError("Required value is missing or empty.")
    return value


def one_of(value: _T, allowed: Collection[_T]) -> _T:
    """Assert membership without converting or reporting the rejected value."""
    if value not in allowed:
        raise ValueError("Value is not in the allowed set.")
    return value


def normalize_string(value: object) -> str:
    """Trim outer whitespace and reject remaining ASCII control characters."""
    if not isinstance(value, str):
        raise TypeError("String normalization requires a string.")
    text = value.strip()
    if any(ord(character) < _ASCII_PRINTABLE_START or ord(character) == _ASCII_DELETE for character in text):
        raise ValueError("String contains a control character.")
    return text
