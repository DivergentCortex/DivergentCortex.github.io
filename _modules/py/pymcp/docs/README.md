# pymcp

SDK-independent MCP operation registry, family discovery, translation, results and migration assertions. Python 3.10 or newer. The core uses only the standard library and canonical Fleet Commons modules.

## Consumption

Create one `_modules` symlink in the consumer's base directory pointing directly to the whole `~/projects/modules` repository. Put `_modules/py` on the launcher's `PYTHONPATH`; do not link individual families. Load pylogger through pypaths and initialize its file target before any call that can report an error or a surface warning. Canonical pylogger also consumes pydates.

```python
from pypaths import add_module_path
add_module_path()

from pylogger import init_log
from pymcp import Result, family_tools, legacy_tools, run, translate

init_log("logs/server.log")
```

Populate one Registry with the server's original handlers, schemas and metadata. Supply the same visibility predicate and describe_family to listing and translation. Hand each ToolDef to the server's SDK. Translate calls before the existing enabled checks, authorization, gates, backups, ledger and handler logging. Call never invokes a handler; Result is already a response.

Legacy names and unknown names pass through unchanged, including their original arguments. Family calls reject unknown, wrong-family, invisible and undeclared arguments before the server pipeline. Omitted nested args becomes an empty dict; explicit null is rejected. describe is synthetic and only available on the configured visible family.

run is optional. It checks declared and required argument names and invokes by keyword, preserving callable defaults. It awaits async results and preserves Result instances. It does not interpret JSON Schema types, coerce values or replace the server's authorization and validation. Full legacy schemas remain the server's supplied input_schema.

See [API](TOOLS.md), [architecture](ARCHITECTURE.md), [index](INDEX.md) and [history](CHANGELOG.md).

## Verification and example

From the repository root:

```bash
cd py
pytest -q pymcp/tests
```

The core suite is standard-library unittest-compatible. The protocol test and example require the dependencies in examples/requirements.txt. Tested against MCP SDK 1.27.1; no SDK is imported by the core.

Start examples/minimal_server.py with the Python interpreter from any directory. It imports the real SDK low-level Server, not FastMCP. PYMCP_SURFACE selects legacy (default) or families. Invalid values log one warning per resolution and select legacy. The example client test starts a fresh process for each surface, lists both surfaces, and calls both legacy and family read/write forms plus describe and errors. The SDK warns when a compatibility call uses a name not advertised on the selected surface; the call still reaches translation and the existing handler.

The example is an isolated stdio demonstration, not a registered fleet service. No plugin or global client registrations are changed. There is no Gemini registration handoff or Grok discovery assumption for this library.

The example writes logs/pymcp.example_YYYYMMDD.log under examples, using the canonical logger's 500 KB rotation. The [log inventory](../examples/logs/README.md) names its files and rotation segments. Caller code owns log initialization and any reload of downstream processes. Source and fresh example-process proof do not establish uptake by Connexon or Axon.
