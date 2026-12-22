"""Copy a caller-selected template and configure its site.json contract.

config/root is the template contract for files installed at paths.site_root.
Existing root files are preserved. Operational failures propagate to the CLI,
which owns the terminal diagnostic.
"""

import json
import shutil
from pathlib import Path

from pyconfig import load_config
from pylogger import log
from pypaths import directory_exists, file_exists, join_path, resolve_path
from site_paths import CreationPaths

CONFIG_FILE = join_path("config", "site.json")
ROOT_FILES = join_path("config", "root")
MODULES_LINK = "_modules"
GENERATED = (
    ".runtime", "__pycache__", ".ruff_cache", ".pytest_cache", ".mypy_cache",
    ".cache", ".vite", "node_modules", "dist", "build", "*.pyc", "*.pyo",
    "*.tsbuildinfo", "site.local.json",
)


def scaffold(paths: CreationPaths, name: str) -> None:
    log(f"Create site at {paths.target} from {paths.template}", "Info")
    if directory_exists(paths.target) or file_exists(paths.target):
        raise FileExistsError(f"Target already exists: {paths.target}")
    # Exclusive creation also refuses dangling links and concurrent creators.
    paths.target.mkdir(parents=True, exist_ok=False)
    shutil.copytree(paths.template, paths.target, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns(*GENERATED))
    config_path = join_path(paths.target, CONFIG_FILE)
    config = load_config(config_path)
    config["site"]["name"] = name
    config["foundation"]["dir"] = paths.foundation_dir
    config["paths"].pop("changelog", None)
    with open(config_path, "w", encoding="utf-8") as handle:
        json.dump(config, handle, indent=2)
        handle.write("\n")
    site_root = resolve_path(paths.target, config["paths"]["site_root"])
    payload = Path(join_path(paths.target, ROOT_FILES))
    for source in sorted(payload.rglob("*")):
        if source.is_file():
            destination = Path(join_path(site_root, source.relative_to(payload)))
            destination.parent.mkdir(parents=True, exist_ok=True)
            if destination.exists():
                log(f"Preserving existing site root file (file={destination})", "verbose")
                continue
            with source.open("rb") as incoming, destination.open("xb") as outgoing:
                shutil.copyfileobj(incoming, outgoing)
    link = join_path(site_root, MODULES_LINK)
    if not directory_exists(link):
        Path(link).symlink_to(paths.modules, target_is_directory=True)
    log(f"Created site {name!r} at {paths.target} (foundation.dir={paths.foundation_dir})", "Success")
