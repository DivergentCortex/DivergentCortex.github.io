# Backend index

Built under #2833 R5: Foundation owns the shared FastAPI engine, CORS, error transport and generic routing machinery. The website owns its entry point, configuration, endpoint discovery choices and every HTTP endpoint, including `GET /health`.

Foundation builds without any website directory. It receives resolved settings and a discovery callable; it never locates or depends on `web/`. See [Architecture](../../../docs/ARCHITECTURE.md#foundation-web-baseline-and-module-imports).


The [governing standard](../../../docs/ARCHITECTURE.md#independent-backends-monitoring-and-commands) makes this engine reusable Foundation infrastructure. In the [unified application-area target](../../../docs/ARCHITECTURE.md#application-areas), the global website explicitly assembles project router contributions into one FastAPI runtime and supplies them to Foundation. The current direct-file loader is not nested area discovery. Project data stores, processing and command execution remain independently owned; approved integrations do not require PostgreSQL migration. This is a target contract, not a claim of implemented multi-application assembly.

## Layout and ownership

```text
pyproject.toml           Python package version, dependencies and pytest configuration
visage_foundation/
  __init__.py            Public exports: AppSettings, create_app, load_site_routers
  app_settings.py        Resolved service_name, log_file, version_path, cors_origins
  app.py                 Shared application assembly from supplied settings/discovery
  errors.py              Decision 364 error handlers and diagnostic records
  site_loader.py         Generic loader for a caller-supplied endpoint directory
tests/
  test_foundation.py     No-website assembly, loading and error regressions
  run_backend_tests.sh   Explicit backend/module-path suite launcher
```

Visage Foundation owns reusable API infrastructure. This index describes the downstream copy. Website SQL and endpoints belong in the website; general-purpose utilities belong in Cortex Modules. No database connector is built: canonical `pypostgres` is cleared for service adoption (#2705) and this backend has not adopted it. SQL calculates, API keys transport view columns unchanged, and the frontend renders.

## Public assembly contract

`create_app(settings: AppSettings, discover_routers)` initializes canonical pylogger at the supplied log target, reads the supplied version path with canonical pyversion, installs CORS and error handlers, invokes discovery once and includes the returned routers. It stores the service name and version on application state.

The website supplies all four AppSettings fields. The baseline's sole Python reader is `web/site_settings.py`, using pyconfig and pypaths against `web/config/site.json`. Foundation has no environment variable selecting a website, no application entry point and no endpoint of its own.

The optional generic `load_site_routers(directory)` helper:

- Scans direct `*.py` files in filename order, excluding underscore-prefixed files.
- Executes files by path as `site_api_<stem>` and returns valid exported `APIRouter` objects named `router`.
- Logs skipped files without a router, keeps per-endpoint intent/success at Verbose, and propagates import failures.
- Does not choose the directory. The website's supplied callable makes that choice.

Endpoint updates need an API restart. The baseline factory is `web/main.py:build_app`, called by uvicorn in factory mode. Its module import is inert with respect to application and log initialization.

## Errors, version and runtime files

The error handlers preserve HTTP status (failed request validation answers 400) and return `{"service_version": ..., "error": {"code": ..., "message": ...}}`, where `service_version` is the release the application loaded, or null. Codes are `InvalidArgument` (every 400, including failed validation), `internal_error` (500), otherwise the HTTP status name in lower case (`not_found`, `forbidden`, `service_unavailable`), and `http_error` for a status with no registered name. The application declares the `4XX` response range, so `/openapi.json` advertises no 422. Each handler emits one Error diagnostic through pylogger; response bodies omit tracebacks, headers and environment values.

The website health endpoint returns `status`, `service` and `version`; see [API index](../../web/api/index.md). The baseline passes `<site_root>/docs/CHANGELOG.md` as version_path. It ships no changelog, so an unregistered copy reports `unavailable`. This site version is separate from this package's manifest version.

Site settings resolve root `logs/`, with `srv.api.log` for API/process diagnostics and `srv.launcher.log` for launcher/process diagnostics. Canonical pylogger currently dates the active files and creates lock sidecars; the generated root `logs/README.md` inventories these behaviors. No backend runtime file belongs under shared Foundation.

## Dependencies and setup

Runtime: Python 3.11+, FastAPI, uvicorn and setproctitle from pyproject.toml; canonical pypaths, pyconfig, pylogger, pyversion and pyprocess through the site's one `_modules` link. Tests also use pytest and httpx2.

```bash
cd /home/savage-henry/projects/visage/sites/foundation/backend
uv venv .venv
uv pip install --python .venv/bin/python -r pyproject.toml --extra test
```

Start the baseline API from any working directory:

```bash
PYTHONPATH=/home/savage-henry/projects/visage/sites/_modules/py python3 /home/savage-henry/projects/visage/sites/web/run.py
```

The launcher interpreter must also provide canonical pyprocess's process-naming dependencies, including setproctitle. It uses the Foundation venv's uvicorn for the API child. Host, port, CORS and service identity come from site.json; default API is 127.0.0.1:8710. Process names are api.service_name and api.service_name with the suffix `-launcher`.

## Validate

```bash
bash /home/savage-henry/projects/visage/sites/foundation/backend/tests/run_backend_tests.sh /home/savage-henry/projects/visage/sites/foundation/backend /home/savage-henry/projects/visage/sites/_modules/py -p no:cacheprovider -s
bash /home/savage-henry/projects/visage/sites/web/tests/run_site_tests.sh /home/savage-henry/projects/visage/sites/web /home/savage-henry/projects/visage/sites/foundation /home/savage-henry/projects/visage/sites/_modules/py -s
```

The Foundation suite needs no website. The website suite starts two generated sites on OS-assigned free ports, one with a relocated Foundation setting, and checks HTTP health, endpoint ownership, OpenAPI, errors, versions, log inventories and both process names. It exercises the documented python3 launcher. Scaffolding tests are in [Foundation index](../index.md).

A runtime receipt records fresh HTTP responses, endpoint ownership, comm/cmdline and logs. Never stop or reuse another seat's listener. Generated-site proof does not establish uptake by an existing daemon or every consuming site.
