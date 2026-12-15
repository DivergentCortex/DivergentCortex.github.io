"""The launcher claim can never decide identity: an enforced code boundary.

launcher_claim reports what a process environment claims. Identity comes only from the
recorded process binding that admission verifies. These tests hold that contract in
code rather than in prose: no pyidentity module other than launcher_claim itself and the
package export imports the claim, names its functions or reads its variable, so no
admission, binding, reservation or registration path can reach it.
"""
from __future__ import annotations

import ast
from pathlib import Path

import pytest

import pyidentity

_PACKAGE = Path(pyidentity.__file__).parent
_CLAIM_NAMES = frozenset({"launcher_claim", "launcher_agent_id", "read_proc_environ",
                          "LAUNCHER_AGENT_VARIABLE", "SYNAPSE_AGENT_ID"})
_ALLOWED = frozenset({"__init__.py", "launcher_claim.py"})


def _claim_references(path: Path) -> list[str]:
    tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    found: list[str] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom):
            names = [node.module or "", *(alias.name for alias in node.names)]
            found += [f"import {name}" for name in names
                      if name.rsplit(".", 1)[-1] in _CLAIM_NAMES]
        elif isinstance(node, ast.Import):
            found += [f"import {alias.name}" for alias in node.names
                      if alias.name.rsplit(".", 1)[-1] in _CLAIM_NAMES]
        elif isinstance(node, ast.Name) and node.id in _CLAIM_NAMES:
            found.append(f"name {node.id}")
        elif isinstance(node, ast.Attribute) and node.attr in _CLAIM_NAMES:
            found.append(f"attribute {node.attr}")
        elif isinstance(node, ast.Constant) and node.value in _CLAIM_NAMES:
            found.append(f"constant {node.value}")
    return sorted(found)


def _module_files() -> list[Path]:
    return sorted(path for path in _PACKAGE.glob("*.py") if path.name not in _ALLOWED)


def test_the_boundary_scan_covers_the_admission_modules() -> None:
    names = {path.name for path in _module_files()}
    assert {"connection.py", "resolver.py", "binding.py", "adoption.py", "registration.py",
            "reservations.py", "service_bootstrap.py", "watch.py"} <= names


@pytest.mark.parametrize("path", _module_files(), ids=lambda path: path.name)
def test_no_identity_module_reads_the_launcher_claim(path: Path) -> None:
    assert _claim_references(path) == []


def test_the_scan_detects_each_form_of_claim_reference(tmp_path: Path) -> None:
    probe = tmp_path / "probe.py"
    probe.write_text("from .launcher_claim import launcher_agent_id\n"
                     "import pyidentity.launcher_claim\n"
                     "value = get_env('SYNAPSE_AGENT_ID') or read_proc_environ(1)\n"
                     "other = module.launcher_agent_id()\n", encoding="utf-8")
    assert _claim_references(probe) == sorted([
        "import launcher_claim", "import launcher_agent_id",
        "import pyidentity.launcher_claim", "constant SYNAPSE_AGENT_ID",
        "name read_proc_environ", "attribute launcher_agent_id",
    ])
