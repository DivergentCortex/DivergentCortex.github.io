"""Paths for site creation. Every location arrives as an explicit argument; none is discovered."""

from dataclasses import dataclass
from pathlib import Path
from tempfile import mkdtemp

from pyconfig import get_temp_workspace
from pypaths import join_path, resolve_path


@dataclass(frozen=True)
class CreationPaths:
    template: Path
    target: Path
    foundation_dir: str
    modules: Path


@dataclass(frozen=True)
class EvidencePaths:
    root: Path
    log: Path


def creation_paths(template: str, target: str, foundation_dir: str, modules: str) -> CreationPaths:
    """Resolve the template, the new website directory and the modules project.

    foundation_dir is written verbatim into the new site's configuration, so it
    stays relative or absolute exactly as the caller supplied it.
    """
    return CreationPaths(
        template=Path(resolve_path(template)),
        target=Path(resolve_path(target)),
        foundation_dir=foundation_dir,
        modules=Path(resolve_path(modules)),
    )


def evidence_paths() -> EvidencePaths:
    root = Path(mkdtemp(prefix="create-site-", dir=get_temp_workspace(create=True)))
    return EvidencePaths(root=root, log=Path(join_path(root, "logs", "tool.createsite.log")))
