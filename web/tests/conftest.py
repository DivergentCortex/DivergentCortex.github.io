"""Fixtures for the website tests."""

from __future__ import annotations

from collections.abc import Iterator
from dataclasses import replace
from pathlib import Path

import pytest

from area_routers import discover_routers
from fixtures.live_site_fixture import LiveSite, ready, start_site
from pylogger import close_log, init_log
from site_settings import WebSettings, load_settings
from visage_foundation import AppSettings, create_app

READY_SECONDS = 10


@pytest.fixture(autouse=True)
def initialized_log(tmp_path: Path) -> Iterator[None]:
    init_log(str(tmp_path / "logs" / "srv.test.log"))
    yield
    close_log()


@pytest.fixture
def real_settings() -> WebSettings:
    return load_settings()


@pytest.fixture
def app_settings(real_settings: WebSettings, tmp_path: Path) -> AppSettings:
    return AppSettings(
        service_name=real_settings.service_name,
        log_file=str(tmp_path / "logs" / "srv.api.log"),
        version_path=real_settings.version_path,
        cors_origins=real_settings.cors_origins,
    )


@pytest.fixture
def area_settings(real_settings: WebSettings) -> WebSettings:
    """The configured Palimpsest area, pointed at an unreachable backend so no live service is touched."""
    palimpsest = replace(
        next(area for area in real_settings.areas if area.id == "palimpsest"),
        backend_url="http://127.0.0.1:1",
    )
    return replace(real_settings, areas=(palimpsest,))


def area_app(settings: WebSettings, app_settings: AppSettings):
    app = create_app(app_settings, lambda: discover_routers(settings))
    app.state.areas = {area.id: area for area in settings.areas}
    return app


@pytest.fixture(scope="module")
def live_sites(tmp_path_factory: pytest.TempPathFactory) -> Iterator[dict[str, LiveSite]]:
    """Two independent copied sites on one Foundation, started in parallel and reaped at teardown."""
    from pyprocess import ProcessTimeout, wait_for

    real = load_settings()
    base = tmp_path_factory.mktemp("sites")
    outside = tmp_path_factory.mktemp("outside")
    sites = {
        "default_foundation": start_site(real, base / "site_a", outside, relocate_foundation=False),
        "relocated_foundation": start_site(real, base / "site_b", outside, relocate_foundation=True),
    }
    try:
        for site in sites.values():
            wait_for(lambda site=site: ready(f"{site.settings.api_url}/health"), timeout_seconds=READY_SECONDS)
        yield sites
    finally:
        for site in sites.values():
            outcome = site.future.exception()
            assert outcome is None or isinstance(outcome, ProcessTimeout), outcome
