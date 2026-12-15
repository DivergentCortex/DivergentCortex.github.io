"""Translate family envelopes before the server's existing control pipeline."""
from collections.abc import Callable
from dataclasses import asdict, dataclass

from .registry import Operation, Registry
from .result import Result, error, ok


@dataclass(frozen=True)
class Call:
    name: str
    args: dict
    via_family: str | None


def translate(reg: Registry, tool_name: str, arguments: object,
              visible: Callable[[Operation], bool],
              describe_family: str | None = None) -> Call | Result:
    if reg.get(tool_name) is not None or tool_name not in reg.families():
        return Call(tool_name, arguments, None)
    ops = [op for op in reg.ops(tool_name) if visible(op)]
    allowed = [op.operation for op in ops]
    if ops and tool_name == describe_family:
        allowed.append("describe")
    if not isinstance(arguments, dict):
        return error(f"{tool_name}: family arguments must be an object with operation and optional args.")
    if set(arguments) - {"operation", "args"}:
        return error(f"{tool_name}: only operation and args are allowed; put handler parameters in args.")
    operation = arguments.get("operation")
    if not isinstance(operation, str) or operation not in allowed:
        return error(f"{tool_name}: unknown operation; choose one of {allowed}.")
    args = arguments.get("args", {})
    if not isinstance(args, dict):
        return error(f"{tool_name}: args must be an object; omit it for no arguments.")
    if operation == "describe":
        if set(args) != {"operation"} or not isinstance(args["operation"], str):
            return error("describe: supply args with only a string operation name.")
        targets = [
            op for family in reg.families() for op in reg.ops(family) if visible(op)
        ]
        target = next((op for op in targets if op.operation == args["operation"]), None)
        if target is None:
            return error(f"describe: unknown operation; choose one of {[op.operation for op in targets]}.")
        return ok({
            "name": target.name, "family": target.family, "operation": target.operation,
            "doc": target.doc, "params": [asdict(param) for param in target.params],
        })
    op = reg.get_op(tool_name, operation)
    declared = {param.name for param in op.params}
    unknown = set(args) - declared
    if unknown:
        return error(f"{tool_name} operation={operation}: undeclared arguments "
                     f"{sorted(unknown, key=str)}; use {sorted(declared)}.")
    return Call(op.name, args, tool_name)
