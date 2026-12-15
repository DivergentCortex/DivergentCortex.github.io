"""Dictionary rows preserve SQL column names or fail before losing data."""
from __future__ import annotations

from .backend import Cursor
from .errors import DatabaseError, DuplicateColumnError


def read_rows(cursor: Cursor, size: int) -> list[dict[str, object]]:
    """Read bounded tuple rows; reject duplicate names before dictionary creation."""
    if cursor.description is None:
        raise DatabaseError()
    names = [column[0] for column in cursor.description]
    if not all(isinstance(name, str) for name in names):
        raise DatabaseError()
    if len(set(names)) != len(names):
        raise DuplicateColumnError()
    try:
        return [dict(zip(names, row, strict=True)) for row in cursor.fetchmany(size)]
    except (TypeError, ValueError):
        raise DatabaseError() from None
