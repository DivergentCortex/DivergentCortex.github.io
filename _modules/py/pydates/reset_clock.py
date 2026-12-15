"""Runtime epoch clock and local reset-time arithmetic, not persisted dates."""

import time
from datetime import datetime, timedelta

__all__ = ["elapsed_ms", "next_local_clock_epoch_ms", "now_epoch_ms"]


def _clock_ms() -> int:
    return time.time_ns() // 1_000_000


def _to_24_hour(hour: int, minute: int, meridiem: str | None) -> int:
    for name, value in (("hour", hour), ("minute", minute)):
        if isinstance(value, bool) or not isinstance(value, int):
            raise TypeError(f"{name} must be an integer, got {value!r}")
    if not 0 <= minute <= 59:
        raise ValueError(f"minute must be 0-59, got {minute}")
    if meridiem is None:
        if not 0 <= hour <= 23:
            raise ValueError(f"hour must be 0-23 without a meridiem, got {hour}")
        return hour
    if not isinstance(meridiem, str):
        raise TypeError(f"meridiem must be a string or None, got {meridiem!r}")
    if meridiem.lower() not in ("am", "pm"):
        raise ValueError(f"meridiem must be 'am', 'pm' or None, got {meridiem!r}")
    if not 1 <= hour <= 12:
        raise ValueError(f"hour must be 1-12 with a meridiem, got {hour}")
    is_pm = meridiem.lower() == "pm"
    if is_pm and hour < 12:
        return hour + 12
    if not is_pm and hour == 12:
        return 0
    return hour


def now_epoch_ms() -> int:
    """Return the current time as integer epoch milliseconds.

    This runtime clock does not convert ingested or stored dates.
    """
    return _clock_ms()


def elapsed_ms(start_epoch_ms: int, now_epoch_ms: int | None = None) -> int:
    """Return now minus start in integer milliseconds; negative if start is later.

    now_epoch_ms defaults to the current clock and exists so callers and tests
    can supply a fixed instant.
    """
    now = _clock_ms() if now_epoch_ms is None else now_epoch_ms
    return int(now) - int(start_epoch_ms)


def next_local_clock_epoch_ms(
    hour: int,
    minute: int,
    meridiem: str | None = None,
    now_epoch_ms: int | None = None,
) -> int:
    """Return epoch ms of the next local wall-clock hour:minute strictly after now.

    A target at or before now rolls forward one calendar day, computed on the
    local wall clock (naive local arithmetic), not by adding 24 hours.
    meridiem is 'am' or 'pm' (case-insensitive) with hour 1-12 (12am is 0,
    12pm is 12), or None with hour 0-23. now_epoch_ms defaults to the current
    clock. Raises TypeError for a non-integer hour or minute or a non-string
    meridiem, and ValueError for an out-of-range hour or minute or an unknown
    meridiem.
    """
    hour24 = _to_24_hour(hour, minute, meridiem)
    now = _clock_ms() if now_epoch_ms is None else int(now_epoch_ms)
    local_now = datetime.fromtimestamp(now / 1000)  # noqa: DTZ006 - local wall clock is the contract
    # fold=0: an ambiguous wall time is its earlier instant
    target = local_now.replace(
        hour=hour24, minute=minute, second=0, microsecond=0, fold=0
    )
    target_ms = round(target.timestamp() * 1000)
    if target_ms <= now:
        target = target + timedelta(days=1)
        target_ms = round(target.timestamp() * 1000)
    return target_ms
