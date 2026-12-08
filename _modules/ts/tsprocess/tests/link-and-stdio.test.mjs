// Ports of pyprocess inspect_process_link, process-record equality and inspect_stdio_client.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test } from "node:test";
import {
  ProcessInspectionError,
  inspectProcess,
  inspectProcessLink,
  inspectStdioClient,
  isProcessIdentity,
  sameProcess,
} from "../dist/index.js";

const INDEX_URL = new URL("../dist/index.js", import.meta.url).href;

test("inspectProcessLink reads the same birth, parent and owner evidence as inspectProcess", () => {
  const identity = inspectProcess(process.pid);
  const link = inspectProcessLink(process.pid);
  assert.deepEqual(link, {
    pid: identity.pid, startTicks: identity.startTicks, ppid: identity.ppid,
    realUid: identity.realUid, effectiveUid: identity.effectiveUid,
  });
  assert.equal(isProcessIdentity(link), false);
  assert.equal(isProcessIdentity(identity), true);
});

test("inspectProcessLink rejects a non-positive pid and refuses an absent process", () => {
  assert.throws(() => inspectProcessLink(0), RangeError);
  assert.throws(() => inspectProcessLink(-5), RangeError);
  assert.throws(() => inspectProcessLink(1.5), RangeError);
  assert.throws(() => inspectProcessLink(4194304), (error) => {
    assert.ok(error instanceof ProcessInspectionError);
    assert.equal(error.message, "Process relationship evidence is unavailable.");
    return true;
  });
});

test("sameProcess compares every field and never equates an identity with a link", () => {
  const identity = inspectProcess(process.pid);
  const link = inspectProcessLink(process.pid);
  assert.equal(sameProcess(identity, { ...identity }), true);
  assert.equal(sameProcess(link, { ...link }), true);
  assert.equal(sameProcess(identity, { ...identity, startTicks: identity.startTicks + 1 }), false);
  assert.equal(sameProcess(identity, { ...identity, bootId: "other" }), false);
  assert.equal(sameProcess(identity, { ...identity, pidNamespace: "other" }), false);
  assert.equal(sameProcess(link, { ...link, effectiveUid: link.effectiveUid + 1 }), false);
  assert.equal(sameProcess(identity, link), false);
});

function runChild(source, stdio) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ["--input-type=module", "-e", source], { stdio });
    let out = "";
    child.stdout?.on("data", (chunk) => { out += chunk; });
    child.once("close", (code) => resolve({ code, out }));
  });
}

const PROBE = `
  import { inspectStdioClient } from ${JSON.stringify(INDEX_URL)};
  try {
    const client = await inspectStdioClient();
    console.log(JSON.stringify({ host: client.host.pid, chain: client.chain.map((p) => p.pid) }));
  } catch (error) {
    console.log(JSON.stringify({ error: error.constructor.name, message: error.message }));
  }
`;

test("inspectStdioClient attributes inherited pipes to the process that owns both ends", async () => {
  const { out } = await runChild(PROBE, ["pipe", "pipe", "inherit"]);
  const reported = JSON.parse(out);
  assert.equal(reported.host, process.pid);
  assert.equal(reported.chain.at(-1), process.pid);
  assert.ok(reported.chain.length >= 2);
});

test("inspectStdioClient fails closed when stdio has no verified local peer", async () => {
  const { out } = await runChild(PROBE, ["ignore", "pipe", "inherit"]);
  const reported = JSON.parse(out);
  assert.equal(reported.error, "ProcessInspectionError");
  assert.equal(reported.message, "Stdio transport has no verified local peer.");
});

test("inspectStdioClient validates its options", async () => {
  await assert.rejects(inspectStdioClient({ maxDepth: 0 }), RangeError);
  await assert.rejects(inspectStdioClient({ maxDepth: 1.5 }), RangeError);
  await assert.rejects(inspectStdioClient({ parentTransport: "yes" }), TypeError);
});

