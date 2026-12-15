"""Application SQL, bound values and PostgreSQL page-metadata construction."""
from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass

from pyvalidate import in_range, required, to_int

from .errors import InvalidStatement

_LIMIT_KEY = "_pypostgres_limit"
_MIN_ROW_LIMIT = 1
Params = tuple[object, ...] | dict[str, object]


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


def page_metadata(source: Statement, limit: int) -> Statement:
    try:
        bound_limit = to_int(limit)
        in_range(bound_limit, minimum=_MIN_ROW_LIMIT)
    except (TypeError, ValueError):
        raise InvalidStatement() from None
    if isinstance(source.params, dict):
        marker = f"%({_LIMIT_KEY})s"
        params: Params = {**source.params, _LIMIT_KEY: bound_limit}
    else:
        marker = "%s"
        params = (*source.params, bound_limit)
    sql = (
        f"WITH pypostgres_source AS ({source.sql}), "
        f"pypostgres_page AS (SELECT * FROM pypostgres_source LIMIT {marker}) "
        "SELECT (SELECT count(*) FROM pypostgres_source) AS available, "
        "(SELECT count(*) FROM pypostgres_page) AS returned, "
        "(SELECT count(*) FROM pypostgres_page) = "
        "(SELECT count(*) FROM pypostgres_source) AS complete"
    )
    return Statement(sql, params)
