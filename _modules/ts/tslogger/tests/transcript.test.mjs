import assert from "node:assert/strict";
import { test } from "node:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import {
  configureLogging, currentTranscript, initLog, log, runWithTranscript, transcriptSink,
} from "../dist/index.js";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-transcript-"));
initLog(path.join(root, "transcript.log"));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const token = "ghp_" + "A".repeat(24);

test("overlapping executions each keep only their own records", async () => {
  configureLogging({ sinks: [transcriptSink] });
  try {
    const execution = (name, pause) => runWithTranscript(async transcript => {
      log(`${name}-one`);
      await delay(pause);
      log(`${name}-two`, "warning");
      await delay(pause);
      log(`${name}-three`, "error");
      return transcript;
    });
    const [first, second] = await Promise.all([execution("first", 8), execution("second", 3)]);
    assert.deepEqual(first.records().map(record => record.message), ["first-one", "first-two", "first-three"]);
    assert.deepEqual(second.records().map(record => record.message), ["second-one", "second-two", "second-three"]);
    assert.equal(first.toText().split("\n").length, 3);
    assert.ok(first.toText().includes("WARNING: first-two"));
    assert.ok(!first.toText().includes("second"));
  } finally {
    configureLogging({});
  }
});

test("nothing is kept outside a scope, and the primary file write is unchanged", () => {
  configureLogging({ sinks: [transcriptSink] });
  try {
    assert.equal(currentTranscript(), undefined);
    assert.doesNotThrow(() => log("outside-any-scope"));
    let inside;
    runWithTranscript(transcript => {
      inside = currentTranscript();
      assert.equal(inside, transcript);
      log("inside-scope");
    });
    assert.equal(inside.records().length, 1);
    assert.equal(currentTranscript(), undefined);
  } finally {
    configureLogging({});
  }
  const files = fs.readdirSync(root).filter(name => name.endsWith(".log"));
  const content = files.map(name => fs.readFileSync(path.join(root, name), "utf8")).join("");
  assert.ok(content.includes("outside-any-scope") && content.includes("inside-scope"));
});

test("the exported transcript is redacted, data included", () => {
  configureLogging({ sinks: [transcriptSink] });
  try {
    runWithTranscript(transcript => {
      log(`token in message ${token}`);
      log("structured", "info", { data: { header: `Bearer ${"b".repeat(30)}`, nested: { value: token }, count: 3 } });
      const text = transcript.toText();
      const lines = transcript.toJsonLines();
      assert.ok(!text.includes(token) && !lines.includes(token));
      assert.ok(!lines.includes("b".repeat(30)));
      const parsed = lines.split("\n").map(line => JSON.parse(line));
      assert.equal(parsed.length, 2);
      assert.equal(parsed[1].data.count, 3);
      assert.equal(parsed[1].data.nested.value, "[REDACTED]");
    });
  } finally {
    configureLogging({});
  }
});

test("data that cannot be serialized exports as a marker instead of throwing", () => {
  configureLogging({ sinks: [transcriptSink] });
  try {
    runWithTranscript(transcript => {
      const circular = {};
      circular.self = circular;
      log("circular", "info", { data: circular });
      const [entry] = transcript.toJsonLines().split("\n").map(line => JSON.parse(line));
      assert.equal(entry.data, "[unserializable]");
    });
  } finally {
    configureLogging({});
  }
});

test("the buffer is bounded, counts evictions and hands out frozen copies", () => {
  configureLogging({ sinks: [transcriptSink] });
  try {
    runWithTranscript(transcript => {
      for (let n = 1; n <= 5; n++) log(`entry-${n}`);
      assert.deepEqual(transcript.records().map(record => record.message), ["entry-3", "entry-4", "entry-5"]);
      assert.equal(transcript.dropped(), 2);
      const copy = transcript.records();
      assert.ok(Object.isFrozen(copy));
      log("entry-6");
      assert.equal(copy.length, 3, "an exported copy does not change afterwards");
    }, { maxRecords: 3 });
  } finally {
    configureLogging({});
  }
  assert.throws(() => runWithTranscript(() => undefined, { maxRecords: 0 }), RangeError);
  assert.throws(() => runWithTranscript(() => undefined, { maxRecords: 1.5 }), RangeError);
});
