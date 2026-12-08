import assert from "node:assert/strict";
import test from "node:test";
import { buildRegistry } from "../dist/examples/operations.js";
import { TEST_LOG } from "../dist/examples/paths.js";
import { Result, familyTools, translate } from "../dist/index.js";
import { initLog } from "../../tslogger/dist/index.js";

initLog(TEST_LOG);
const reg = buildRegistry();
const hidden = { ...reg.get("demo_echo"), name: "demo_hidden", operation: "hidden" };
reg.add(hidden);
const visible = op => op.operation !== "hidden";

test("family calls reject undeclared and malformed args", () => {
  const result = translate(reg, "demo_read", { operation: "echo", args: { extra: 1 } }, visible, "demo_read");
  assert.ok(result instanceof Result && result.isError);
  assert.match(result.text, /undeclared arguments/);
  for (const args of [null, [], {}, { operation: "echo", args: null }, { operation: "echo", args: [] }]) {
    const rejected = translate(reg, "demo_read", args, visible, "demo_read");
    assert.ok(rejected instanceof Result && rejected.isError);
  }
});

test("visibility is identical for discovery and family translation", () => {
  const listing = familyTools(reg, { demo_read: "Reads.", demo_write: "Writes." }, visible, "demo_read");
  assert.deepEqual(listing[0].inputSchema.properties.operation.enum, ["echo", "describe"]);
  const blocked = translate(reg, "demo_read", { operation: "hidden" }, visible, "demo_read");
  const unknown = translate(reg, "demo_read", { operation: "missing" }, visible, "demo_read");
  assert.deepEqual(blocked, unknown);
  assert.ok(blocked instanceof Result && blocked.isError);
});

test("describe cannot reveal hidden operations or legacy target names", () => {
  const hiddenResult = translate(reg, "demo_read", {
    operation: "describe", args: { operation: "hidden" },
  }, visible, "demo_read");
  const unknown = translate(reg, "demo_read", {
    operation: "describe", args: { operation: "missing" },
  }, visible, "demo_read");
  assert.deepEqual(hiddenResult, unknown);
  assert.ok(hiddenResult instanceof Result && hiddenResult.isError);
  assert.doesNotMatch(hiddenResult.text, /hidden/);
  const described = translate(reg, "demo_read", {
    operation: "describe", args: { operation: "store" },
  }, visible, "demo_read");
  assert.ok(described instanceof Result && !described.isError);
  assert.equal(JSON.parse(described.text).name, "demo_store");
});
