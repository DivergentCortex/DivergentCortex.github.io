"""Export surface for the canonical pypaths module."""

from .leaf import leaf_name
from .lexical import project_relative_path
from .path_list import join_path_list
from .paths import (
    add_module_path,
    contained_real_path,
    directory_exists,
    ensure_directory,
    file_exists,
    get_module_root,
    get_script_root,
    join_path,
    normalize_path,
    normalize_relative_name,
    real_path,
    real_path_if_present,
    resolve_path,
)
from .project_root import (
    PROJECT_PATHS_FILE,
    ProjectPathsNotFound,
    ProjectRoot,
    ProjectRootNotFound,
    get_project_root,
    load_project_paths,
    resolve_project_root,
)

__all__ = [
    "PROJECT_PATHS_FILE",
    "ProjectPathsNotFound",
    "ProjectRoot",
    "ProjectRootNotFound",
    "add_module_path",
    "contained_real_path",
    "directory_exists",
    "ensure_directory",
    "file_exists",
    "get_module_root",
    "get_project_root",
    "get_script_root",
    "join_path",
    "join_path_list",
    "leaf_name",
    "load_project_paths",
    "normalize_path",
    "normalize_relative_name",
    "project_relative_path",
    "real_path",
    "real_path_if_present",
    "resolve_path",
    "resolve_project_root",
]
