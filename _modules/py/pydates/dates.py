"""Canonical ingestion-time date helpers for the fleet standard."""

from __future__ import annotations

import re
from datetime import date, datetime, time, timedelta, timezone, tzinfo
from typing import Any

__all__ = [
    "coerce_date",
    "format_local_date",
    "format_local_datetime",
    "normalize_ingestion_date",
    "shift_local_date",
]

# The one input grammar of every language. ASCII digits, US order for the
# year-last forms, and a time and offset only after a date.
_DATE_TEXT = re.compile(
    r"(?:(?P<year>\d{4})(?P<sep>[-/])(?P<month>\d{1,2})(?P=sep)(?P<day>\d{1,2})"
    r"|(?P<us_month>\d{1,2})(?P<us_sep>[-/])(?P<us_day>\d{1,2})(?P=us_sep)(?P<us_year>\d{4})"
    r"|(?P<compact>\d{8}))"
    r"(?:[Tt ](?P<hour>\d{1,2}):(?P<minute>\d{2})(?::(?P<second>\d{2})(?:\.(?P<fraction>\d{1,9}))?)?"
    r"(?P<offset>[Zz]|[+-]\d{2}(?::?\d{2})?)?)?",
    re.ASCII,
)
_ISO_DATE = re.compile(r"(\d{4})-(\d{2})-(\d{2})", re.ASCII)
_WHITESPACE = " \t\n\r\f\v"
# Zone conversion overflows in the first and last representable years.
_FIRST_YEAR, _LAST_YEAR = 2, 9998


def _offset(text: str | None) -> tzinfo | None:
    if text is None:
        return None
    if text in ("Z", "z"):
        return timezone.utc
    digits = text[1:].replace(":", "")
    hours, minutes = int(digits[:2]), int(digits[2:] or 0)
    if hours > 23 or minutes > 59:
        raise ValueError(f"offset out of range: {text}")
    delta = timedelta(hours=hours, minutes=minutes)
    return timezone(-delta if text[0] == "-" else delta)


def _parse_string(value: str) -> datetime:
    text = value.strip(_WHITESPACE)
    if not text:
        raise TypeError("Date value cannot be empty.")
    match = _DATE_TEXT.fullmatch(text)
    if match is None:
        raise TypeError(f"Unsupported date value: {text}")

    parts = match.groupdict()
    compact = parts["compact"]
    if compact:
        year, month, day = compact[:4], compact[4:6], compact[6:]
    elif parts["year"]:
        year, month, day = parts["year"], parts["month"], parts["day"]
    else:
        year, month, day = parts["us_year"], parts["us_month"], parts["us_day"]

    if not _FIRST_YEAR <= int(year) <= _LAST_YEAR:
        raise TypeError(f"Unsupported date value: {text}")

    try:
        parsed = datetime(
            int(year),
            int(month),
            int(day),
            int(parts["hour"] or 0),
            int(parts["minute"] or 0),
            int(parts["second"] or 0),
            int((parts["fraction"] or "")[:6].ljust(6, "0")),
            tzinfo=_offset(parts["offset"]),
        )
        return parsed.astimezone()
    except (ValueError, OverflowError, OSError) as exc:
        raise TypeError(f"Unsupported date value: {text}") from exc


def _source_type(value: Any) -> str:
    if isinstance(value, datetime):
        return "datetime"
    if isinstance(value, date):
        return "date"
    if isinstance(value, str):
        return "string"
    return "epoch-seconds"


def coerce_date(value: Any) -> datetime:
    """Normalize a datetime, date, epoch-seconds number or date string into a local-time aware datetime.

    A value without an offset is local wall-clock time. Raises TypeError for
    anything outside the grammar, an impossible calendar date, a year outside
    0002 to 9998 or another type.
    """
    result = _coerce(value)
    if not _FIRST_YEAR <= result.year <= _LAST_YEAR:
        raise TypeError(f"Unsupported date value: {value}")
    return result


def _coerce(value: Any) -> datetime:
    if isinstance(value, str):
        return _parse_string(value)

    if value is None:
        raise TypeError("Date value cannot be None.")

    if isinstance(value, bool) or not isinstance(value, (date, int, float)):
        raise TypeError(f"Unsupported date type: {type(value).__name__}")

    try:
        if isinstance(value, datetime):
            return value.astimezone()
        if isinstance(value, date):
            return datetime.combine(value, time.min).astimezone()
        return datetime.fromtimestamp(float(value), tz=timezone.utc).astimezone()
    except (ValueError, OverflowError, OSError) as exc:
        raise TypeError(f"Unsupported date value: {value}") from exc


def format_local_date(value: Any) -> str:
    dt = coerce_date(value)
    return f"{dt.year:04d}-{dt.month:02d}-{dt.day:02d}"


def format_local_datetime(value: Any) -> str:
    dt = coerce_date(value)
    return f"{format_local_date(dt)} {dt.hour:02d}:{dt.minute:02d}:{dt.second:02d}"


def normalize_ingestion_date(value: Any) -> dict[str, Any]:
    dt = coerce_date(value)
    return {
        "original": value,
        "source_type": _source_type(value),
        "datetime": dt,
        "local_date": format_local_date(dt),
        "local_datetime": format_local_datetime(dt),
    }


def shift_local_date(value: str, days: int) -> str:
    """Return the YYYY-MM-DD date the given number of calendar days after value.

    Calendar arithmetic only, with no clock and no time zone. Raises TypeError
    for input that is not a YYYY-MM-DD date and an integer, and ValueError when
    the result falls outside years 0001 to 9999.
    """
    match = _ISO_DATE.fullmatch(value) if isinstance(value, str) else None
    if match is None:
        raise TypeError(f"Date must be YYYY-MM-DD text, got {value!r}")
    if isinstance(days, bool) or not isinstance(days, int):
        raise TypeError(f"days must be an integer, got {days!r}")
    try:
        start = date(int(match[1]), int(match[2]), int(match[3]))
    except ValueError as exc:
        raise TypeError(f"Unsupported date value: {value}") from exc
    try:
        shifted = start + timedelta(days=days)
    except OverflowError as exc:
        raise ValueError(f"Shifted date is out of range: {value} {days:+d} days") from exc
    return f"{shifted.year:04d}-{shifted.month:02d}-{shifted.day:02d}"
