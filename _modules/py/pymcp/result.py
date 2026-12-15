"""SDK-independent result values and optional keyword-only execution."""
import inspect
import json
import sys
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import Any

from pylogger import log

from .registry import Operation


@dataclass(frozen=True)
class Result:
    text: str
    is_error: bool = False
    meta: Mapping[str, Any] | None = None


def ok(value: str | Mapping | Sequence) -> Result:
    return Result(value if isinstance(value, str) else json.dumps(value))


def error(message: str, subsystem: str = "server") -> Result:
    log(f"{subsystem}: {message}", "error")
    sys.stderr.write(f"{subsystem}: {message}\n")
    return Result(message, is_error=True)


async def run(op: Operation, args: dict) -> Result:
    try:
        if not isinstance(args, dict):
            raise TypeError(f"{op.name}: args must be an object; use declared parameters.")
        declared = {param.name for param in op.params}
        unknown = set(args) - declared
        missing = {param.name for param in op.params if param.required} - set(args)
        if unknown:
            raise ValueError(f"{op.name}: undeclared arguments {sorted(unknown, key=str)}; "
                             f"use {sorted(declared)}.")
        if missing:
            raise ValueError(f"{op.name}: missing required arguments {sorted(missing)}; supply them in args.")
        value = op.invoke(**args)
        if inspect.isawaitable(value):
            value = await value
        return value if isinstance(value, Result) else ok(value)
    except Exception as exc:  # noqa: BLE001 - the contract converts handler exceptions to Result
        return error(f"{op.name} failed: {exc}", op.meta.get("subsystem", "server"))
