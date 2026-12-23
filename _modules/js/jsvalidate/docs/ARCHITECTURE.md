# Validation architecture

The CommonJS index exports checks.js and schema.js. The integer assertion uses
Number.isSafeInteger and a positive bound; it does not convert data.
The schema projector owns shallow declared type/enum checks and fresh projection;
its pure helpers inspect record shape and primitive types. Domain declarations,
permissive additions and refusal wording remain in each application. See SCHEMA.md.
Both public functions call canonical jslogger directly for value-free outcomes.
Configuration acquisition and numeric conversion remain in jsconfig.

The Python reference separates numeric checks from coercion in
pyvalidate/numbers.py. This family has the JS-native safe-integer assertion
needed by local-commit, not an undocumented promise of full Python API parity.

Each acceptance or refusal calls the sibling jslogger directly. The consumer
initializes its logger; the assertion selects no new target. Rejected values
are omitted from logs and errors. Integer failures propagate as TypeError;
schema failures are tagged results. Infrastructure failures still propagate.
The integer assertion's optional name is only a human-facing error label.

Tests load the public CommonJS entry, cover the native safe-integer domain
and compose jsconfig coercion with validation. No build step or external
package installation is needed. Consumer bundling and extension activation
remain consumer-owned rather than implied by module tests.

See [API and verification](README.md), [file index](INDEX.md) and
[change history](CHANGELOG.md).
