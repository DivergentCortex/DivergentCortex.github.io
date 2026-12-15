"""Filesystem anchors for the standalone example."""
from pypaths import get_script_root, join_path

EXAMPLE_ROOT = get_script_root(__file__)
LOG_FILE = join_path(EXAMPLE_ROOT, "logs", "pymcp.example.log")
SERVER_FILE = join_path(EXAMPLE_ROOT, "minimal_server.py")
