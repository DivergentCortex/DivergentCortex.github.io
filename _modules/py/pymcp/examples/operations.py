"""Two sample families; all state is local to one example server."""
import inspect

from pylogger import log
from pymcp import Operation, Registry, params_from_signature


def build_registry() -> Registry:
    state = {"text": ""}

    def echo(text: str = "hello") -> dict[str, str]:
        return {"text": text}

    def store(text: str) -> dict[str, str]:
        log("Storing example in-memory text.", "info")
        state["text"] = text
        log("Stored example in-memory text.", "success")
        return dict(state)

    reg = Registry("demo_")
    for name, family, handler, summary in (
        ("demo_echo", "demo_read", echo, "Return text"),
        ("demo_store", "demo_write", store, "Store text in memory"),
    ):
        params = params_from_signature(inspect.signature(handler))
        reg.add(Operation(
            name=name, family=family, operation=name.removeprefix("demo_"),
            summary=summary, essentials="Text is never persisted.", doc=(
                f"{summary}. Text is never persisted. Store changes only this example process."
            ), params=params, input_schema={
                "type": "object", "properties": {"text": {"type": "string"}},
                "required": [p.name for p in params if p.required], "additionalProperties": False,
            }, invoke=handler, meta={"subsystem": family},
        ))
    return reg
