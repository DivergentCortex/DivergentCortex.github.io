"""Canonical MCP registry, discovery, translation and result contracts."""
from .dispatch import Call, translate
from .registry import Operation, Param, Registry, params_from_signature
from .result import Result, error, ok, run
from .server_version import set_server_version
from .surface import (
    Surface,
    ToolDef,
    family_tools,
    legacy_tools,
    resolve_surface,
    tool_ref,
)
from .testing import (
    assert_consistent,
    assert_equivalent,
    assert_no_cross_family_imports,
)

__all__ = [
    "Call",
    "Operation",
    "Param",
    "Registry",
    "Result",
    "Surface",
    "ToolDef",
    "assert_consistent",
    "assert_equivalent",
    "assert_no_cross_family_imports",
    "error",
    "family_tools",
    "legacy_tools",
    "ok",
    "params_from_signature",
    "resolve_surface",
    "run",
    "set_server_version",
    "tool_ref",
    "translate",
]
