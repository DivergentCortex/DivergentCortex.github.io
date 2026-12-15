#!/usr/bin/env python3
"""Resolve a project's changelog version using canonical logging and paths.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.
Authored and maintained in-house. There is no upstream project to sync from
and no external license to honor -- it is ours. Copies of this file living
inside other projects are local copies of OUR code, not dependencies. Edit
here, then re-copy outward. Never edit a downstream copy: it diverges
silently from every other project using it.

Consumer API (launcher supplies _modules/py; open the pyversion target to record lookups):
    from pylogger import init_log
    from pyversion import get_version_string, get_project_version
    init_log("logs/version.log", target_name="pyversion")

    __version__ = get_version_string() or "UNKNOWN"      # the common case

    result = get_project_version()                       # full detail
    if result.found:
        print(result.version, result.source, result.line_number)

Command line, launched from the consuming project base:
    PYTHONPATH=_modules/py python3 _modules/py/pyversion/version.py
    PYTHONPATH=_modules/py python3 _modules/py/pyversion/version.py /some/repo

    _modules is the one link to the whole modules repository. The launcher
    supplies PYTHONPATH before Python starts; bare by-path execution without
    that environment is no longer supported. The CLI initializes its file
    logger before lookup. CMLOG_PATH may override the default CLI log target.

    Prints the bare version to stdout so it composes in a shell, or exits 1
    with the reason on stderr. It never prints a placeholder.

THE ONE RULE
    It never invents a version. When nothing can be read it returns
    found=False and version=None with a reason, and get_version_string
    returns None. A caller that needs a placeholder supplies its own, so
    "could not read the version" never gets mistaken for a real one.

ANCHORING
    With no path argument the function works out where it is, in this order:

        1. The calling module's directory (the frame that called in)
        2. This file's own directory
        3. The current working directory

    Order 1 before 2 is deliberate and is the whole reason one shared copy
    can serve every project. This module is imported by code in many
    different repositories. Anchoring on this file's location would make
    every one of those callers report the MODULES repo's version. Anchoring
    on the caller makes each one report its own project's version.

    Step 2 covers the case where there is no caller frame outside this file,
    which in practice means an interactive REPL. Note what it does NOT do: it
    does not consult the working directory. An imported copy answers for the
    project the FILE lives in, so importing a project's own vendored copy
    reports that project no matter where the interpreter was started.

    The consequence, and it is deliberate rather than a defect: a SHARED copy
    imported in a REPL reports the version of the repository holding the shared
    copy, from anywhere. No upward search could fix that, because the file
    genuinely does live in that repository. In a REPL, pass path= to say which
    project you mean:

        get_project_version(path=os.getcwd())

    A caller that already knows its project root should pass path=. Explicit
    beats inferred. An explicit path that does not exist is REFUSED, with
    reason "PathNotFound", rather than seeding the upward search: passing a
    path is an assertion about where the changelog is, and searching up from
    a typo would quietly find a neighbouring project's changelog and report
    that version as this project's. An inferred anchor is exempt, since a
    guess is what it is and searching is the point.

FINDING THE PROJECT ROOT
    From the anchor the function walks up toward the filesystem root for
    search_depth levels, probing docs/CHANGELOG.md then CHANGELOG.md at each
    level. The first file that yields a version wins and that level is
    reported as project_root, so the nearest enclosing project wins - correct
    for a repository holding nested projects.

    docs/ is probed before the root because the house convention keeps the
    real file in docs/ and a symbolic link to it at the project root.
    Surveyed 2026-08-31: seven of eight sampled projects have root
    CHANGELOG.md as a symlink to docs/CHANGELOG.md, and the eighth has docs/
    only. Probing docs/ first means source normally names the real file
    rather than the link; real_source reports the resolved target either way.

FORMAT TIERS
    The house changelog format
    is not uniform across the fleet, so matching is tiered. Each line is tested
    against all three tiers in order and the first line to match any tier
    wins, because the newest entry sits at the top of the file. Scanning the
    whole file for tier 1 before trying tier 2 would return a stale version
    from a project whose newest entry uses the bracketless form.

        Bracketed  ## [2026.08.26.686] - 2026-08-26   the documented format
        Bare       ## 2026.04.23.129 - Fix: ...       Tools/rebootprompt
        Loose      stamp early in any heading         last-resort catch

    The sequence segment is 1 to 6 digits, not exactly 3. Palimpsest passed
    1000 entries and stamps 2026.08.31.1335; a fixed three-digit pattern
    silently stops matching that project entirely.

    Semantic-version headings (## 1.2.3) are deliberately NOT matched.
    Third-party changelogs vendored under node_modules use that shape, and
    matching it would let a dependency's version be reported as ours.

WHAT THIS DOES NOT DO
    It does not read versions from pyproject.toml, package metadata, module
    __version__ attributes, or git tags. The changelog is the single source
    of truth.

Sibling implementation: ps/Get-ProjectVersion.ps1. Behaviour is intended to
match; changes to the resolution rules belong in both.
"""

