"""PostgreSQL limits are ingested by pyconfig and checked by pyvalidate."""
from __future__ import annotations

from dataclasses import dataclass

from pyconfig import get_env_number
from pylogger import log
from pyvalidate import in_range, positive_number, to_int

from .errors import DatabaseConfigurationError
from .log_target import LOG_TARGET

_MAX_DRIVER_MILLISECONDS = 2_147_483_647


@dataclass(frozen=True)
class PostgresSettings:
    pool_min: int = 0
    pool_max: int = 5
    pool_timeout_seconds: float = 10.0
    statement_timeout_ms: int = 15_000
    max_rows: int = 10_000
    page_limit: int = 500
    pool_max_idle_seconds: float = 60.0


_DEFAULTS = PostgresSettings()
_INTEGER_FIELDS = ("pool_min", "pool_max", "statement_timeout_ms", "max_rows", "page_limit")


def _check_bounds(settings: PostgresSettings) -> None:
    """Raise TypeError or ValueError when a limit is outside what the pool and driver accept."""
    positive_number(settings.pool_timeout_seconds)
    positive_number(settings.pool_max_idle_seconds)
    in_range(settings.pool_max, minimum=1)
    in_range(settings.pool_min, minimum=0, maximum=settings.pool_max)
    in_range(settings.statement_timeout_ms, minimum=1, maximum=_MAX_DRIVER_MILLISECONDS)
    in_range(settings.max_rows, minimum=1)
    in_range(settings.page_limit, minimum=1)


def validate_settings(settings: PostgresSettings) -> PostgresSettings:
    """Return settings a caller supplied once they satisfy the bounds load_settings enforces.

    A PostgresSettings is a plain dataclass that accepts any values, so a supplied one is
    checked here before it reaches a pool. Raises DatabaseConfigurationError without
    logging a value other than the limits themselves.
    """
    try:
        if not isinstance(settings, PostgresSettings):
            raise TypeError("settings must be a PostgresSettings")
        for field_name in _INTEGER_FIELDS:
            if not isinstance(getattr(settings, field_name), int):
                raise TypeError(f"{field_name} must be an integer")
        _check_bounds(settings)
    except (TypeError, ValueError, OverflowError) as error:
        log("PostgreSQL settings argument rejected; check types and bounds "
            f"(error_type={type(error).__name__})", "error", target=LOG_TARGET)
        raise DatabaseConfigurationError() from None
    log(f"PostgreSQL settings argument validated (pool_min={settings.pool_min}, "
        f"pool_max={settings.pool_max}, pool_max_idle_s={settings.pool_max_idle_seconds}, "
        f"statement_timeout_ms={settings.statement_timeout_ms}, max_rows={settings.max_rows})",
        "info", target=LOG_TARGET)
    return settings


def load_settings() -> PostgresSettings:
    """Read settings once at database initialization, without logging values."""
    log("Loading PostgreSQL settings", "debug", target=LOG_TARGET)
    try:
        pool_min = to_int(get_env_number("PYPOSTGRES_POOL_MIN", _DEFAULTS.pool_min))
        pool_max = to_int(get_env_number("PYPOSTGRES_POOL_MAX", _DEFAULTS.pool_max))
        pool_timeout = float(
            positive_number(get_env_number("PYPOSTGRES_POOL_TIMEOUT_S", _DEFAULTS.pool_timeout_seconds))
        )
        max_idle = float(
            positive_number(get_env_number("PYPOSTGRES_POOL_MAX_IDLE_S", _DEFAULTS.pool_max_idle_seconds))
        )
        statement_ms = to_int(
            get_env_number("PYPOSTGRES_STATEMENT_TIMEOUT_MS", _DEFAULTS.statement_timeout_ms)
        )
        max_rows = to_int(get_env_number("PYPOSTGRES_MAX_ROWS", _DEFAULTS.max_rows))
        page_limit = to_int(get_env_number("PYPOSTGRES_PAGE_LIMIT", _DEFAULTS.page_limit))
        settings = PostgresSettings(
            pool_min, pool_max, pool_timeout, statement_ms, max_rows, page_limit, max_idle
        )
        _check_bounds(settings)
    except (TypeError, ValueError, OverflowError) as error:
        log("PostgreSQL settings rejected; check numeric types and bounds in the PYPOSTGRES_* "
            f"environment variables (error_type={type(error).__name__})", "error", target=LOG_TARGET)
        raise DatabaseConfigurationError() from None
    log(f"PostgreSQL settings validated (pool_min={settings.pool_min}, pool_max={settings.pool_max}, "
        f"pool_max_idle_s={settings.pool_max_idle_seconds}, "
        f"statement_timeout_ms={settings.statement_timeout_ms}, max_rows={settings.max_rows})",
        "info", target=LOG_TARGET)
    return settings
