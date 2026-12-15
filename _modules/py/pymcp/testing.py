"""Assertions for consumer registry and family migration tests."""
import ast
from collections.abc import Awaitable, Callable, Iterable, Mapping
from copy import deepcopy
from dataclasses import fields, is_dataclass
from importlib.util import resolve_name
from pathlib import Path
from typing import Any

from .registry import Registry


def assert_consistent(reg: Registry, expected_names: Iterable[str]) -> None:
    expected = list(expected_names)
    actual = [op.name for family in reg.families() for op in reg.ops(family)]
    assert len(expected) == len(set(expected)), "Expected names contain duplicates"
    assert set(actual) == set(expected), f"Registry names differ: {actual!r} != {expected!r}"
    assert not reg.problems(), reg.problems()


def assert_no_cross_family_imports(families_root: Path) -> None:
    """Check sibling server family packages, not canonical infrastructure dependencies."""
    root = Path(families_root)
    families = {path.name for path in root.iterdir() if path.is_dir() and not path.name.startswith(".")}
    violations = []
    for source in root.rglob("*.py"):
        relative = source.relative_to(root)
        if len(relative.parts) < 2:
            continue
        owner = relative.parts[0]
        package = ".".join(relative.parts[:-1])
        for node in ast.walk(ast.parse(source.read_text(encoding="utf-8"), filename=str(source))):
            targets = []
            if isinstance(node, ast.Import):
                targets = [alias.name for alias in node.names]
            elif isinstance(node, ast.ImportFrom):
                module = node.module or ""
                if node.level:
                    try:
                        module = resolve_name("." * node.level + module, "_families." + package)
                    except ImportError:
                        violations.append(f"{relative}:{node.lineno}: import escapes families root")
                        continue
                    module = module.removeprefix("_families.")
                    if module == "_families":
                        module = ""
                targets = [module]
                targets.extend(".".join(part for part in (module, alias.name) if part)
                               for alias in node.names)
            for target in targets:
                parts = target.split(".")
                if parts[0] == root.name and len(parts) > 1:
                    parts = parts[1:]
                family = parts[0]
                if family in families and family != owner:
                    violations.append(f"{relative}:{node.lineno}: {owner} imports {family}")
    assert not violations, "\n".join(violations)


def _without_keys(value: Any, ignored: set[str]) -> Any:
    if is_dataclass(value) and not isinstance(value, type):
        value = {field.name: getattr(value, field.name) for field in fields(value)}
    if isinstance(value, Mapping):
        return {key: _without_keys(item, ignored) for key, item in value.items() if key not in ignored}
    if isinstance(value, (list, tuple)):
        return [_without_keys(item, ignored) for item in value]
    return value


async def assert_equivalent(reg: Registry,
                            call_legacy: Callable[[str, dict], Awaitable[Any]],
                            call_family: Callable[[str, dict], Awaitable[Any]],
                            cases: Iterable[tuple[str, dict]],
                            ignore_keys: Iterable[str] = ()) -> None:
    ignored = set(ignore_keys)
    for name, args in cases:
        op = reg.get(name)
        assert op is not None, f"Unknown equivalence case: {name}"
        legacy = await call_legacy(name, deepcopy(args))
        family = await call_family(op.family, {"operation": op.operation, "args": deepcopy(args)})
        assert _without_keys(legacy, ignored) == _without_keys(family, ignored), name
