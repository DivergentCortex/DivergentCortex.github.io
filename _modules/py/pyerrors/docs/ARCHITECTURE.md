# pyerrors architecture

## Ownership boundary

This family owns public error definitions, classification and safe report values.
It does not own HTTP handlers, MCP transport, database access, logging storage,
retries, exception propagation policy or application shutdown.

## Dependency direction

`codes.py` defines the closed registry. `exceptions.py` depends on codes.
`classification.py` depends on those two modules and standard-library `sys`.
`report.py` depends on classification and codes. `__init__.py` re-exports only.
No pyerrors import loads pylogger, sqlite3, pysecrets or a web framework.

Existing domain exceptions retain their identities and inheritance. Recognition
of pyprocess, pysecrets and SQLite failures looks up already-loaded modules and
checks actual class identity. A coincidentally named class does not match.
More specific process timeout and output-limit types precede ProcessError.

## Public boundary

`public_error` obtains the canonical definition directly from classification.
It creates a new envelope with registry code and message only. It never invokes
exception formatting, uses exception args as a public message, or serializes an
exception/report object wholesale. Mutated CortexError codes outside ErrorCode
fail closed to internal_error. Advisory statuses belong to ErrorDefinition, not
the client envelope. No database-derived field is renamed by these serializers.

## Diagnostic boundary

`to_report` walks the outer traceback and snapshots filename, function and line.
It reads no frame locals or source lines and renders no exception values, notes
or cause chain. The result does not retain live frame objects. Trace metadata
is internal diagnostic data and must not be sent as a client response.

`pylogger.error_recording.log_error` imports pyerrors when called, builds a JSON
diagnostic payload and writes it through pylogger's private caller-attributing helper. It inherits
named-target isolation, severity, file rotation and caller attribution from the
existing logger. Context keys remain visible; all values are omitted without
calling str/repr. JSON angle brackets are escaped to avoid CMTrace marker
injection through diagnostic metadata. Keys, filenames and symbol names are
trusted non-secret metadata, not arbitrary user content.

Existing logger and stdlib bridge behavior is unchanged. The bridge can format
raw exception values and is not the sanitization path. Missing logger targets
still raise; classification itself is independent of that operational failure.

## Verification and activation

Tests cover public-code matrices, secret canaries, hostile formatting, registry
immutability, malformed exception attributes, control-flow rejection, real file
recording and process-domain precedence. The import-contract suite runs its
probe in a bounded fresh child through pyprocess, making it independent of pytest
collection order. Vault classification constructs real error types without any
credential operation. The SQLite-only test remains held on an Axon policy decision, not bypassed.

Source verification does not activate consuming servers. Consumers adopt the
bare-name imports through their whole-repository link and own required reloads.
No live consumer or service was restarted by this implementation.
