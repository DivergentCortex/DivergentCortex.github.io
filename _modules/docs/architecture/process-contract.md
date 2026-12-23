# Process Module Technical Contract

`cortex-toolbox:module-standards` owns fleet process consumption policy;
`cortex-toolbox:logging-standards` governs operational records. This document
specifies process-family behavior and intended language parity. Actual exports,
tests and current acceptance status establish what is implemented; this contract
does not authorize service activation or certify running adoption.

## Purpose

The process family exists to standardize how projects launch commands and manage exit behavior.
It should remove drift around command execution, output capture, timeout handling, and retries.

## Why Process Is A Standard

Every project shells out sooner or later.
If each repo handles subprocesses differently, failures become harder to diagnose and automation becomes harder to trust.
A shared process contract keeps command execution predictable.

## Canonical Process Behavior

The process family should provide:
- command execution helpers
- output capture helpers
- timeout helpers
- retry helpers
- exit code handling
- background or detached process helpers where appropriate

## Core Expectations

### The family should be consistent
The same conceptual process operations should exist in every supported language.

### The family should be careful
Process execution should be explicit about what is captured, what is returned, and what fails the call.

### The family should be portable
The module should work as a reusable process helper in a new project without needing special local wiring.

## Recommended Function Themes

Names can vary by language, but the conceptual responsibilities should remain aligned:
- run command
- capture output
- wait with timeout
- retry command
- launch background process
- inspect exit code
- normalize command result

## Cross-Language Expectations

Each language should expose the same kind of process functionality, even if the syntax differs.
The goal is to keep command execution behavior understandable for agents across the fleet.

That means process modules should:
- define how stdout and stderr are handled
- define how non-zero exits are treated
- define when retries are allowed
- define how timeouts are surfaced
- avoid hidden shell-specific surprises
- define how a detached worker is launched: no shell, a new session, stdin, stdout and stderr closed to the null device, an explicit environment only, the pid returned and the child never waited on, a fixed launch-failure message that omits the command, and no deadline in the launcher because the worker enforces its own
- define how a streamed managed process is supervised: a direct child without a shell, explicit environment and optional stdin, bounded combined output capture or callbacks, the pid returned at once, TERM then a configured grace then KILL with one-second reap and drain bounds, cleanup limited to the managed POSIX group or Windows direct child, and descendants that leave that group outside scope
- define how a long-running service names itself: one call sets both the kernel process name (limited to 15 bytes on Linux, truncation reported) and the title `ps` shows, rejects non-printable ASCII and names with edge spaces before changing anything, and uses fixed failure messages for platform, dependency, comm and title failures
- define how standard input is supplied: an optional stdin value (text or bytes) is written to the child, then closed under the same deadline, and its content never appears in a log line or an error; with no stdin value, standard input is closed at launch
- define how process evidence is provided: read-only OS evidence (process instance and ancestry, stdio peer ownership, tmux, ps and /proc inventory) that never substitutes for caller authorization or identity policy

## What Process Should Influence

A strong process standard helps with:
- build scripts
- deploy scripts
- migrations
- test runners
- maintenance tasks
- integration helpers

## Implementation Rule

If a subprocess pattern is repeated across projects, it belongs here.
If a command wrapper has special behavior, it should be documented clearly.

## Success Condition

The process standard is successful when every supported language can launch, capture, and handle command execution through one predictable family.