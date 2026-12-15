import json
from unittest.mock import patch

from support import LoggedTest, registry, visible

# isort: split
from pymcp import (
    Call,
    family_tools,
    legacy_tools,
    resolve_surface,
    tool_ref,
    translate,
)


class SurfaceTests(LoggedTest):
    def test_surfaces_and_exact_descriptions(self):
        reg = registry()
        legacy = legacy_tools(reg, visible)
        self.assertEqual([tool.name for tool in legacy], ["demo_echo", "demo_store"])
        self.assertEqual(legacy[0].description, reg.get("demo_echo").doc)
        self.assertEqual(legacy[0].input_schema, reg.get("demo_echo").input_schema)
        legacy[0].input_schema["properties"].clear()
        self.assertIn("text", reg.get("demo_echo").input_schema["properties"])
        families = family_tools(reg, {"demo_read": "Reads.", "demo_write": "Writes."}, visible, "demo_read")
        self.assertEqual([tool.name for tool in families], ["demo_read", "demo_write"])
        self.assertEqual(families[0].description,
                         "Reads.\necho(text?): Return text Use text only.\n"
                         "describe(operation): Full documentation and parameters for a visible operation.")
        self.assertEqual(families[0].input_schema["properties"]["operation"]["enum"], ["echo", "describe"])
        self.assertEqual(families[1].input_schema["properties"]["operation"]["enum"], ["store"])
        self.assertEqual(families[0].input_schema["required"], ["operation"])
        self.assertEqual(family_tools(reg, {}, lambda op: False, "demo_read"), [])
        self.assertEqual(tool_ref(reg, "demo_echo", "legacy"), "demo_echo")
        self.assertEqual(tool_ref(reg, "demo_echo", "families"), "demo_read operation=echo")
        with self.assertRaises(ValueError):
            tool_ref(reg, "missing", "families")

    def test_surface_selection_warns_once_per_resolution(self):
        for value, expected in [("", "legacy"), (" LEGACY ", "legacy"), (" Families ", "families")]:
            self.assertEqual(resolve_surface("SURFACE", {"SURFACE": value}), expected)
        self.assertEqual(resolve_surface("SURFACE", {}), "legacy")
        with patch("pymcp.surface.log") as logged:
            self.assertEqual(resolve_surface("SURFACE", {"SURFACE": "bad"}), "legacy")
            logged.assert_called_once()
            self.assertIn("SURFACE", logged.call_args.args[0])
            self.assertIn("bad", logged.call_args.args[0])
            self.assertEqual(logged.call_args.args[1], "warning")


class DispatchTests(LoggedTest):
    def test_translation_preserves_legacy_and_unknown_payloads(self):
        reg = registry()
        for name in ("demo_echo", "demo_hidden", "unknown"):
            for args in (None, [], {"unexpected": True}):
                call = translate(reg, name, args, visible, "demo_read")
                self.assertEqual(call, Call(name, args, None))
                self.assertIs(call.args, args)
        args = {"text": "hello"}
        self.assertEqual(translate(reg, "demo_read", {"operation": "echo", "args": args}, visible),
                         Call("demo_echo", args, "demo_read"))
        self.assertEqual(translate(reg, "demo_read", {"operation": "echo"}, visible).args, {})

    def test_family_rejections_share_visibility(self):
        reg = registry()
        cases = [
            None, [], "text", {}, {"operation": []}, {"operation": "missing"},
            {"operation": "store"}, {"operation": "hidden"},
            {"operation": "echo", "args": None}, {"operation": "echo", "args": []},
            {"operation": "echo", "args": "bad"}, {"operation": "echo", "text": "bad"},
            {"operation": "echo", "args": {"unknown": 1}},
        ]
        for args in cases:
            with self.subTest(args=args):
                result = translate(reg, "demo_read", args, visible, "demo_read")
                self.assertTrue(result.is_error)
                self.assertNotIn("hidden", result.text)
        hidden = translate(reg, "demo_read", {"operation": "describe", "args": {"operation": "echo"}},
                           lambda op: False, "demo_read")
        self.assertTrue(hidden.is_error)

    def test_describe_target_shape_and_enablement(self):
        reg = registry()
        args = {"operation": "describe", "args": {"operation": "store"}}
        result = translate(reg, "demo_read", args, visible, "demo_read")
        self.assertEqual(json.loads(result.text), {
            "name": "demo_store", "family": "demo_write", "operation": "store",
            "doc": reg.get("demo_store").doc,
            "params": [{"name": "text", "required": False, "schema": {"type": "string"}}],
        })
        for family, enabled in (("demo_read", None), ("demo_write", "demo_read")):
            self.assertTrue(translate(reg, family, args, visible, enabled).is_error)
        for target in ("hidden", "missing", "demo_store"):
            result = translate(reg, "demo_read", {"operation": "describe", "args": {"operation": target}},
                               visible, "demo_read")
            self.assertTrue(result.is_error)
            self.assertNotIn("hidden", result.text)
        for payload in ({}, {"operation": 3}, {"operation": "echo", "extra": 1}):
            self.assertTrue(translate(reg, "demo_read", {"operation": "describe", "args": payload},
                                      visible, "demo_read").is_error)
