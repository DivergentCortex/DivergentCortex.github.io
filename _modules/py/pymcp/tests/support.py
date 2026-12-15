"""Shared operation fixtures and file-logger lifetime for regression tests."""
import inspect
import tempfile
import unittest

from pylogger import close_log, init_log
from pymcp import Operation, Registry, params_from_signature
from pypaths import join_path


def echo(text: str = "default"):
    return {"text": text}


def make_op(name="demo_echo", family="demo_read", invoke=echo, **overrides):
    params = params_from_signature(inspect.signature(invoke))
    values = {
        "name": name, "family": family, "operation": name.removeprefix("demo_"),
        "summary": "Return text", "essentials": "Use text only.",
        "doc": "Full verbatim documentation.\nSecond line.",
        "params": params, "input_schema": {
            "type": "object", "properties": {p.name: p.schema for p in params},
            "required": [p.name for p in params if p.required], "additionalProperties": False,
        }, "invoke": invoke, "meta": {"subsystem": "tests"},
    }
    values.update(overrides)
    return Operation(**values)


def registry():
    reg = Registry("demo_")
    reg.add(make_op())
    reg.add(make_op("demo_store", "demo_write", summary="Store text"))
    reg.add(make_op("demo_hidden", "demo_read"))
    return reg


def visible(op):
    return op.operation != "hidden"


class LoggedTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        init_log(join_path(self.temp.name, "tests.log"))
        self.addCleanup(close_log)
