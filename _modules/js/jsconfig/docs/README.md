# JavaScript configuration

CommonJS entry: `js/jsconfig/index.js`. Node.js only, with no external
dependencies. Consumers use one `@modules/*` alias onto their project-base
`_modules/js/*` tree. The logger dependency is the sibling `jslogger`.

## Public API

- `readEnv(name, defaultValue)`: trims the variable name and nonblank environment
  text. Names remain case-sensitive. Missing or whitespace-only values return
  the default unchanged, or undefined if omitted. Null, undefined and blank
  names throw TypeError.
- `requireEnv(name)`: returns trimmed text; absent or blank values throw
  TypeError. Error messages and logs never include the environment value.
- `coerceInteger(value, defaultValue)`: converts nonnumeric input through
  trimmed String text and Number, preserving the existing nested JS config
  behavior. Null, undefined and the empty string select the default.
  Undefined is permitted; every other result, including a supplied default,
  must be a finite integer or TypeError is thrown. Defaults are not coerced.
- `getEnvInteger(name, defaultValue)`: composes readEnv and coerceInteger.
  Blank environment text therefore selects the default.

Coercion accepts signed integers, exponent and hexadecimal text. Direct
whitespace-only text coerces to zero, unlike a blank environment value.
Zero, negatives and unsafe integral numbers are allowed by config.
Use jsvalidate for the stricter positive-safe-integer contract. This initial
surface does not export runtime detection, boolean/JSON coercion or merges.

## Consumer example

Initialize the consumer's canonical logger before reading settings. Both
families log value-free decisions to that same initialized target; they do
not choose a new log file or change logger configuration.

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

The name above is illustrative; the consumer owns its actual setting name.
These modules do not implement credential storage or delivery.

## Verification

Run `axon_run_script` on `js/jsconfig/tests/config.test.js` from the modules
workspace. The suite exercises the public CommonJS entry, fixed fixtures for the
retained coercion grammar and real canonical log output. Test-only logs go to
`/tmp/cfg.modules.config_YYYYMMDD.log`; the logger owns the date suffix.

This family supplies module source, not installed VS Code extension proof.
Consumer integration and activation belong to local-commit.

See [architecture](ARCHITECTURE.md), [index](INDEX.md),
[history](CHANGELOG.md) and the shared
[config contract](../../../docs/architecture/config-contract.md).
