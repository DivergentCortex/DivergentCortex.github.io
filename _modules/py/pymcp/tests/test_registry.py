# Optional is exercised as a supported input, not used as a production annotation.
# ruff: noqa: UP045
import inspect
from collections.abc import Mapping
from dataclasses import FrozenInstanceError
from types import SimpleNamespace
from typing import Annotated, Any, Literal, Optional

from support import LoggedTest, make_op, registry

# isort: split
# support loads canonical modules before these imports.
from pymcp import Param, Registry, assert_consistent, params_from_signature


class RegistryTests(LoggedTest):
    def test_lookup_order_and_consistency(self):
        reg = registry()
        self.assertEqual(reg.families(), ["demo_read", "demo_write"])
        self.assertEqual([op.operation for op in reg.ops("demo_read")], ["echo", "hidden"])
        self.assertIs(reg.get("demo_echo"), reg.get_op("demo_read", "echo"))
        self.assertIsNone(reg.get("missing"))
        self.assertIsNone(reg.get_op("demo_read", "store"))
        self.assertEqual(reg.ops("missing"), [])
        assert_consistent(reg, ["demo_echo", "demo_store", "demo_hidden"])

    def test_registration_rejections(self):
        reg = registry()
        cases = [
            make_op(), make_op("demo_other", operation="renamed"),
            make_op("demo_describe"), make_op("demo_read", family="other"),
            make_op("demo_other", family="demo_echo"),
            make_op("demo_other", summary="word " * 13),
            make_op("demo_other", essentials="word " * 26),
            make_op("demo_other", summary="two\nlines"),
            make_op("demo_other", params=(Param("x", True, {}), Param("x", False, {}))),
        ]
        for op in cases:
            with self.subTest(op=op.name), self.assertRaises(ValueError):
                reg.add(op)
        with self.assertRaises(FrozenInstanceError):
            reg.get("demo_echo").name = "changed"

    def test_no_prefix_and_schema_drift(self):
        reg = Registry()
        reg.add(make_op("fetch", operation="fetch"))
        self.assertEqual(reg.problems(), [])
        with self.assertRaises(AssertionError):
            assert_consistent(reg, ["missing"])
        with self.assertRaises(AssertionError):
            assert_consistent(reg, ["fetch", "fetch"])
        bad = Registry()
        bad.add(make_op("bad", operation="bad", input_schema={"properties": {}, "required": ["x"]}))
        self.assertEqual(len(bad.problems()), 2)

    def test_annotation_table(self):
        table = [
            (str, {"type": "string"}), (int, {"type": "integer"}),
            (float, {"type": "number"}), (bool, {"type": "boolean"}),
            (list[int], {"type": "array", "items": {"type": "integer"}}),
            (tuple[str, ...], {"type": "array", "items": {"type": "string"}}),
            (set[bool], {"type": "array", "items": {"type": "boolean"}}),
            (dict, {"type": "object"}), (dict[str, int], {"type": "object"}),
            (Mapping, {"type": "object"}), (Mapping[str, int], {"type": "object"}),
            (Literal["x", "y"], {"enum": ["x", "y"]}),
            (int | None, {"type": "integer"}), (Optional[str], {"type": "string"}),
            (Annotated[int, SimpleNamespace(description="Count")],
             {"type": "integer", "description": "Count"}),
            (Any, {}), (object, {}), ("str", {}), (int | str, {}),
            (inspect.Parameter.empty, {}), (tuple[int, str], {}),
        ]
        for annotation, expected in table:
            with self.subTest(annotation=annotation):
                param = inspect.Parameter("value", inspect.Parameter.KEYWORD_ONLY, annotation=annotation)
                self.assertEqual(params_from_signature(inspect.Signature([param])),
                                 (Param("value", True, expected),))

    def test_binding_kinds_defaults_and_receiver(self):
        def method(self, cls, value: str, *, count: int = 3):
            pass
        self.assertEqual(params_from_signature(inspect.signature(method)),
                         (Param("value", True, {"type": "string"}),
                          Param("count", False, {"type": "integer"})))
        for kind in (inspect.Parameter.POSITIONAL_ONLY,
                     inspect.Parameter.VAR_POSITIONAL, inspect.Parameter.VAR_KEYWORD):
            with self.subTest(kind=kind), self.assertRaises(ValueError):
                params_from_signature(inspect.Signature([inspect.Parameter("value", kind)]))
