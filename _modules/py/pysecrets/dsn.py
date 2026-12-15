"""dsn.py - PostgreSQL DSN assembly for generated credentials.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

Pure string formatting; opens no connection and touches no backend. Not part
of the package export surface: the DSN carries a password, and the public
generators store it without returning it.
"""

from __future__ import annotations

from urllib.parse import quote

__all__ = ["build_postgres_dsn"]


def build_postgres_dsn(
    user: str, password: str, host: str, port: int, database: str
) -> str:
    """Return postgresql://user:password@host:port/database, each of user,
    password and database percent-encoded with no safe characters so a
    reserved character in any of them cannot change the URL's structure."""
    return (
        f"postgresql://{quote(user, safe='')}:{quote(password, safe='')}"
        f"@{host}:{port}/{quote(database, safe='')}"
    )
