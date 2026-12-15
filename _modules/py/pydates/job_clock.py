"""UTC clock text for runtime job identifiers, not persisted dates."""

from datetime import datetime, timezone

__all__ = ["utc_backup_timestamp", "utc_job_timestamp"]

_UTC_JOB_FORMAT = "%Y%m%d%H%M%S"
_UTC_BACKUP_FORMAT = "%Y-%m-%dT%H-%M-%S"


def utc_backup_timestamp() -> str:
    """Return current UTC as YYYY-MM-DDTHH-MM-SS-mmm, filename safe.

    Milliseconds are truncated, not rounded. Matches TypeScript
    new Date().toISOString().replace(/[:.]/g, '-').slice(0, 23). This runtime
    clock does not convert ingested or stored dates.
    """
    now = datetime.now(timezone.utc)
    return f"{now.strftime(_UTC_BACKUP_FORMAT)}-{now.microsecond // 1000:03d}"


def utc_job_timestamp() -> str:
    """Return current UTC as YYYYmmddHHMMSS, with second resolution.

    This runtime identity clock does not convert ingested or stored dates.
    Multiple calls within one second may return the same value.
    """
    return datetime.now(timezone.utc).strftime(_UTC_JOB_FORMAT)
