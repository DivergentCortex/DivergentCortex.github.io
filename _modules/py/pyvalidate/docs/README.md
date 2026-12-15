# pyvalidate

Canonical required inputs, primitive coercions, numeric bounds and required paths.
No optional runtime dependency or logger setup.

## Loading

The consumer has one project-base `_modules` link to the whole modules tree.
Its launcher supplies `_modules/py` on `PYTHONPATH`. Bootstrap once at entry:

```python
from pypaths import add_module_path
add_module_path()

from pyvalidate import in_range, positive_number, required, to_int

pool_min = to_int("0")
pool_max = to_int("5")
in_range(pool_max, minimum=1)
in_range(pool_min, minimum=0, maximum=pool_max)
timeout_seconds = positive_number(10.0)
input_name = required("input.txt")
```

Each file imports and calls these exports directly. Do not add local validation
wrappers. Configuration ingestion stays in pyconfig. Consumers use their own
paths module to supply project paths to required-path checks.

## API

| Export | Success | Failure |
| --- | --- | --- |
| `required(value)` | Returns the same object; 0 and False remain valid | ValueError for None, empty built-in text/bytes/containers or whitespace-only str |
| `one_of(value, allowed)` | Returns the same member of a Collection | ValueError when membership fails, including an empty allowed set |
| `in_range(value, *, minimum=None, maximum=None)` | Returns the same finite int/float within inclusive bounds | TypeError for nonnumeric/bool inputs or bounds; ValueError for nonfinite values/bounds, reversed bounds or out-of-range value |
| `positive_number(value)` | Returns the same finite int/float strictly greater than zero | TypeError for nonnumeric/bool; ValueError for nonfinite, zero or negative |
| `to_int(value)` | int unchanged; integral finite float converted; trimmed ASCII decimal integer text converted | TypeError for other types/bool; ValueError for fractions, nonfinite floats, malformed/oversized text |
| `to_bool(value)` | bool, integer 0/1 or canonical boolean text becomes bool | ValueError for every unsupported value or type |
| `normalize_string(value)` | Returns trimmed str, including empty str | TypeError for non-str; ValueError for ASCII controls remaining after trim |
| `require_file(path)` | Canonical absolute path for an existing regular file | TypeError for empty/non-path input; FileNotFoundError for missing/wrong kind |
| `require_directory(path)` | Canonical absolute path for an existing directory | TypeError for empty/non-path input; FileNotFoundError for missing/wrong kind |

`required` recognizes empty str, bytes, bytearray, list, tuple, dict, set and
frozenset. It does not evaluate truthiness of arbitrary objects. It does not
normalize a valid string; compose `required(normalize_string(value))` explicitly
when trimming is part of the caller contract.

Boolean text is case-insensitive after trimming. True: 1, true, yes, y, on.
False: 0, false, no, n, off. Floats such as 1.0 are not boolean inputs.
Integer text permits one leading sign and digits only, not underscores, decimal
points or exponent notation. Python integer conversion limits remain in effect.
Integers are not converted to float for finiteness checks, preserving large values.

Path assertions delegate resolution and existence checks to pypaths. They inherit
its separator/whitespace normalization and follow symbolic links. They are point-
in-time checks, not an atomic open, permission guarantee or sandbox boundary.
An inaccessible target reported absent by pypaths produces the same missing error.

## Errors and observability

Failures use fixed messages without rejected values or paths. Invalid bounds are
programmer errors as well as failed validation. These are ordinary Python
exceptions, not automatic HTTP responses. The request owner can raise an explicit
canonical pyerrors application error at its boundary. Classification must not
assume that every ValueError is a client mistake.

Pure validation creates no log file and needs no logger target. The operation
that consumes a check owns its pylogger intent/outcome records; no logging
wrapper, global hook or implicit retry is installed here.

## Scope

Normalization is not security authorization. This family does not remove shell
metacharacters, forbid parent-directory paths, enforce root containment, parse
CLI arguments, validate remote URLs or provide a generic secret scrubber. Those
claims require a concrete consumer contract rather than a misleading sanitizer.
A TypeScript or shell twin remains a separate implementation task.

## Verification

From the modules root:

```sh
PYTHONPATH=py pytest -q py/pyvalidate/tests
ruff check py/pyvalidate
```

Tests cover all nine exports, success and failure, exact numeric boundaries,
nonfinite values, boolean distinctions, invalid bounds, coercion rejection,
required file/directory kinds and non-disclosing errors. No DB client or live
credential is used. Source proof does not establish adoption by a running service.

Downstream adoption is unverified.

See [architecture](ARCHITECTURE.md), [file map](INDEX.md), [history](CHANGELOG.md)
and the family [technical contract](../CONTRACT.md).
