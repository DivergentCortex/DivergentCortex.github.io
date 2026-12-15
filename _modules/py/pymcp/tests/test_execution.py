import asyncio
import io
import json
from contextlib import redirect_stderr
from pathlib import Path

from support import LoggedTest, make_op, registry, visible

# isort: split
from pymcp import (
    Result,
    assert_equivalent,
    assert_no_cross_family_imports,
    error,
    ok,
    run,
    translate,
)


class ExecutionTests(LoggedTest):
    def test_results_and_file_error_logging(self):
        self.assertEqual(ok("plain"), Result("plain"))
        self.assertEqual(json.loads(ok({"x": [1]}).text), {"x": [1]})
        self.assertEqual(json.loads(ok([1, 2]).text), [1, 2])
        stderr = io.StringIO()
        with redirect_stderr(stderr):
            result = error("Operation blocked; supply a declared name.", "tests")
        self.assertTrue(result.is_error)
        self.assertIn("tests:", stderr.getvalue())
        logs = list(Path(self.temp.name).glob("tests_*.log"))
        self.assertEqual(len(logs), 1)
        self.assertIn("Operation blocked", logs[0].read_text())

    def test_defaults_keyword_binding_async_and_passthrough(self):
        self.assertEqual(json.loads(asyncio.run(run(make_op(), {})).text), {"text": "default"})
        async def handler(*, text: str):
            return Result(text, meta={"identity": "kept"})
        op = make_op(invoke=handler)
        expected = Result("value", meta={"identity": "kept"})
        self.assertEqual(asyncio.run(run(op, {"text": "value"})), expected)
        def returns_awaitable(text="value"):
            return handler(text=text)
        self.assertEqual(asyncio.run(run(make_op(invoke=returns_awaitable), {})), expected)

    def test_argument_and_handler_errors(self):
        called = []
        def handler(*, text: str):
            called.append(text)
            raise RuntimeError("handler failure")
        op = make_op(invoke=handler)
        for args in ({}, {"unknown": 1}, [], None):
            with self.subTest(args=args):
                self.assertTrue(asyncio.run(run(op, args)).is_error)
        self.assertEqual(called, [])
        result = asyncio.run(run(op, {"text": "value"}))
        self.assertTrue(result.is_error)
        self.assertIn("handler failure", result.text)
        self.assertEqual(called, ["value"])

    def test_equivalence_and_existing_pipeline_order(self):
        reg = registry()
        traces = []
        async def pipeline(name, args):
            call = translate(reg, name, args, visible, "demo_read")
            if isinstance(call, Result):
                return call
            op = reg.get(call.name)
            trace = [("enabled", call.name), ("authorize", call.name),
                     ("gate", call.name), ("backup", call.name),
                     ("ledger", call.name), ("log", op.meta["subsystem"])]
            result = await run(op, call.args)
            traces.append((trace, result))
            return result
        asyncio.run(assert_equivalent(reg, pipeline, pipeline, [("demo_echo", {}), ("demo_store", {"text": "x"})]))
        self.assertEqual(traces[0], traces[1])
        self.assertEqual(traces[2], traces[3])
        self.assertEqual([step[0] for step in traces[2][0]],
                         ["enabled", "authorize", "gate", "backup", "ledger", "log"])

    def test_equivalence_recursive_ignored_keys_failure_and_args_isolation(self):
        reg = registry()
        args = {"nested": []}
        async def legacy(name, payload):
            payload["nested"].append("mutated")
            return {"data": [{"value": 1, "time": 1}], "time": 1}
        async def family(name, payload):
            self.assertEqual(payload["args"], args)
            return {"data": [{"value": 1, "time": 2}], "time": 3}
        asyncio.run(assert_equivalent(reg, legacy, family, [("demo_echo", args)], ["time"]))
        self.assertEqual(args, {"nested": []})
        with self.assertRaises(AssertionError):
            asyncio.run(assert_equivalent(reg, legacy, family, [("demo_echo", args)]))
        with self.assertRaises(AssertionError):
            asyncio.run(assert_equivalent(reg, legacy, family, [("unknown", {})]))


class ImportBoundaryTests(LoggedTest):
    def test_absolute_and_relative_sibling_imports(self):
        root = Path(self.temp.name)
        for family in ("read", "write"):
            (root / family).mkdir()
            (root / family / "__init__.py").write_text("")
        source = root / "read" / "operation.py"
        source.write_text("from . import local\nimport json\n")
        assert_no_cross_family_imports(root)
        for text in ("import write.operation", "from write import operation",
                     "from ..write import operation", "from .. import write"):
            source.write_text(text)
            with self.subTest(text=text), self.assertRaises(AssertionError):
                assert_no_cross_family_imports(root)
