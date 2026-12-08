// inspectParentChain against the real procfs ancestry of the test process. An ancestor whose
// namespace links this account may not read (a sandboxed or non-dumpable launcher above the test
// runner) makes the whole ancestry unprovable, and the function refuses rather than return a short
// chain; a test then asserts that refusal instead of the chain.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { inspectParentChain, inspectProcess, ProcessInspectionError, sameProcess } from "../dist/index.js";

/** The ancestry, or the refusal that made it unprovable on this machine. */
function ancestry(options) {
  try {
    return { chain: inspectParentChain(options) };
  } catch (error) {
    assert.ok(error instanceof ProcessInspectionError, String(error));
    return { refusal: error.message };
  }
}

test("inspectParentChain lists this process's real ancestors nearest first, or refuses the whole ancestry", () => {
  const { chain, refusal } = ancestry();
  if (refusal !== undefined) {
    assert.match(refusal, /^(OS process evidence is inaccessible|Ancestor ownership evidence is unavailable)\.$|^Process /);
    return;
  }
  assert.ok(chain.length >= 1);
  assert.equal(chain[0].pid, process.ppid);
  assert.ok(sameProcess(chain[0], inspectProcess(process.ppid)));
  const me = inspectProcess(process.pid);
  let child = me;
  for (const ancestor of chain) {
    assert.equal(child.ppid, ancestor.pid);
    assert.equal(ancestor.bootId, me.bootId);
    assert.equal(ancestor.pidNamespace, me.pidNamespace);
    assert.equal(ancestor.effectiveUid, process.geteuid());
    child = ancestor;
  }
});

test("inspectParentChain refuses an ancestry deeper than its bound instead of returning it short", () => {
  const { chain } = ancestry();
  if (chain === undefined || chain.length < 2) return;
  assert.throws(() => inspectParentChain({ maxDepth: chain.length - 1 }), (error) => {
    return error instanceof ProcessInspectionError && error.message === "Process ancestry exceeds the inspection bound.";
  });
  assert.equal(inspectParentChain({ maxDepth: chain.length }).length, chain.length);
});

test("inspectParentChain rejects a depth that is not a positive integer", () => {
  for (const bad of [0, -1, 1.5, Number.NaN]) assert.throws(() => inspectParentChain({ maxDepth: bad }), RangeError);
});

test("a child process reports the same ancestry outcome as its parent chain, starting at this process", () => {
  const probe = `import { inspectParentChain } from ${JSON.stringify(new URL("../dist/index.js", import.meta.url).href)};`
    + "try { process.stdout.write(String(inspectParentChain()[0].pid)); }"
    + " catch (error) { process.stdout.write(`refused:${error.constructor.name}`); }";
  const run = spawnSync(process.execPath, ["--input-type=module", "-e", probe], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  if (ancestry().refusal !== undefined) {
    assert.equal(run.stdout, "refused:ProcessInspectionError");
  } else {
    assert.equal(Number(run.stdout), process.pid);
  }
});
