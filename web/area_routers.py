"""Compose explicitly configured areas into the website-owned router list."""

from fastapi import APIRouter
from pylogger import log
from pyvalidate import require_directory
from site_settings import WebSettings
from visage_foundation import load_site_routers


def discover_routers(settings: WebSettings) -> list[APIRouter]:
    """Validate registration before importing or mounting any area endpoints."""
    area_ids = [area.id for area in settings.areas]
    log(f"Website router assembly requested (areas={area_ids})", "info")
    ids: set[str] = set()
    namespaces: set[str] = set()
    for area in settings.areas:
        if area.id in ids or area.route_namespace in namespaces:
            log(f"Area registration rejected: id={area.id}, namespace={area.route_namespace}, reason=duplicate", "error")
            raise ValueError("Duplicate area id or route namespace.")
        if area.route_namespace != f"/{area.id}":
            log(f"Area registration rejected: id={area.id}, namespace={area.route_namespace}, reason=namespace_mismatch", "error")
            raise ValueError("Area route namespace must match /<area_id>.")
        ids.add(area.id)
        namespaces.add(area.route_namespace)
    served = [area for area in settings.areas if area.endpoints_dir is not None]
    static = [area.id for area in settings.areas if area.endpoints_dir is None]
    for area in served:
        require_directory(area.endpoints_dir)
    routers = load_site_routers(settings.endpoints_dir)
    for area in served:
        router = APIRouter(prefix=f"/api{area.route_namespace}", tags=[area.id])
        for contribution in load_site_routers(area.endpoints_dir):
            router.include_router(contribution)
        routers.append(router)
    log(
        f"Website router assembly completed (mounted={[area.id for area in served]}, static={static}, routers={len(routers)})",
        "success",
    )
    return routers
