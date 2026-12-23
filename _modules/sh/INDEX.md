# Bash Module Index

This folder is the Bash root for the fleet portable module standard.

## Current Standard

Bash is following the same six-family Phase 1 model as Python, JavaScript, and TypeScript.
The goal is to keep the structure recognizable across languages so agents do not have to relearn the layout each time.

## Active Phase 1 Families

- `shlogger` - `logger.sh`, `archive.sh`, `redaction.sh`, `error_recording.sh`, `cleanup.sh` and `index.sh`
- `shdates` - `dates.sh`
- `shpaths` - `paths.sh`
- `shconfig` - `config.sh` and `runtime.sh`
- `shvalidate`
- `shprocess`

## What This Means For Agents

- use these family names exactly
- do not create alternate names for the same category
- do not place loose shared helper files directly in `sh/`
- do not create new family folders unless the family has been promoted in docs
- if functionality fits one of the six active families, put it there

## Current Reality

### Active now
- `shlogger` - `index.sh`, `logger.sh`, `archive.sh`, `redaction.sh`, `error_recording.sh` and `cleanup.sh`; [API, targets, archival and redaction](shlogger/docs/README.md)
- `shdates` - `dates.sh`, `jobclock.sh` and `resetclock.sh`
- `shpaths` - `paths.sh`; [project-root discovery contract](../docs/architecture/paths-contract.md#shell-project-root-discovery)
- `shconfig` - `config.sh` and `runtime.sh`
- `sherrors` - `errors.sh` and `index.sh`; [API](sherrors/README.md), the same error codes and diagnostic reports as `pyerrors`
- `shvalidate` - intended core family, documentation only
- `shprocess` - intended core family, documentation only

### Technical-contract links

Toolbox skills own fleet standards. These relative links expose one module
contract per family, including observed implementation gaps and API limits.

- `shlogger/CONTRACT.md` -> `docs/architecture/logger-contract.md`
- `shdates/CONTRACT.md` -> `docs/architecture/dates-contract.md`
- `shpaths/CONTRACT.md` -> `docs/architecture/paths-contract.md`
- `shconfig/CONTRACT.md` -> `docs/architecture/config-contract.md`
- `shvalidate/CONTRACT.md` -> `docs/architecture/validation-contract.md`
- `shprocess/CONTRACT.md` -> `docs/architecture/process-contract.md`

Use `cortex-toolbox:logging-standards` for all Shell code authoring, maintenance
and review. Its naming, causal grouping, severity, shared-module and archive
requirements remain mandatory even when the current implementation differs.

### Consumption rules
The project's base-directory `_modules` is one symlink directly to the entire `~/projects/modules` repository. Source Bash families through the project root anchor beneath `_modules/sh/`, not through selected language or family links. Follow the [language consumption rules](../docs/architecture/language-consumption-rules.md).
Two kinds of consumer exist, and only one is packaged:

- A Claude plugin is packaged by `cortex-plugins/package-plugins.sh`, which walks `cortex-plugins/*/.claude-plugin/plugin.json` and copies each plugin with `rsync -aLm`, dereferencing its `_modules` link into real files, so a plugin has no copy-or-link decision to make.
- A bare `_modules`-link consumer, such as `OBS/argus_frameweaver` (a docs-only project: `docs/` and the link, no code, no `.claude-plugin`, no package script), is not touched by that script and has no packaging step. Its `_modules` link is absolute (`/home/savage-henry/projects/modules`), so a copy of the project taken to another machine holds a dangling link until the whole repository is linked there again. The shell files it "receives" are only what the link shows.

Never hardcode an absolute `~/projects/modules` path in a runtime source; that is the one thing the packager cannot fix (`sh/*.sh` holds no literal modules path).
Author every change here in canonical `modules/`. Never hand-roll a local variant when a canonical family already covers the behavior.
Full rules: `docs/architecture/language-consumption-rules.md`.

### Supported shell logging entrypoint
`shlogger/index.sh` is the one supported shell logging entrypoint; it sources `logger.sh` (which loads `shdates/dates.sh`, `redaction.sh`, `shpaths/paths.sh` and `archive.sh`), `cleanup.sh` and `error_recording.sh` (which loads `sherrors/errors.sh` and adds `log_error`). A project sources it through its `_modules` link: `source "$PROJECT_ROOT/_modules/sh/shlogger/index.sh"`. A consumer that lists `_modules/sh/` sees `shlogger/` beside `sh_logger.sh` and `sh_cleanup.sh` because the link exposes the whole modules repository, and a plugin ZIP carries what the link shows; only `shlogger/` is the entrypoint. This is the root cause of the report that `argus_frameweaver` "receives" `sh_logger.sh`, `sh_cleanup.sh` and `shlogger`: it has one whole-repository `_modules` link and nothing else, and it never sources any of them.

Packaging is verified for the dereferencing copy a plugin goes through: a bare consumer was staged with `rsync -aLm` (hidden entries, `node_modules`, `venv` and `logs` excluded, as the packager excludes them), the staged copy held no symlinks, and from it `shlogger/index.sh`, `sh_logger.sh`, and `sh_logger.sh` plus `sh_cleanup.sh` each sourced, initialized a log and wrote a CMTrace line, with `cleanup_logs` defined. `package-plugins.sh` itself was not run against the repository and is not the packager of non-plugin consumers.

### Transitional root files
`sh_logger.sh` and `sh_cleanup.sh` remain at the `sh/` root only as thin shims that `source` `shlogger/logger.sh` and `shlogger/cleanup.sh`. Do not use them in new code. They cannot be deleted yet because live consumers still source them (fleet search of `~/projects`):

- `ai_processes_viewer/fleet-ps.sh` (path set at line 57, sourced at line 60) and `ai_processes_viewer/token-report.sh` (path set at line 38, sourced at line 41) source `sh_logger.sh` through a hard-coded `${HOME}/projects/modules` path.
- `palimpsest/initsetup.sh` (lines 57 to 62; sourced at lines 59 and 62) sources `modules/sh/sh_logger.sh` from the repository, then from `MODULES_HOME`.

Every other project sourcing the shell logger already uses `_modules/sh/shlogger/index.sh` or `logger.sh`. Each remaining consumer moves to `shlogger/index.sh` on its own board; when that list is empty the two shims are archived. New bash utilities should live inside the active family folders, not as new root-level flats.

### Later expansion, documented only
- secrets
- serialization
- database
- HTTP
- cleanup
- health
- concurrency
- output
- testing

## Structural Rule

Each active family folder should eventually contain:
- `INDEX.md`
- implementation file or files
- `examples/`
- `tests/`
- `CONTRACT.md` linked to the family's canonical technical contract

## Why This Structure Is Useful

It keeps Bash aligned with the Python, JavaScript, and TypeScript standard.
It reduces confusion for agents working across languages.
It makes the same repeated base behaviors easy to find and easy to extend.
