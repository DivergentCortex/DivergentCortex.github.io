# shvalidate

Contract-only validation family. No Bash validation entry exists yet.

The folder records the intended shell responsibilities and links the shared
[validation technical contract](../../../docs/architecture/validation-contract.md).
There is no `index.sh`, function library or test entrypoint. Consumers must not
import or source validation functions from this family until one is built and
accepted; shell code that needs input checks uses its language and runtime
directly or waits for the family implementation.

The shared contract states the intended behavior: required and empty checks,
allowed values, range checks, lossless coercion, explicit refusal instead of
guessing, and fixed non-disclosing messages. Implementation and parity work
remain Modules-owned tasks.
