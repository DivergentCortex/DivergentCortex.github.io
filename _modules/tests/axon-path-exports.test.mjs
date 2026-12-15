import assert from "node:assert/strict";
import { mkdtemp, writeFile, mkdir, symlink, stat, realpath } from "node:fs/promises";
import { tmpdir, homedir } from "node:os";
import * as path from "node:path";
import test from "node:test";

import * as api from "../.candidate-3187/dist/index.js";

test("native names preserve filename spelling and basename/extname semantics", () => {
  for (const value of ["", ".", "..", "/", "a/b.tar.gz", "a/.bashrc", "a/b/", "a/b/.", " padded .txt ", "a\\b.txt", "a.", "a/..hidden"]) {
    assert.equal(api.fileStem(value), path.basename(value, path.extname(value)));
    assert.equal(api.extname(value), path.extname(value));
    assert.equal(api.parentDir(value), path.dirname(value));
    assert.equal(api.isAbsolute(value), path.isAbsolute(value));
  }
  assert.equal(api.pathSeparator, path.sep);
  assert.equal(api.homeDir(), homedir());
  assert.equal(api.relativePath("a/b", "a/c"), path.relative("a/b", "a/c"));
  assert.equal(api.relativePath("", ""), "");
});

test("isWithinPath includes equality and bounded descendants, not prefixes or escapes", () => {
  const root = path.resolve("repo");
  for (const candidate of [root, root + path.sep, path.join(root, "child"), path.join(root, "..child"), path.join(root, "a", "..", "b")]) {
    assert.equal(api.isWithinPath(root, candidate), true, candidate);
  }
  for (const candidate of [root + "-sibling", path.dirname(root), path.join(root, "..", "outside")]) {
    assert.equal(api.isWithinPath(root, candidate), false, candidate);
  }
  assert.equal(api.isWithinPath(".", "."), true);
  assert.equal(api.isWithinPath("", ""), true);
  assert.equal(api.isWithinPath(path.parse(root).root, root), true);
  if (path.sep === "\\") {
    assert.equal(api.isWithinPath("C:\\repo", "D:\\repo"), false);
    assert.equal(api.isWithinPath("C:\\repo", "c:\\repo\\child"), true);
  }
});

test("string API boundaries reject nonstrings without coercion", async () => {
  for (const value of [undefined, null, 42, {}, []]) {
    for (const name of ["fileStem", "extname", "parentDir", "isAbsolute"]) {
      assert.throws(() => api[name](value), TypeError, name);
    }
    assert.throws(() => api.relativePath(value, "a"), TypeError);
    assert.throws(() => api.relativePath("a", value), TypeError);
    assert.throws(() => api.isWithinPath(value, "a"), TypeError);
    assert.throws(() => api.isWithinPath("a", value), TypeError);
    await assert.rejects(api.realPath(value), TypeError);
  }
  await assert.rejects(api.realPath(""), TypeError);
});

test("strict realPath resolves symlinks and propagates native missing/loop/type errors", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "tspaths-real-"));
  try {
    const target = path.join(dir, "target");
    await mkdir(target);
    const file = path.join(target, " file ");
    await writeFile(file, "payload");
    const link = path.join(dir, "link");
    await symlink(target, link, "dir");
    assert.equal(await api.realPath(path.join(link, " file ")), await realpath(file));
    assert.equal(await api.realPath(target), await realpath(target));
    assert.equal(api.isWithinPath(dir, path.join(link, "absent")), true);
    await assert.rejects(api.realPath(path.join(link, "absent")), { code: "ENOENT" });
    await assert.rejects(api.realPath(path.join(file, "child")), { code: "ENOTDIR" });
    const dangling = path.join(dir, "dangling");
    await symlink("absent", dangling);
    await assert.rejects(api.realPath(dangling), { code: "ENOENT" });
    const loop = path.join(dir, "loop");
    await symlink("loop", loop);
    await assert.rejects(api.realPath(loop), { code: "ELOOP" });
    await assert.rejects(api.realPath("\0"), TypeError);
  } finally {
    t.diagnostic(`Retained fixture for Axon archival: ${dir}`);
  }
});

test("async setPermissions changes native mode, follows symlinks and rejects missing paths", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "tspaths-mode-"));
  try {
    const file = path.join(dir, "file");
    await writeFile(file, "payload");
    assert.equal(await api.setPermissions(file, 0o600), undefined);
    assert.equal((await stat(file)).mode & 0o777, 0o600);
    const link = path.join(dir, "link");
    await symlink(file, link);
    await api.setPermissions(link, 0o640);
    assert.equal((await stat(file)).mode & 0o777, 0o640);
    await assert.rejects(api.setPermissions(path.join(dir, "absent"), 0o600), { code: "ENOENT" });
    await assert.rejects(api.setPermissions(null, 0o600), TypeError);
    await assert.rejects(api.setPermissions(file, {}), TypeError);
  } finally {
    t.diagnostic(`Retained fixture for Axon archival: ${dir}`);
  }
});
