"""Directory anchors for the standalone version CLI."""

from pypaths import get_script_root, join_path

MODULE_ROOT = get_script_root(__file__)
CLI_LOG = join_path(MODULE_ROOT, "logs", "version.log")
