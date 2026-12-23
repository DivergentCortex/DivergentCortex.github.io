# Configuration architecture

The CommonJS index exports config.js, which owns all four public operations.
readEnv is the environment acquisition boundary; requireEnv and getEnvInteger
delegate to it. coerceInteger owns the retained nested-JavaScript conversion
contract, independently of positive-safe-integer validation in jsvalidate.

The Python config family supplies the reference capability. This family keeps
its own JavaScript semantics; case normalization,
coercion grammar and defaults do not match every Python detail.

Each decision logs directly through the sibling jslogger. The host initializes
that logger once. No config values are recorded, no log targets are changed,
and no process is started. Failures propagate synchronously as TypeError;
logger failures also propagate rather than being swallowed.

Tests load the public index and assert fixed known native and text results for
the retained coercion grammar. Production never imports the nested Witness tree.
There is no build step or external package installation. Existing consumers
adopt the CommonJS entry through their normal alias and bundling path.

See [API and verification](README.md), [file index](INDEX.md) and
[change history](CHANGELOG.md).