from __future__ import annotations

import inspect
import os
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from pypaths import add_module_path

if __name__ == "__main__":
    add_module_path()

from pyconfig import get_env
from pylogger import declare_target, init_log, log

from pyversion.paths import CLI_LOG

# A version read happens in hosts that have not opened a log yet (an import-time read, a hook, a
# test). A declared target drops those records instead of raising; a host that wants them opens it.
_LOG_TARGET = "pyversion"
declare_target(_LOG_TARGET)

__all__ = [
    "CHANGELOG_NAMES",
    "ProjectVersion",
    "get_project_version",
    "get_version_string",
]

# Probe order at each level. docs/ first: see the module docstring.
CHANGELOG_NAMES: tuple[tuple[str, ...], ...] = (
    ("docs", "CHANGELOG.md"),
    ("CHANGELOG.md",),
)

# Ordered most-specific first, evaluated per line rather than per file.
_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("Bracketed", re.compile(r"^\s*#{1,6}\s*\[(\d{4}\.\d{2}\.\d{2}\.\d{1,6})\]")),
    ("Bare", re.compile(r"^\s*#{1,6}\s*v?(\d{4}\.\d{2}\.\d{2}\.\d{1,6})(?:\s|$)")),
    ("Loose", re.compile(r"^\s*#{1,6}\s.{0,40}?\[?(\d{4}\.\d{2}\.\d{2}\.\d{1,6})\]?")),
)

_THIS_FILE = Path(__file__).resolve()

@dataclass(frozen=True)
class ProjectVersion:
    """The outcome of a version lookup.

    version is None whenever found is False. There is no placeholder value:
    callers that need one supply it themselves.
    """

    found: bool = False
    version: str | None = None
    source: str | None = None
    real_source: str | None = None
    project_root: str | None = None
    line_number: int = 0
    format: str | None = None
    anchor: str | None = None
    reason: str | None = None
    probed: tuple[str, ...] = ()

    def __bool__(self) -> bool:
        """Truthy only when a version was actually read."""
        return self.found


def _caller_directory() -> str | None:
    """Directory of the nearest stack frame outside this file.

    The direct analogue of $MyInvocation.ScriptName in the PowerShell
    sibling. Frames belonging to this module are skipped so the answer is
    the consumer's file, not ours.
    """
    try:
        for frame in inspect.stack()[1:]:
            filename = frame.filename
            if not filename or filename.startswith("<"):
                continue
            try:
                resolved = Path(filename).resolve()
            except (OSError, ValueError):
                continue
            if resolved == _THIS_FILE:
                continue
            return str(resolved.parent)
    except Exception:  # noqa: BLE001 - frame inspection is best-effort
        return None
    return None


def _resolve_anchor(path: Any | None) -> tuple[str, str]:
    """Return (start_directory_or_file, anchor_label)."""
    if path is not None and str(path).strip():
        return str(path), "Parameter"

    caller = _caller_directory()
    if caller:
        return caller, "Caller"

    # No caller frame outside this file means an interactive REPL, where the
    # frame filename is "<stdin>" and gets skipped. Anchor on this file's own
    # directory, matching the PowerShell sibling. The working directory is
    # deliberately NOT consulted: an imported copy answers for the project the
    # FILE lives in. See ANCHORING in the module docstring.
    module_dir = str(_THIS_FILE.parent)
    if module_dir:
        return module_dir, "Module"

    return os.getcwd(), "Location"


def _build_candidates(start: str, search_depth: int) -> list[tuple[Path, Path]]:
    """Candidate (changelog_file, project_root) pairs, nearest level first."""
    start_path = Path(start)

    if start_path.is_file():
        return [(start_path, start_path.parent)]

    candidates: list[tuple[Path, Path]] = []
    current = start_path
    for _ in range(max(search_depth, 0) + 1):
        for parts in CHANGELOG_NAMES:
            candidates.append((current.joinpath(*parts), current))
        if current.parent == current:
            break
        current = current.parent
    return candidates


