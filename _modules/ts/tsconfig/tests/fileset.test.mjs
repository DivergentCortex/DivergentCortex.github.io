import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, utimesSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initLog } from "../../tslogger/dist/index.js";
import { createConfigFileSet, ConfigFileError } from "../dist/index.js";

const base = mkdtempSync(join(tmpdir(), "tsconfig-fileset-"));
initLog(join(base, "fileset.log"), false, "default", { level: "debug" });
let counter = 0;

function fixture(files = { "a.json": '{"a":1}', "sub/b.json": '{"b":2}' }) {
  const root = join(base, `case-${counter++}`);
  mkdirSync(join(root, "sub"), { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text);
  return root;
}
function touch(root, name, text, seconds) {
  writeFileSync(join(root, name), text);
  utimesSync(join(root, name), seconds, seconds);
}
const assemble = files => ({ a: files.get("a.json").a, b: files.get("sub/b.json").b });

test("first load publishes a frozen snapshot and a hit returns the same object", () => {
  const root = fixture();
  let calls = 0;
  const set = createConfigFileSet({ root, files: ["sub/b.json", "a.json"], assemble: f => (calls++, assemble(f)) });
  assert.equal(set.current(), undefined);
  const first = set.load();
  assert.deepEqual(first.value, { a: 1, b: 2 });
  assert.ok(Object.isFrozen(first));
  assert.equal(set.load(), first);
  assert.equal(calls, 1);
  assert.equal(set.current(), first);
});

test("signature is sorted [name, mtimeMs, size] regardless of declared order", () => {
  const root = fixture();
  const one = createConfigFileSet({ root, files: ["a.json", "sub/b.json"], assemble }).load();
  const two = createConfigFileSet({ root, files: ["sub/b.json", "a.json"], assemble }).load();
  assert.equal(one.signature, two.signature);
  const parsed = JSON.parse(one.signature);
  assert.deepEqual(parsed.map(t => t[0]), ["a.json", "sub/b.json"]);
  assert.equal(parsed[0][2], '{"a":1}'.length);
});

test("a changed file is detected and a new snapshot published", () => {
  const root = fixture();
  const set = createConfigFileSet({ root, files: ["a.json", "sub/b.json"], assemble });
  const first = set.load();
  touch(root, "a.json", '{"a":11}', 1_800_000_000);
  const second = set.load();
  assert.notEqual(second, first);
  assert.equal(second.value.a, 11);
  assert.equal(set.current(), second);
});

test("same path, mtime and size is not detected (documented metadata limit)", () => {
  const root = fixture();
  touch(root, "a.json", '{"a":1}', 1_800_000_100);
  const set = createConfigFileSet({ root, files: ["a.json", "sub/b.json"], assemble });
  const first = set.load();
  touch(root, "a.json", '{"a":9}', 1_800_000_100);
  assert.equal(set.load(), first);
  assert.equal(set.load().value.a, 1);
});

for (const [label, mutate, pattern] of [
  ["malformed JSON", root => touch(root, "a.json", '{"a":', 1_800_000_200), /malformed/],
  ["non-object JSON", root => touch(root, "a.json", "[1]", 1_800_000_201), /JSON object/],
  ["missing file", root => rmSync(join(root, "a.json")), /ENOENT/],
  ["assemble rejection", root => touch(root, "a.json", '{"a":-1}', 1_800_000_202), /rejected/],
]) {
  test(`${label} fails closed and keeps the last good snapshot`, () => {
    const root = fixture();
    const set = createConfigFileSet({
      root, files: ["a.json", "sub/b.json"],
      assemble: f => { if (f.get("a.json").a < 0) throw new Error("rejected"); return assemble(f); },
    });
    const good = set.load();
    mutate(root);
    assert.throws(() => set.load(), pattern);
    assert.equal(set.current(), good);
    touch(root, "a.json", '{"a":5}', 1_800_000_300);
    assert.equal(set.load().value.a, 5);
  });
}

test("failure before any good load leaves current() undefined", () => {
  const root = fixture({ "a.json": "nope", "sub/b.json": "{}" });
  const set = createConfigFileSet({ root, files: ["a.json", "sub/b.json"], assemble });
  assert.throws(() => set.load(), /malformed/);
  assert.equal(set.current(), undefined);
});

test("tree change during assembly aborts the publish and the same instance keeps its good snapshot", () => {
  const root = fixture();
  let mutate = false;
  const set = createConfigFileSet({
    root, files: ["a.json", "sub/b.json"],
    assemble: f => { const v = assemble(f); if (mutate) touch(root, "sub/b.json", '{"b":99}', 1_800_000_401); return v; },
  });
  const good = set.load();
  touch(root, "a.json", '{"a":2}', 1_800_000_400);
  mutate = true;
  assert.throws(() => set.load(), /changed during load/);
  assert.equal(set.current(), good);
  assert.equal(set.current().value.a, 1);
  mutate = false;
  assert.equal(set.load().value.b, 99);
});

test("failure records carry phase, file and error type without config content", () => {
  const root = fixture({ "a.json": '{"secret-marker-2754":', "sub/b.json": "{}" });
  const set = createConfigFileSet({ root, files: ["a.json", "sub/b.json"], assemble });
  assert.throws(() => set.load(), error => {
    assert.ok(error instanceof ConfigFileError);
    assert.ok(error instanceof TypeError);
    assert.equal(error.file, "a.json");
    assert.equal(error.causeType, "SyntaxError");
    assert.equal(error.causeCode, "SyntaxError");
    assert.ok(!error.message.includes("secret-marker-2754") && error.cause === undefined);
    return true;
  });
  const text = readdirSync(base).filter(n => n.startsWith("fileset") && n.endsWith(".log")).map(n => readFileSync(join(base, n), "utf8")).join("");
  assert.match(text, /load failed; last good retained=false: .*phase=read, file=a\.json, type=ConfigFileError, code=ConfigFileError, causeType=SyntaxError, causeCode=SyntaxError/);
  assert.match(text, /Reading config file: .*file=a\.json/);
  assert.match(text, /load starting/);
  assert.ok(!text.includes("secret-marker-2754"));
});

test("a non-object file records its shape cause and a trailing-separator root is accepted", () => {
  const root = fixture({ "a.json": "[1]", "sub/b.json": "{}" });
  const set = createConfigFileSet({ root: `${root}/`, files: ["a.json", "sub/b.json"], assemble });
  assert.throws(() => set.load(), error => error instanceof ConfigFileError && error.causeType === "JsonShape" && error.causeCode === "NOT_OBJECT");
  touch(root, "a.json", '{"a":3}', 1_800_000_500);
  assert.equal(set.load().value.a, 3);
});

test("file names with dot segments normalize and escapes are rejected", () => {
  const root = fixture();
  const set = createConfigFileSet({ root, files: ["./sub//b.json", ".\\a.json"], assemble: f => f.size });
  assert.equal(set.load().value, 2);
  assert.throws(() => createConfigFileSet({ root, files: ["sub/../../x.json"], assemble }), RangeError);
  assert.throws(() => createConfigFileSet({ root, files: ["C:/x.json"], assemble }), RangeError);
  assert.throws(() => createConfigFileSet({ root, files: ["."], assemble }), RangeError);
});

test("assemble may not re-enter load", () => {
  const root = fixture();
  let set;
  set = createConfigFileSet({ root, files: ["a.json", "sub/b.json"], assemble: () => set.load() });
  assert.throws(() => set.load(), /re-entrant/);
  assert.equal(set.current(), undefined);
});

test("invalid construction is rejected", () => {
  const root = fixture();
  const ok = { root, files: ["a.json"], assemble };
  assert.throws(() => createConfigFileSet({ ...ok, root: "relative/dir" }), RangeError);
  assert.throws(() => createConfigFileSet({ ...ok, root: "" }), TypeError);
  assert.throws(() => createConfigFileSet({ ...ok, files: [] }), TypeError);
  assert.throws(() => createConfigFileSet({ ...ok, files: ["a.json", "./a.json"] }), /Duplicate/);
  assert.throws(() => createConfigFileSet({ ...ok, files: ["../x.json"] }), RangeError);
  assert.throws(() => createConfigFileSet({ ...ok, files: ["/etc/x.json"] }), RangeError);
  assert.throws(() => createConfigFileSet({ ...ok, files: [5] }), TypeError);
  assert.throws(() => createConfigFileSet({ ...ok, assemble: undefined }), TypeError);
});
