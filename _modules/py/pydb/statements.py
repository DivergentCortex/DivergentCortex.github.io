"""Application SQL, bound values and SQL-side page metadata."""
from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from enum import Enum

from pyvalidate import in_range, required, to_int

from .errors import InvalidStatement

_LIMIT_KEY = "_pydb_limit"
_MIN_ROW_LIMIT = 1
Params = tuple[object, ...] | dict[str, object]


class Dialect(str, Enum):
    POSTGRES = "postgres"
    SQLITE = "sqlite"


@dataclass(frozen=True)
class Statement:
    sql: str
    params: Params


def source_statement(sql: str, params: Sequence[object] | Mapping[str, object]) -> Statement:
    try:
        required(sql)
        if not isinstance(sql, str) or isinstance(params, (str, bytes, bytearray)):
            raise InvalidStatement()
        if isinstance(params, Mapping):
            if _LIMIT_KEY in params:
                raise InvalidStatement()
            return Statement(sql, dict(params))
        if isinstance(params, Sequence):
            return Statement(sql, tuple(params))
    except (TypeError, ValueError):
        raise InvalidStatement() from None
    raise InvalidStatement()


def page_metadata(source: Statement, limit: int, dialect: Dialect) -> Statement:
    try:
        bound_limit = to_int(limit)
        in_range(bound_limit, minimum=_MIN_ROW_LIMIT)
        dialect = Dialect(dialect)
    except (TypeError, ValueError):
        raise InvalidStatement() from None
    if isinstance(source.params, dict):
        marker = f"%({_LIMIT_KEY})s" if dialect is Dialect.POSTGRES else f":{_LIMIT_KEY}"
        params: Params = {**source.params, _LIMIT_KEY: bound_limit}
    else:
        marker = "%s" if dialect is Dialect.POSTGRES else "?"
        params = (*source.params, bound_limit)
    sql = (
        f"WITH pydb_source AS ({source.sql}), "
        f"pydb_page AS (SELECT * FROM pydb_source LIMIT {marker}) "
        "SELECT (SELECT count(*) FROM pydb_source) AS available, "
        "(SELECT count(*) FROM pydb_page) AS returned, "
        "(SELECT count(*) FROM pydb_page) = "
        "(SELECT count(*) FROM pydb_source) AS complete"
    )
    return Statement(sql, params)
