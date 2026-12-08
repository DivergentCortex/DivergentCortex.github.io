// Cross-language expectations taken from py/pyidentity/tests/test_parity.py. The Python suite loads
// the MyelinDrite origin modules and compares against them; these are the same inputs with the
// outputs that suite establishes, so the two languages are held to one answer.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PROVIDERS, RETRY_INTERVAL_SECONDS, RETRY_WINDOW_SECONDS } from "../dist/adoption.js";
import { canonicalize } from "../dist/connection.js";
import { REFUSAL_WORDS, TYPE_WORDS } from "../dist/errors.js";
import { digest } from "../dist/resolver.js";
import { IDENTITY_CLAIM_VARIABLES } from "../dist/service-bootstrap.js";

const CANONICALIZE_CASES = [
  ["", ""],
  ["   ", ""],
  ["A::B", "a-b"],
  ["Agent_123", "agent-123"],
  ["---test__agent...name---", "test-agent-name"],
  ["   mixedCASE-with_underscores   ", "mixedcase-with-underscores"],
  ["alpha.beta/gamma:delta", "alpha-beta-gamma-delta"],
  ["---", ""],
  ["seat-fixture-1", "seat-fixture-1"],
  ["UPPER_UNDERSCORES", "upper-underscores"],
];

for (const [input, expected] of CANONICALIZE_CASES) {
  test(`canonicalize(${JSON.stringify(input)}) matches the origin`, () => {
    assert.equal(canonicalize(input), expected);
  });
}

test("digest matches the sha256 hex digests of the origin", () => {
  assert.equal(digest(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  assert.equal(digest("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(digest("a".repeat(64)).length, 64);
});

// The tables and constants tsidentity shares with pyidentity, read from the Python source so the
// two cannot drift apart.
const pythonSource = (name) => readFileSync(new URL(`../../../py/pyidentity/${name}`, import.meta.url), "utf8");

/** The string-to-string entries of the Python dict literal assigned to `name`. */
function pythonTable(source, name) {
  const body = new RegExp(`^${name} = \\{\\n([\\s\\S]*?)^\\}`, "m").exec(source)[1];
  return Object.fromEntries([...body.matchAll(/^\s+"([^"]+)": "(.*)",$/gm)].map((entry) => [entry[1], entry[2]]));
}

test("the refusal sentences match pyidentity", () => {
  const source = pythonSource("errors.py");
  const refusalWords = pythonTable(source, "_REFUSAL_WORDS");
  const typeWords = pythonTable(source, "_TYPE_WORDS");
  assert.ok(Object.keys(refusalWords).length >= 27);
  assert.deepEqual({ ...REFUSAL_WORDS }, refusalWords);
  assert.deepEqual({ ...TYPE_WORDS }, typeWords);
});

test("the adoption retry window, interval and providers match pyidentity", () => {
  const source = pythonSource("adoption.py");
  assert.equal(RETRY_WINDOW_SECONDS, Number(/^_RETRY_WINDOW_SECONDS = ([\d.]+)$/m.exec(source)[1]));
  assert.equal(RETRY_INTERVAL_SECONDS, Number(/^_RETRY_INTERVAL_SECONDS = ([\d.]+)$/m.exec(source)[1]));
  assert.equal(RETRY_WINDOW_SECONDS, 2.0);
  assert.equal(RETRY_INTERVAL_SECONDS, 0.1);
  const providers = /^_PROVIDERS = \(([^)]*)\)$/m.exec(source)[1];
  assert.deepEqual([...PROVIDERS], [...providers.matchAll(/"([^"]+)"/g)].map((match) => match[1]));
});

test("the identity claim variables match pyidentity", () => {
  const source = pythonSource("launcher_claim.py");
  const launcherVariable = /^LAUNCHER_AGENT_VARIABLE = "([^"]+)"$/m.exec(source)[1];
  const tuple = /^IDENTITY_CLAIM_VARIABLES: tuple\[str, \.\.\.\] = \(\n([\s\S]*?)^\)/m.exec(source)[1];
  const expected = [launcherVariable, ...[...tuple.matchAll(/"([^"]+)"/g)].map((match) => match[1])];
  assert.equal(expected.length, 8);
  assert.deepEqual([...IDENTITY_CLAIM_VARIABLES], expected);
});
