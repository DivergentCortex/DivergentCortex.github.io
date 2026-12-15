import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { realPathIfPresent, resolvePath, joinPath } from "../ts/tspaths/dist/index.js";
import { requireAbsolutePath, requireAbsolutePaths } from "../ts/tsvalidate/dist/index.js";

test("realPathIfPresent resolves existing files, directories and symlinks", () => {
  const root = mkdtempSync(joinPath(tmpdir(), "modules-3162-"));
  const target = joinPath(root, "target");
  mkdirSync(target);
  const file = joinPath(target, "sample.txt");
  writeFileSync(file, "fixture");
  const link = joinPath(root, "linked");
  symlinkSync(target, link, "dir");
  assert.equal(realPathIfPresent(target), realpathSync(target));
  assert.equal(realPathIfPresent(file), realpathSync(file));
  assert.equal(realPathIfPresent(link), realpathSync(target));
  assert.equal(realPathIfPresent(joinPath(link, "sample.txt")), realpathSync(file));
  const absent = joinPath(link, "absent");
  assert.equal(realPathIfPresent(absent), resolvePath(absent));
  assert.equal(realPathIfPresent(joinPath(file, "child")), resolvePath(file, "child"));
  assert.equal(realPathIfPresent("modules-3162-not-present"), resolvePath("modules-3162-not-present"));
  const dangling = joinPath(root, "dangling");
  symlinkSync(joinPath(root, "not-present"), dangling);
  assert.equal(realPathIfPresent(dangling), resolvePath(dangling));
  const loop = joinPath(root, "loop");
  symlinkSync("loop", loop);
  assert.throws(() => realPathIfPresent(loop), { code: "ELOOP" });
});

test("realPathIfPresent rejects nontext and empty input without coercion", () => {
  for (const value of ["", null, undefined, 0, false, {}, [], Symbol("path")]) {
    assert.throws(() => realPathIfPresent(value), TypeError);
  }
  assert.throws(() => realPathIfPresent("bad\0path"), TypeError);
});

test("scalar absolute validation preserves spelling without disk checks", () => {
  const value = resolvePath("modules-3162-absent") + "/../literal ";
  assert.equal(requireAbsolutePath(value, "root"), value);
  for (const invalid of ["", " ", ".", "../relative", "relative", null, undefined, 7, false, {}, []]) {
    assert.throws(() => requireAbsolutePath(invalid, "projectRoot"), {
      name: "TypeError", message: /projectRoot/,
    });
  }
});

test("non-empty absolute arrays retain identity, including frozen arrays", () => {
  const paths = Object.freeze([resolvePath("one"), resolvePath("two")]);
  assert.equal(requireAbsolutePaths(paths, "allowed"), paths);
  assert.throws(() => requireAbsolutePaths([paths[0], "relative"], "allowed"), {
    name: "TypeError", message: "allowed[1] must be a non-empty absolute path.",
  });
  for (const invalid of [[], "", null, undefined, {}, [""], ["relative"], [null],
    [resolvePath("valid"), "../bad"], new Array(1)]) {
    assert.throws(() => requireAbsolutePaths(invalid, "allowed"), {
      name: "TypeError", message: /allowed/,
    });
  }
});

test("plain ESM entries publish the requested named functions", () => {
  assert.equal(typeof realPathIfPresent, "function");
  assert.equal(typeof requireAbsolutePath, "function");
  assert.equal(typeof requireAbsolutePaths, "function");
});
