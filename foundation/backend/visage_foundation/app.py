"""Assembles the FastAPI application: log, version, CORS and the routers the website supplies.

Foundation owns this engine and nothing website-specific. The website passes
resolved settings and the routers it discovered; Foundation names, scans and
imports no website directory. The backend has no database connector: database
access comes from the canonical pypostgres module, which is cleared for
service adoption.
"""

from __future__ import annotations

from collections.abc import Callable, Sequence

from fastapi import APIRouter, FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from pylogger import init_log, log
from pyversion import get_version_string
from starlette.exceptions import HTTPException

from visage_foundation.app_settings import VERSION_UNAVAILABLE, AppSettings
from visage_foundation.errors import CLIENT_ERROR_RESPONSES, http_error, internal_error, validation_error


def create_app(settings: AppSettings, discover_routers: Callable[[], Sequence[APIRouter]]) -> FastAPI:
    """Build the application for the website that supplied settings and its router discovery.

    discover_routers is the website's own discovery. Foundation calls it once, after the
    log is initialized, so discovery is logged, and mounts whatever it returns.
    """
    init_log(settings.log_file)
    log(f"Starting {settings.service_name} (version_path={settings.version_path})", "info")

    operation = "version_lookup"
    try:
        version = get_version_string(path=settings.version_path, default=VERSION_UNAVAILABLE)
        operation = "application_initialization"
        app = FastAPI(
            title=settings.service_name,
            version=version,
            responses=CLIENT_ERROR_RESPONSES,
            exception_handlers={
                HTTPException: http_error,
                RequestValidationError: validation_error,
                Exception: internal_error,
            },
        )
        app.state.service_name = settings.service_name
        app.state.version = None if version == VERSION_UNAVAILABLE else version

        operation = "middleware_installation"
        app.add_middleware(
            CORSMiddleware,
            allow_origins=list(settings.cors_origins),
            allow_methods=["GET"],
            allow_headers=["*"],
        )
    except Exception as error:
        log(
            f"Application assembly failed (service={settings.service_name}, "
            f"operation={operation}, error_type={type(error).__name__})",
            "error",
        )
        raise

    routers = discover_routers()
    log(f"Mounting routers (routers={len(routers)})", "info")
    for router in routers:
        try:
            app.include_router(router)
        except Exception as error:
            log(
                f"Router mounting failed (service={settings.service_name}, "
                f"prefix={router.prefix}, error_type={type(error).__name__})",
                "error",
            )
            raise

    log(
        f"{settings.service_name} ready: version={version}, routers={len(routers)}, "
        f"cors={list(settings.cors_origins)}",
        "info",
    )
    return app
