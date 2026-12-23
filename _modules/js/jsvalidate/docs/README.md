# JavaScript validation

CommonJS entry: `js/jsvalidate/index.js`. Node.js only, with the sibling
`jslogger` as its sole runtime dependency. Consumers import through one
`@modules/*` alias onto the project-base `_modules/js/*` tree.

## Public API

`validateMessageSchema(message, schemas, enums = {})` validates shallow declared
message types and returns a fresh projection or tagged diagnostic without coercion.
See the [schema API](SCHEMA.md) for declaration syntax, result codes and examples.
Domain declarations and human-facing reason text remain consumer-owned.

`requirePositiveInteger(value, name = "Value")` returns value unchanged only
when Number.isSafeInteger(value) is true and value is greater than zero.
All other values throw TypeError: strings, booleans, boxed numbers, bigint,
null, undefined, fractions, nonfinite numbers, zero, negatives and unsafe
integers. It never calls valueOf or converts strings.

The optional name labels the error; a nonblank string is trimmed, and other
labels fall back to "Value". Rejected values never appear in errors or logs.
Integer coercion remains jsconfig's responsibility.

```javascript
const { initLog } = require("@modules/jslogger");
const { getEnvInteger } = require("@modules/jsconfig");
const { requirePositiveInteger } = require("@modules/jsvalidate");

initLog("logs/cfg.staging.log");
const stagingThreshold = requirePositiveInteger(
  getEnvInteger("LOCAL_COMMIT_STAGING_THRESHOLD", 100),
  "stagingThreshold"
);
```

The setting name is illustrative; consumers declare their own names.
Initialize jslogger in the host before calling. This family emits value-free
Verbose acceptance and Warning rejection records into the host's current
target, without creating or selecting another target.

## Verification and activation

Run `axon_run_script` on `js/jsvalidate/tests/checks.test.js` from the modules
workspace. Tests cover type and safe-integer boundaries, labels, composition
with jsconfig and actual caller-attributed log output. Test-only logs go to
`/tmp/cfg.modules.validate_YYYYMMDD.log`; the logger owns the date suffix.

This family supplies source behavior. Local-commit owns extension wiring,
packaging and installed-runtime acceptance. Other validation capabilities are
not implied by these initial exports. For the schema projector,
run `js/jsvalidate/tests/schema.test.js` for that contract and its log checks.

See [architecture](ARCHITECTURE.md), [index](INDEX.md),
[history](CHANGELOG.md) and the shared
[validation contract](../../../docs/architecture/validation-contract.md).
