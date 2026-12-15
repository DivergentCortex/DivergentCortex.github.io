"""Finite bounds and lossless primitive coercions for runtime settings."""
from __future__ import annotations

import math

_TRUE_VALUES = frozenset(("1", "true", "yes", "y", "on"))
_FALSE_VALUES = frozenset(("0", "false", "no", "n", "off"))


def _number(value: object) -> int | float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise TypeError("Numeric validation requires an integer or float, not a boolean.")
    if isinstance(value, float) and not math.isfinite(value):
        raise ValueError("Numeric value must be finite.")
    return value


def in_range(
    value: object, *, minimum: float | None = None,
    maximum: float | None = None,
) -> int | float:
    """Assert inclusive finite bounds; omitting both bounds checks finiteness."""
    number = _number(value)
    lower = _number(minimum) if minimum is not None else None
    upper = _number(maximum) if maximum is not None else None
    if lower is not None and upper is not None and lower > upper:
        raise ValueError("Minimum bound exceeds maximum bound.")
    if lower is not None and number < lower:
        raise ValueError("Numeric value is below the minimum bound.")
    if upper is not None and number > upper:
        raise ValueError("Numeric value exceeds the maximum bound.")
    return number


def positive_number(value: object) -> int | float:
    """Require a finite value strictly greater than zero."""
    number = _number(value)
    if number <= 0:
        raise ValueError("Numeric value must be positive.")
    return number


def to_int(value: object) -> int:
    """Accept native integers, integral finite floats and ASCII integer text."""
    if type(value) is int:
        return value
    if type(value) is float:
        if not math.isfinite(value) or not value.is_integer():
            raise ValueError("Integer conversion requires a finite whole number.")
        return int(value)
    if isinstance(value, str):
        text = value.strip()
        digits = text[1:] if text.startswith(("+", "-")) else text
        if not digits or not digits.isascii() or not digits.isdecimal():
            raise ValueError("Integer conversion requires decimal integer text.")
        try:
            return int(text)
        except ValueError:
            raise ValueError("Integer text exceeds the supported conversion limit.") from None
    raise TypeError("Integer conversion requires an integer, whole float or integer text.")


def to_bool(value: object) -> bool:
    """Accept booleans, integer zero/one and the canonical config word sets."""
    if type(value) is bool:
        return value
    if type(value) is int and value in (0, 1):
        return bool(value)
    if isinstance(value, str):
        text = value.strip().lower()
        if text in _TRUE_VALUES:
            return True
        if text in _FALSE_VALUES:
            return False
    raise ValueError("Boolean conversion requires a boolean, zero/one or boolean text.")
