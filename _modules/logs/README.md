# Workspace diagnostic logs

Log files the modules project writes from this workspace. Canonical loggers own
the date suffix and rotation.

| Target | Writer |
|---|---|
| `tool.tsmcp.example_YYYYMMDD.log` | tsmcp example server startup, discovery and calls. |
| `tool.tsmcp.probe_YYYYMMDD.log` | tsmcp SDK probe assertions. |

pyidentity and tsidentity write no file here. They declare the `ident.*` targets, and each host
opens them into its own identity log in its own project. See
[pyidentity logs](../py/pyidentity/docs/README.md#logs).

`/tmp/cfg.modules.schema_YYYYMMDD.log` is written by the jsvalidate schema
acceptance tests; production schema validation uses the consumer's initialized
target, never a separate module-owned file.

Family-local test and example inventories live under their own `logs/` folders.

The following files are historical or foreign to this project and are not
current module targets: `dashboard.log` (a Synapse dashboard run from this
working directory), `cmlog_20260926.log` and `cmlog_20261025.log` (fallback
output from callers that called `log()` without `init_log`; the defect is in
those callers), and `tsidentity.tests_20261026.log` (an earlier tsidentity run).
They remain until their owners or logger retention remove them.

No credential values or raw HTTP payloads belong in these files.
