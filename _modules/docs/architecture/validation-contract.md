# Validation Module Technical Contract

Fleet policy belongs to `cortex-toolbox:module-standards` and the applicable
language/API standards; logging follows `cortex-toolbox:logging-standards`.
This document specifies validation-family responsibilities and intended parity,
not implemented APIs in languages whose folders contain documentation only.
Inspect the exported entry before importing a family.

## Purpose

The validate family exists to centralize repeated input checks and normalization behavior.
It should reduce inconsistent guards, ad hoc coercion, and duplicated error handling.

## Why Validation Is A Standard

Every codebase needs to reject bad input.
If each repo does that differently, the same class of bug becomes harder to debug and harder to review.
A shared validation contract keeps input behavior consistent with the owning fleet standards.

## Canonical Validation Behavior

The validation family should provide:
- required value checks
- null and empty checks
- enum or allowed-value checks
- range checks
- type coercion helpers
- string normalization helpers
- safe sanitization helpers where appropriate

## Core Expectations

### The family should be consistent
The same input validation concepts should exist in every supported language.

### The family should be simple
Validation should be easy to understand at the call site.

### The family should be honest
If a value cannot be safely normalized, the module should fail clearly instead of guessing.

## Recommended Function Themes

Names can vary by language, but the conceptual responsibilities should remain aligned:
- required
- not empty
- one of
- in range
- to bool
- to int
- normalize string
- sanitize input

## Cross-Language Expectations

Each language should expose the same kind of validation functionality, even if the syntax differs.
The goal is to make input handling predictable across the fleet.

That means validation modules should:
- keep error messages understandable
- avoid silent coercion surprises
- centralize common checks
- reuse common validation logic instead of repeating it at call sites

## What Validation Should Influence

A strong validation standard helps with:
- config loading
- CLI parsing
- API input handling
- file path checks
- secret handling
- process arguments

## Implementation Rule

If a validation check is repeated in multiple projects, it belongs here.
If a value cannot be validated reliably, the module should say so clearly.

## JavaScript initial surface

CommonJS js/jsvalidate/index.js lives at the canonical root.
Its requirePositiveInteger export rejects nonnumbers, nonintegral,
nonfinite, unsafe and nonpositive numbers without coercion.
validateMessageSchema(message, schemas, enums) performs shallow
declared type/enum validation and fresh message projection. It returns tagged
code/field/declared diagnostics, not domain reason strings; ordinary malformed
JSON input does not throw. The [schema contract](../../js/jsvalidate/docs/SCHEMA.md)
defines strict optional semantics, own-property checks and consumer boundaries. The
[JavaScript API](../../js/jsvalidate/docs/README.md) defines the return and
TypeError contract. Configuration coercion remains in jsconfig; this entry
is not evidence of complete validation-family parity.

## TypeScript initial path surface

Named ESM requireAbsolutePath and requireAbsolutePaths live in
`ts/tsvalidate/index.ts` and the shipped `dist/index.js`. They assert native
absolute-path spelling without coercion, normalization or filesystem checks.
The array must be non-empty and retains identity; all violations throw TypeError
naming the caller's label (and element index where applicable). See the
[TypeScript API](../../ts/tsvalidate/docs/README.md) for the exact contract.
This is a limited initial surface, not full cross-language validation parity.

## Success Condition

The validation standard is successful when every supported language can reject and normalize common inputs through one predictable family.