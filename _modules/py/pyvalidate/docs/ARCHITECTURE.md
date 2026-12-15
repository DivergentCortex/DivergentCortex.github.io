# pyvalidate architecture

## Responsibilities

- `checks.py`: presence, membership and explicit string normalization.
- `numbers.py`: finite primitive numeric bounds and deterministic conversions.
- `paths.py`: required local file/directory assertions through pypaths.
- `__init__.py`: explicit public re-exports only.

The family has no config reader, logger initialization, transport, schema engine,
CLI parser, subprocess or credential dependency. Pure checks return validated
values or raise; path checks perform only read-only existence checks. Callers own
operation-level pylogger records. This avoids a validation/logging/paths cycle.

## Behavior boundaries

Required checks do not use arbitrary-object truthiness, so zero and False are
not mistaken for missing inputs. Normalization is separate and opt-in. Numeric
bounds reject booleans and nonfinite values before comparison. Integer conversion
rejects fractional values rather than truncating. Boolean conversion shares the
existing config word sets and rejects arbitrary truthiness.

The path functions call pypaths resolution and existence functions directly.
They inherit that family's normalization and symlink behavior. A successful
existence check is not an atomic open or proof that later access will succeed.
No sandbox, root-containment or command-injection claim is made.

Failures have fixed messages, not rejected values or paths. They use ordinary
Python exception classes, not public HTTP responses. Request owners classify
explicit application failures at the boundary through pyerrors; configuration
programming defects must not silently become client validation errors.

## Consumers and verification

pydb settings use `to_int` plus `in_range` for pool counts and `positive_number`
for strict timeout bounds. Required CLI arguments use `required`, while existing
file/directory inputs use the corresponding path assertion. No framework wiring
belongs here.

Tests exercise each public export, successful and rejected values, nonfinite and
boolean numeric cases, inclusive endpoints, reversed bounds, lossless conversion,
required paths and non-disclosing failures. Test entry points bootstrap once
through add_module_path. Temporary path fixtures use pypaths for joins.

This is source distribution. Consumers import from the project-base whole-tree
link, and their owners reload any process that needs the new family. Unit tests
do not prove that a downstream service has adopted it.
