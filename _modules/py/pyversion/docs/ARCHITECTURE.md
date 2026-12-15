# pyversion Architecture

## Role

`pyversion` reads a project version from its changelog and never invents one.
It is the Python member of the version family; `ps/Get-ProjectVersion.ps1` is
the PowerShell sibling for changelog resolution. Changelog lookup and startup
release verification answer different questions.

## Components

- `version.py`: `ProjectVersion`, the format tiers, anchor selection, upward
  search and the command-line entry point.
- `release_slot.py`: manifest and changelog parity, startup artifact digest
  verification, and decision logging.
- `paths.py`: `MODULE_ROOT` and `CLI_LOG`, derived through `pypaths`.
- `__init__.py`: re-exports both public readers.
- `tests/`: resolution, refusal, format-tier, CLI and artifact regressions.

## Resolution

The anchor is the caller's directory when one exists outside this file, then
this file's directory, then the working directory. From the anchor the search
walks up to `search_depth` parents, probing `docs/CHANGELOG.md` before
`CHANGELOG.md` at each level. An explicit path is an assertion: a missing
explicit path is refused with `PathNotFound` rather than used as a search hint.

Each changelog line is tested against three tiers in order: bracketed
`## [YYYY.MM.DD.NNN]`, bare `## YYYY.MM.DD.NNN`, then a loose stamp early in a
heading. The sequence segment accepts one to six digits. Semantic-version
headings are deliberately not matched. The history reader only reads changelog
files. It does not read a manifest or establish startup provenance.

The startup reader takes explicit metadata paths, requires a matching manifest
and canonical changelog slot, and verifies the artifact's supplied SHA-256
file digests. Release tooling owns the expected digests and source coverage;
the service owns providing them and capturing the decision before use. See the
[public contract](README.md#finalized-release-at-startup).

## Failure Behavior

Lookup failures return a `ProjectVersion` with `found=False`, `version=None`
and a reason. `get_version_string` returns its caller-supplied default. The
object is truthy only when a version was found. The CLI prints only the version
to stdout, or a reason to stderr and exit code 1.

## Logging and Activation

The CLI initializes canonical `pylogger` at `CLI_LOG` unless `CMLOG_PATH`
overrides it. Library callers initialize their own target before lookup. A
change here is source delivery; a consuming process must reload or restart
before it uses the new code.
