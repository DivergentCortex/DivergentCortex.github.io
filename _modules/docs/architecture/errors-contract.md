# Error Module Technical Contract

Fleet policy is owned by `cortex-toolbox:module-standards`,
`cortex-toolbox:api-standards`, `cortex-toolbox:secrets-standards` and
`cortex-toolbox:logging-standards`. This contract specifies pyerrors and safe
pylogger recording behavior; it does not activate or migrate a consumer.

pyerrors owns definitions, classification, stable codes, public sanitization and
structured error reports. pylogger owns recording, stack metadata and diagnostic
storage. Classification must work without logging configuration and must not
import logging, credential backends, web frameworks or database drivers.

Public errors contain only a closed registry code and fixed public message:
`{"error":{"code":"<stable_code>","message":"<fixed message>"}}`.
Exception text, args, notes, cause chains, locals, SQL, headers and context never
enter that envelope. Advisory HTTP status belongs to the canonical definition;
framework owners construct responses and register handlers.

Explicit application failures use CortexError or its named subclasses. Existing
domain exceptions retain identity and inheritance. Classification may recognize
already-loaded domain types by actual class identity, never by class-name text.
Unknown programming failures default to internal_error, not invalid_parameter.
Control-flow BaseExceptions are not ordinary application errors.

Safe logger recording uses pylogger.log_error. It records canonical code,
exception type, outer traceback frame metadata and context key names, with every
context value omitted. It renders no source line, local, exception value, note or
cause value. Keys and symbol/file names must be non-secret metadata. Trusted-text
logging redacts only credential-shaped text (see logger-contract.md); it is not a
general secret scrubber.

Consumers bootstrap once with add_module_path at entry and import these families
directly through the project-base whole-repository link. They invent no local
error taxonomy, sanitizer or logger wrapper. No global hooks, implicit retries or
fallback success values are installed by this family.

A language twin must preserve this contract through its own task and tests.
Changing an existing transport contract or migrating a service requires its
owner and activation proof; module source tests do not prove running adoption.

Python implementation: [pyerrors](../../py/pyerrors/docs/README.md).
