# pyversion

Read the nearest project changelog without inventing a version. Resolution rules
match `ps/Get-ProjectVersion.ps1`: caller before module before working directory,
nearest enclosing project first, `docs/CHANGELOG.md` before `CHANGELOG.md`, and
bracketed, bare then loose format matching per line.

## Loading

The project base contains one `_modules` symlink to the entire modules repository.
The launcher supplies `PYTHONPATH=_modules/py`. The entry point bootstraps once,
then initializes the canonical logger before version lookup:

```python
from pypaths import add_module_path
add_module_path()

from pylogger import init_log
from pyversion import get_project_version, get_version_string

init_log("logs/service.log", target_name="pyversion")
version = get_version_string()
```

Logger initialization errors propagate. Version lookup failures return a result
with `found=False`, `version=None` and a reason, not a fabricated version.

## CLI

From the consuming project base:

```bash
PYTHONPATH=_modules/py python3 _modules/py/pyversion/version.py /some/repo
```

Omit the final argument to inspect the working directory. Bare by-path invocation
without the launcher environment is unsupported. The CLI initializes pylogger,
prints only the version to stdout, and exits 1 with a reason on stderr when no
version is found. `CMLOG_PATH` selects the log file; its default is
`py/pyversion/logs/version.log` beneath the linked source, with logger-managed
date suffixes and rotation. No downstream restart is performed by this module.

## API

- `get_project_version(path=None, search_depth=6) -> ProjectVersion`: optional
  changelog file or search directory; an explicit missing path is refused.
  Returns found, version, source, real_source, project_root, line_number, format,
  anchor, reason and probed. Search depth counts parent directories; zero checks
  only the anchor. The result is truthy only when a version was found.
- `get_version_string(path=None, search_depth=6, default=None) -> str | None`:
  returns the discovered version or the caller-provided default.

The history readers only read changelogs. Their results do not prove what a
service loaded.

## Finalized release at startup

`get_finalized_release_slot(repo_root: str | Path, manifest_path: str | Path,
changelog_path: str | Path, source_digests: Mapping[str, str] | None = None)
-> tuple[str | None, str | None]` returns `(slot, None)` or
`(None, reason_code)`. Call it once before serving requests, with the
`pyversion` log target initialized. It records the decision and reason at Info.

Under `cortex-toolbox:versioning-standards` (API and view version identity and
`references/runtime-identity.md`), a slot is reportable only when both checks
pass:

1. The explicit component manifest and its governing changelog agree. The first
   level-two changelog heading must contain a canonical bracketed slot. The
   manifest must be a `pyproject.toml` with `[project].version`, a `plugin.json`
   with `version`, or an npm `package.json` with `version`. The npm form
   `2026.9.4-42` matches the changelog slot `2026.09.04.042`; the function
   returns the changelog spelling.
2. Every supplied SHA-256 digest matches. The release or deployment pipeline
   supplies the trusted mapping from canonical root-relative POSIX file paths
   to lowercase SHA-256 hex digests from the finalized artifact. It must
   cover both metadata files and the full source and dependency set the service
   actually loads. The reader verifies the listed bytes; it cannot discover
   files the attestation omitted or establish which import paths a caller used.
   The caller must use the attested tree for imports and keep it stable during
   startup. Do not generate the expected mapping from the tree being checked.

The metadata arguments can be absolute paths within the root or relative to it.
Paths resolving outside the root are refused. A missing or unreadable manifest
or changelog reports `manifest_missing`, `manifest_invalid`,
`changelog_missing`, or `changelog_invalid`. Unequal slots report
`manifest_changelog_mismatch` even if there is no attestation. Other
refusals are `checkout_paths_invalid`, `source_attestation_missing`,
`source_attestation_incomplete`, `source_attestation_invalid`,
`source_unreadable`, and `source_digest_mismatch`. No fallback version is
returned. The reader does not inspect Git, installed package metadata, or a
running process.

Run `pytest -q -o pythonpath=py py/pyversion/tests` from the modules root. Tests
explicitly initialize logging, verify release decisions from on-disk fixtures,
and exercise the existing launcher's CLI contract.
