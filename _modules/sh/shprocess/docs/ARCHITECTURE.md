# shprocess Architecture

## Status

Contract-only. The folder contains documentation, ownership metadata and a link
to the shared process contract; it contains no runtime entry.

## Intended Boundary

If implemented, the family would own shell command execution, output capture,
deadline and output bounds, exit-code handling and detached launch helpers under
the behavior defined in
[process-contract.md](../../../docs/architecture/process-contract.md). That
contract is a specification, not evidence that a Bash implementation exists.

## Current Reality

No `index.sh`, implementation file or test entrypoint is present. Shell callers
must not treat this folder as importable. Missing implementation is Modules-owned
parity work; it does not authorize a local process wrapper in a consumer.
