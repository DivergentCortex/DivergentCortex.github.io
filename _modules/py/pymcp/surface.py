"""Registry-derived discovery surfaces."""
import os
from collections.abc import Callable, Mapping
from copy import deepcopy
from dataclasses import dataclass
from typing import Literal

from pylogger import log

from .registry import Operation, Registry

Surface = Literal["legacy", "families"]


@dataclass(frozen=True)
class ToolDef:
    name: str
    description: str
    input_schema: dict


def resolve_surface(env_var: str, environ: Mapping[str, str] = os.environ) -> Surface:
    raw = environ.get(env_var, "")
    value = raw.strip().lower()
    if value in ("", "legacy"):
        return "legacy"
    if value == "families":
        return "families"
    log(f"{env_var}={raw!r} is not a supported surface; using legacy.", "warning")
    return "legacy"


def legacy_tools(reg: Registry, visible: Callable[[Operation], bool]) -> list[ToolDef]:
    return [
        ToolDef(op.name, op.doc, deepcopy(op.input_schema))
        for family in reg.families() for op in reg.ops(family) if visible(op)
    ]


def family_tools(reg: Registry, family_lines: Mapping[str, str],
                 visible: Callable[[Operation], bool],
                 describe_family: str | None) -> list[ToolDef]:
    tools = []
    for family in reg.families():
        ops = [op for op in reg.ops(family) if visible(op)]
        if not ops:
            continue
        lines = [family_lines[family]]
        for op in ops:
            params = ", ".join(p.name if p.required else p.name + "?" for p in op.params)
            detail = " ".join(part for part in (op.summary, op.essentials) if part)
            lines.append(f"{op.operation}({params}): {detail}")
        operations = [op.operation for op in ops]
        if family == describe_family:
            operations.append("describe")
            lines.append("describe(operation): Full documentation and parameters for a visible operation.")
        tools.append(ToolDef(family, "\n".join(lines), {
            "type": "object",
            "properties": {
                "operation": {"type": "string", "enum": operations},
                "args": {"type": "object"},
            },
            "required": ["operation"],
            "additionalProperties": False,
        }))
    return tools


def tool_ref(reg: Registry, name: str, surface: Surface) -> str:
    op = reg.get(name)
    if op is None:
        raise ValueError(f"Unknown tool {name!r}; use a registered tool name.")
    return name if surface == "legacy" else f"{op.family} operation={op.operation}"
