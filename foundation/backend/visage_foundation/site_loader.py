"""Loads endpoint modules from a directory the caller names, by file path.

Foundation never calls this itself and never chooses the directory: the website
decides what is scanned and when, then hands the routers to create_app. An
endpoint module is any *.py in that directory that exports `router` (a FastAPI
APIRouter). Files whose names start with an underscore are skipped, and a file
without a `router` is skipped and named in the summary log.
"""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

from fastapi import APIRouter
from pylogger import log

MODULE_PREFIX = "site_api_"
ROUTE_FILE_PATTERN = "*.py"
PRIVATE_FILE_PREFIX = "_"


def load_site_routers(directory: str) -> list[APIRouter]:
    """Import every route module in directory and return the routers they export."""
    routers: list[APIRouter] = []
    skipped: list[str] = []
    log(f"Loading site route modules from {directory}", "info")

    try:
        route_files = sorted(Path(directory).glob(ROUTE_FILE_PATTERN))
    except Exception as error:
        log(
            f"Site endpoint discovery failed (directory={directory}, pattern={ROUTE_FILE_PATTERN}, "
            f"error_type={type(error).__name__})",
            "error",
        )
        raise
    log(f"Site endpoint discovery completed (directory={directory}, files={len(route_files)})", "info")

    for route_file in route_files:
        if route_file.name.startswith(PRIVATE_FILE_PREFIX):
            continue
        router = _import_router(route_file)
        if router is None:
            skipped.append(route_file.name)
        else:
            routers.append(router)

    log(f"Site route modules loaded: {len(routers)} routers, skipped without a router: {skipped}", "info")
    return routers


def _import_router(route_file: Path) -> APIRouter | None:
    """Execute one route file as its own module and return its `router`, or None."""
    module_name = f"{MODULE_PREFIX}{route_file.stem}"
    log(f"Importing site endpoint (file={route_file}, module={module_name})", "verbose")
    try:
        spec = importlib.util.spec_from_file_location(module_name, route_file)
        if spec is None or spec.loader is None:
            raise ImportError(f"Cannot build an import spec for {route_file}")

        module = importlib.util.module_from_spec(spec)
        # Registered so pydantic and dataclasses in the module can resolve their own names.
        sys.modules[module_name] = module
        spec.loader.exec_module(module)

        router = getattr(module, "router", None)
    except Exception as error:
        log(
            f"Site endpoint import failed (file={route_file}, module={module_name}, "
            f"error_type={type(error).__name__})",
            "error",
        )
        raise
    if isinstance(router, APIRouter):
        log(f"Site endpoint router loaded: {route_file} (module={module_name})", "verbose")
        return router
    log(f"Site endpoint skipped (file={route_file}, module={module_name}, reason=no_router)", "warning")
    return None
