"""SQLite limits are ingested by pyconfig and checked by pyvalidate."""
from __future__ import annotations

from dataclasses import dataclass

from pyconfig import get_env_number
from pylogger import log
from pyvalidate import in_range, positive_number, to_int

from .errors import DatabaseConfigurationError

_MAX_DRIVER_MILLISECONDS = 2_147_483_647


@dataclass(frozen=True)
class SQLiteSettings:
    pool_min: int = 1
    pool_max: int = 5
    pool_timeout_seconds: float = 10.0
    statement_timeout_ms: int = 15_000
    max_rows: int = 10_000
    page_limit: int = 500
    sqlite_busy_ms: int = 5_000


_DEFAULTS = SQLiteSettings()


def load_settings() -> SQLiteSettings:
    """Read settings once at database initialization, without logging values."""
    log("Loading SQLite settings", "debug")
    try:
        pool_min = to_int(get_env_number("PYSQLITE_POOL_MIN", _DEFAULTS.pool_min))
        pool_max = to_int(get_env_number("PYSQLITE_POOL_MAX", _DEFAULTS.pool_max))
        pool_timeout = float(
            positive_number(get_env_number("PYSQLITE_POOL_TIMEOUT_S", _DEFAULTS.pool_timeout_seconds))
        )
        statement_ms = to_int(
            get_env_number("PYSQLITE_STATEMENT_TIMEOUT_MS", _DEFAULTS.statement_timeout_ms)
        )
        max_rows = to_int(get_env_number("PYSQLITE_MAX_ROWS", _DEFAULTS.max_rows))
        page_limit = to_int(get_env_number("PYSQLITE_PAGE_LIMIT", _DEFAULTS.page_limit))
        busy_ms = to_int(get_env_number("PYSQLITE_BUSY_MS", _DEFAULTS.sqlite_busy_ms))
        in_range(pool_max, minimum=1)
        in_range(pool_min, minimum=0, maximum=pool_max)
        in_range(statement_ms, minimum=1, maximum=_MAX_DRIVER_MILLISECONDS)
        in_range(max_rows, minimum=1)
        in_range(page_limit, minimum=1)
        in_range(busy_ms, minimum=0, maximum=_MAX_DRIVER_MILLISECONDS)
        settings = SQLiteSettings(
            pool_min, pool_max, pool_timeout, statement_ms, max_rows, page_limit, busy_ms
        )
    except (TypeError, ValueError, OverflowError):
        log("SQLite settings rejected; check numeric types and bounds", "error")
        raise DatabaseConfigurationError() from None
    log("SQLite settings validated", "debug")
    return settings
