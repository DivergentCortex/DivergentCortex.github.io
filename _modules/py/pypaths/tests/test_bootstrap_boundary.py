"""Library imports never repeat the entry-point bootstrap."""

import ast
from pathlib import Path

from pypaths import add_module_path

ROOT = Path(add_module_path())


def test_production_bootstrap_is_entry_point_only() -> None:
    entry_points = {
        "pyidentity/example.py",
        "pymcp/examples/minimal_server.py",
        "pypaths_verify.py",
        "pyversion/version.py",
    }
    for path in ROOT.rglob("*.py"):
        relative = path.relative_to(ROOT)
        if "tests" in relative.parts or relative.parts[0] == "pypaths":
            continue
        tree = ast.parse(path.read_text(encoding="utf-8"))
        calls = [node for node in ast.walk(tree) if isinstance(node, ast.Call)
                 and isinstance(node.func, ast.Name) and node.func.id == "add_module_path"]
        assert len(calls) == (1 if relative.as_posix() in entry_points else 0), relative
        for call in calls:
            assert not call.args and not call.keywords, relative