def _scan(changelog: Path) -> tuple[str, str, int] | None:
    """Return (version, tier_name, line_number) for the first matching line.

    Reads a line at a time and stops at the first match. Fleet changelogs run
    to thousands of entries and the answer is always near the top.
    """
    with changelog.open("r", encoding="utf-8", errors="replace") as handle:
        for line_number, line in enumerate(handle, start=1):
            for tier_name, pattern in _PATTERNS:
                match = pattern.match(line)
                if match:
                    return match.group(1), tier_name, line_number
    return None


def get_project_version(
    path: Any | None = None,
    search_depth: int = 6,
) -> ProjectVersion:
    """Resolve the calling project's version from its CHANGELOG.

    Args:
        path: Optional changelog file, or a directory to search up from.
            When omitted the caller's own directory is used as the anchor.
            An explicit path that does not exist is refused rather than used
            as a search hint.
        search_depth: How many parent directories to walk. Default 6. Zero
            confines the search to the anchor directory itself.

    Returns:
        ProjectVersion. Never raises for a lookup failure and never invents
        a version; check .found or the object's truthiness.
    """
    start, anchor = _resolve_anchor(path)

    # An explicit path is an assertion, not a hint. See the module docstring.
    if anchor == "Parameter" and not os.path.exists(start):
        log(f"ChangelogParse refused: path does not exist: '{start}'", "warning", target=_LOG_TARGET)
        return ProjectVersion(anchor=anchor, reason=f"PathNotFound: '{start}'")

    candidates = _build_candidates(start, search_depth)
    probed = tuple(str(candidate) for candidate, _ in candidates)

    for changelog, project_root in candidates:
        if not changelog.is_file():
            continue

        try:
            log(f"Attempting ChangelogParse on '{changelog}'", "verbose", target=_LOG_TARGET)
            hit = _scan(changelog)
        except OSError as exc:
            reason = f"ReadError on '{changelog}': {type(exc).__name__}: {exc}"
            log(f"ChangelogParse failed on '{changelog}': {reason}", "warning", target=_LOG_TARGET)
            return ProjectVersion(anchor=anchor, reason=reason, probed=probed)

        if hit is None:
            log(f"ChangelogParse found no version stamp in '{changelog}'", "verbose", target=_LOG_TARGET)
            continue

        version, tier_name, line_number = hit
        log(
            f"ChangelogParse succeeded on '{changelog}' -> {version} "
            f"({tier_name}, line {line_number})",
            "verbose",
            target=_LOG_TARGET,
        )
        return ProjectVersion(
            found=True,
            version=version,
            source=str(changelog),
            real_source=os.path.realpath(str(changelog)),
            project_root=str(project_root),
            line_number=line_number,
            format=tier_name,
            anchor=anchor,
            probed=probed,
        )

    reason = (
        "NoCandidatePaths"
        if not candidates
        else f"NoVersionFound after probing {len(candidates)} path(s) up from "
        f"'{start}' (anchor: {anchor})"
    )
    return ProjectVersion(anchor=anchor, reason=reason, probed=probed)


def get_version_string(
    path: Any | None = None,
    search_depth: int = 6,
    default: str | None = None,
) -> str | None:
    """The version alone, or `default` when it cannot be read.

    `default` is None unless the caller supplies one, so nothing here ever
    hands back a version that was not read from a changelog:

        __version__ = get_version_string() or "UNKNOWN"
    """
    result = get_project_version(path=path, search_depth=search_depth)
    return result.version if result.found else default


if __name__ == "__main__":  # pragma: no cover - CLI convenience
    import sys

    # Run as a script the operator means "the project I am standing in", so the
    # CLI anchors on the working directory. This deliberately differs from the
    # library default documented under ANCHORING, which anchors on the caller;
    # a command line has no caller, and cwd is the CLI convention.
    init_log(get_env("CMLOG_PATH", default=CLI_LOG), target_name=_LOG_TARGET)
    _target = sys.argv[1] if len(sys.argv) > 1 else os.getcwd()
    _outcome = get_project_version(path=_target)

    if _outcome.found:
        # Bare version on stdout so the output composes: V=$(python3 version.py)
        print(_outcome.version)
    else:
        print(f"no version found: {_outcome.reason}", file=sys.stderr)
        raise SystemExit(1)
