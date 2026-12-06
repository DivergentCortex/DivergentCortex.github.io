"""Website-owned API factory, launched by run.py in uvicorn factory mode.

The website resolves its configuration and chooses endpoint discovery;
Foundation receives settings and the discovery callable.
"""

from pypaths import add_module_path

add_module_path()

from area_routers import discover_routers
from fastapi import FastAPI
from pylogger import init_log, log
from pypostgres import init_db
from pyprocess import set_process_name
from site_settings import load_settings
from visage_foundation import AppSettings, create_app


def build_app() -> FastAPI:
    """Initialize this API process and assemble its application on Foundation."""
    settings = load_settings()
    init_log(settings.log_file, target_name="pyprocess")
    process_name = set_process_name(settings.service_name)
    app = create_app(
        AppSettings(
            service_name=settings.service_name,
            log_file=settings.log_file,
            version_path=settings.version_path,
            cors_origins=settings.cors_origins,
        ),
        lambda: discover_routers(settings),
    )
    app.state.areas = {area.id: area for area in settings.areas}
    for area in settings.areas:
        if area.reader_secret is not None:
            init_db(area.reader_secret, name=area.id)
            log(f"Area database reader opened (area={area.id}, stored_name={area.reader_secret})", "info")
    log(f"API process named (comm={process_name.comm}, title={process_name.title})", "info")
    return app
