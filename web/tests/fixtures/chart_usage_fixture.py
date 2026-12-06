"""Configured read-only chart contract. V7 does not yet serve these routes."""

from typing import Annotated
from urllib.parse import urlencode

from fastapi import APIRouter, Query, Request
from fastapi.responses import JSONResponse

router = APIRouter(prefix="/usage")
DateText = Annotated[str, Query(pattern=r"^\d{4}-\d{2}-\d{2}$")]
ModelText = Annotated[str, Query(min_length=1, max_length=512)]


def read_v7(request: Request, path: str) -> JSONResponse:
    """Transport through the site's shipped Palimpsest route, imported after app assembly names it."""
    from site_api_summary import read_v7 as read_site_route

    return read_site_route(request, path)


@router.get("/daily-providers")
def read_daily_providers(
    request: Request,
    from_: Annotated[str | None, Query(alias="from", pattern=r"^\d{4}-\d{2}-\d{2}$")] = None,
    to: Annotated[str | None, Query(pattern=r"^\d{4}-\d{2}-\d{2}$")] = None,
) -> JSONResponse:
    parameters = {}
    if from_ is not None:
        parameters["from"] = from_
    if to is not None:
        parameters["to"] = to
    query = urlencode(parameters)
    return read_v7(request, "/api/usage/daily-providers" + ("?" + query if query else ""))


@router.get("/day-provider-models")
def read_day_provider_models(
    request: Request, local_date: DateText,
    provider: Annotated[str, Query(min_length=1, max_length=128)],
    limit: Annotated[int, Query(ge=1, le=1000)] = 12,
) -> JSONResponse:
    return read_v7(request, "/api/usage/day-provider-models?" + urlencode({
        "local_date": local_date, "provider": provider, "limit": limit,
    }))


@router.get("/model-daily")
def read_model_daily(
    request: Request, exact_model: ModelText,
    from_: Annotated[str | None, Query(alias="from", pattern=r"^\d{4}-\d{2}-\d{2}$")] = None,
    to: Annotated[str | None, Query(pattern=r"^\d{4}-\d{2}-\d{2}$")] = None,
) -> JSONResponse:
    parameters = {"exact_model": exact_model}
    if from_ is not None:
        parameters["from"] = from_
    if to is not None:
        parameters["to"] = to
    return read_v7(request, "/api/usage/model-daily?" + urlencode(parameters))


@router.get("/model-hourly")
def read_model_hourly(
    request: Request, exact_model: ModelText, local_date: DateText,
) -> JSONResponse:
    return read_v7(request, "/api/usage/model-hourly?" + urlencode({
        "exact_model": exact_model, "local_date": local_date,
    }))
