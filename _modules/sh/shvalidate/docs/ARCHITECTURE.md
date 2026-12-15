# shvalidate Architecture

## Status

Contract-only. The folder contains documentation, ownership metadata and a link
to the shared validation contract; it contains no runtime entry.

## Intended Boundary

If implemented, the family would own required and empty checks, allowed values,
range checks, lossless primitive coercion, string normalization and explicit
refusal under the behavior defined in
[validation-contract.md](../../../docs/architecture/validation-contract.md).
That contract is a specification, not evidence that a Bash implementation
exists.

## Current Reality

No `index.sh`, implementation file or test entrypoint is present. Shell callers
must not treat this folder as importable. Missing implementation is Modules-owned
parity work; it does not authorize a local validation wrapper in a consumer.
