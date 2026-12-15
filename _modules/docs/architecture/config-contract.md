# Configuration Module Technical Contract

Fleet-wide configuration ownership and consumption policy lives in
`cortex-toolbox:module-standards`; logging follows `cortex-toolbox:logging-standards`.
This document describes the config family's responsibilities and intended API
parity, not a competing fleet standard or a claim every language is implemented.

## Purpose

The config family centralizes environment access, defaults, runtime-mode
detection and layered configuration loading. Consumers use their own named
settings through these APIs. Required values, defaults and override precedence
remain explicit in each implementation and its API documentation.

## Configuration Behavior

The config family should provide:
- environment variable access
- required variable checks
- typed value coercion
- default handling
- layered config loading
- runtime mode detection
- config merge helpers

## Core Expectations

### The family should be consistent
The same core config operations should exist in every supported language.

### The family should be practical
Config handling should make common startup tasks easier, not more complicated.

### The family should be explicit
Defaults, required values, and override order should be documented.

## Recommended Function Themes

Names can vary by language, but the conceptual responsibilities should remain aligned:
- get env
- get required env
- get bool env
- get int env
- load config
- merge config
- detect mode
- resolve settings

## Cross-Language Expectations

Each language should expose the same kind of config functionality, even if the syntax differs.
The goal is to keep startup behavior predictable across the fleet.

That means config modules should:
- support clear precedence rules
- avoid hidden magic values
- keep defaults documented
- make missing required values obvious
- centralize the same runtime settings logic

## What Config Should Influence

A strong config standard helps with:
- log destinations
- feature flags
- environment selection
- endpoint selection
- safe defaults
- test/runtime separation

## Implementation Rule

If a config pattern repeats across projects, it belongs here.
If a project-specific setting is required, it should still flow through this common contract.

## Bash runtime compatibility

The Shell implementation `sh/shconfig/runtime.sh` uses `${value,,}` and
`${p,,}` for lowercase normalization. Its sibling `sh/shlogger/logger.sh`
also uses `${level,,}`. The retained shconfig portability note requires Bash
4.0 or newer and excludes the stock macOS Bash 3.2 runtime. Consumers must
select a compatible Bash runtime; a Shell family label does not promise POSIX
sh syntax compatibility. This preserves the unique platform constraint from
the former shconfig policy copy without maintaining a competing standard.

## JavaScript initial surface

CommonJS js/jsconfig/index.js lives at the canonical root.
Its four exports cover trimmed environment access, required values and finite
integer coercion. The [JavaScript API](../../js/jsconfig/docs/README.md)
defines the retained nested-JS defaults and coercion behavior. Runtime detection,
merges and other coercions remain outside that initial surface. Production
code does not depend on the nested Witness config copy.

## Success Condition

The config standard is successful when every supported language can load, validate, and resolve settings through one predictable family.