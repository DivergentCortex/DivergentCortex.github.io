"""Operation identities and Python signature adaptation."""
import inspect
import types
from collections.abc import Callable, Mapping
from dataclasses import dataclass, field
from typing import Annotated, Any, Literal, Union, get_args, get_origin


@dataclass(frozen=True)
class Param:
    name: str
    required: bool
    schema: dict


@dataclass(frozen=True)
class Operation:
    name: str
    family: str
    operation: str
    summary: str
    essentials: str
    doc: str
    params: tuple[Param, ...]
    input_schema: dict
    invoke: Callable
    meta: Mapping[str, Any] = field(default_factory=dict)


class Registry:
    def __init__(self, prefix: str = "") -> None:
        self.prefix = prefix
        self._entries: dict[str, Operation] = {}

    def add(self, op: Operation) -> None:
        if op.name in self._entries:
            raise ValueError(f"Duplicate tool name: {op.name}")
        expected = op.name.removeprefix(self.prefix)
        if not expected or op.operation != expected:
            raise ValueError(f"{op.name}: operation must be {expected!r}")
        if not op.family or not op.name:
            raise ValueError("Tool name and family must be nonempty.")
        if op.operation == "describe":
            raise ValueError("describe is reserved for family inspection.")
        if op.name == op.family or op.name in self.families():
            raise ValueError(f"Tool/family name collision: {op.name}")
        if op.family in self._entries:
            raise ValueError(f"Tool/family name collision: {op.family}")
        if any(other.operation == op.operation for other in self._entries.values()):
            raise ValueError(f"Duplicate operation name: {op.operation}")
        if "\n" in op.summary or len(op.summary.split()) > 12:
            raise ValueError(f"{op.name}: summary must be one line, at most 12 words.")
        if "\n" in op.essentials or len(op.essentials.split()) > 25:
            raise ValueError(f"{op.name}: essentials must be one line, at most 25 words.")
        names = [param.name for param in op.params]
        if len(set(names)) != len(names):
            raise ValueError(f"{op.name}: duplicate parameter names.")
        if not callable(op.invoke):
            raise TypeError(f"{op.name}: invoke must be callable.")
        self._entries[op.name] = op

    def get(self, name: str) -> Operation | None:
        return self._entries.get(name)

    def get_op(self, family: str, operation: str) -> Operation | None:
        return next((op for op in self.ops(family) if op.operation == operation), None)

    def families(self) -> list[str]:
        return list(dict.fromkeys(op.family for op in self._entries.values()))

    def ops(self, family: str) -> list[Operation]:
        return [op for op in self._entries.values() if op.family == family]

    def problems(self) -> list[str]:
        problems = []
        for op in self._entries.values():
            params = {param.name: param for param in op.params}
            properties = op.input_schema.get("properties", {})
            required = set(op.input_schema.get("required", []))
            if set(params) != set(properties):
                problems.append(f"{op.name}: params and schema properties differ")
            if required != {name for name, param in params.items() if param.required}:
                problems.append(f"{op.name}: required params and schema differ")
            if self.get_op(op.family, op.operation) is not op:
                problems.append(f"{op.name}: family lookup differs")
        return problems


def _annotation_schema(annotation: Any) -> dict:
    origin = get_origin(annotation)
    args = get_args(annotation)
    if origin is Annotated:
        schema = _annotation_schema(args[0])
        for metadata in args[1:]:
            description = getattr(metadata, "description", None)
            if isinstance(description, str):
                schema["description"] = description
        return schema
    if origin in (Union, types.UnionType):
        non_null = [arg for arg in args if arg is not type(None)]
        if len(non_null) == 1 and len(non_null) != len(args):
            return _annotation_schema(non_null[0])
        return {}
    if origin is Literal:
        return {"enum": list(args)}
    if annotation is str:
        return {"type": "string"}
    if annotation is int:
        return {"type": "integer"}
    if annotation is float:
        return {"type": "number"}
    if annotation is bool:
        return {"type": "boolean"}
    if annotation in (dict, Mapping) or origin in (dict, Mapping):
        return {"type": "object"}
    if origin in (list, set) and len(args) == 1:
        return {"type": "array", "items": _annotation_schema(args[0])}
    if origin is tuple and len(args) == 2 and args[1] is Ellipsis:
        return {"type": "array", "items": _annotation_schema(args[0])}
    return {}


def params_from_signature(sig: inspect.Signature) -> tuple[Param, ...]:
    params = []
    for param in sig.parameters.values():
        if param.name in ("self", "cls"):
            continue
        if param.kind in (param.POSITIONAL_ONLY, param.VAR_POSITIONAL, param.VAR_KEYWORD):
            raise ValueError(f"{param.name}: family arguments must bind by keyword.")
        params.append(Param(
            param.name,
            param.default is inspect.Parameter.empty,
            _annotation_schema(param.annotation),
        ))
    return tuple(params)
