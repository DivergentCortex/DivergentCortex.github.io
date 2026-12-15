// The path cases py/pypaths/tests/test_shared_cases.py runs from the same fixture.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  containedRealPath, directoryExists, fileExists, getProjectRoot, getScriptRoot, joinPath,
  normalizePath, normalizeRelativeName, projectRelativePath, ProjectRootNotFound,
  realPath, realPathIfPresent, resolvePath, resolveProjectRoot,
} from "../dist/index.js";
import { loadProjectPaths, loadProjectPathsSync, ProjectPathsNotFound } from "../dist/load-project-paths.js";

const cases = JSON.parse(fs.readFileSync(new URL("path_cases.json", import.meta.url), "utf8"));
const posix = { skip: path.sep !== "/" };

const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "tspaths-cases-")));
for (const name of cases.tree.dirs) fs.mkdirSync(path.join(base, name), { recursive: true });
for (const name of cases.tree.files) {
  fs.mkdirSync(path.dirname(path.join(base, name)), { recursive: true });
  fs.writeFileSync(path.join(base, name), "x");
}
for (const [name, target] of Object.entries(cases.tree.links)) fs.symlinkSync(target, path.join(base, name));
test.after(() => fs.rmSync(base, { recursive: true, force: true }));

const registry = path.join(base, "no-registry.json");
const under = (name) => (name === "" ? base : path.join(base, name));

test("normalize, join and resolve", posix, () => {
  for (const { value, expected } of cases.normalize) assert.equal(normalizePath(value), expected, value);
  for (const { parts, expected } of [...cases.join, ...cases.join_absolute]) {
    assert.equal(joinPath(...parts), expected, parts.join("|"));
  }
  for (const { parts, expected } of cases.resolve) assert.equal(resolvePath(...parts), expected, parts.join("|"));
});

test("blank input is refused", () => {
  for (const value of cases.blank_invalid) {
    for (const call of [normalizePath, joinPath, resolvePath]) assert.throws(() => call(value), TypeError);
    if (value !== null) {
      assert.throws(() => getScriptRoot(value), TypeError);
      assert.throws(() => getProjectRoot(value), TypeError);
    }
  }
});

test("relative names", () => {
  for (const { value, expected } of cases.relative_name) assert.equal(normalizeRelativeName(value), expected);
  for (const value of cases.relative_name_type_invalid) assert.throws(() => normalizeRelativeName(value), TypeError);
  for (const value of cases.relative_name_range_invalid) assert.throws(() => normalizeRelativeName(value), RangeError);
});

test("project relative paths", posix, () => {
  for (const { target, root, expected } of cases.project_relative) {
    assert.equal(projectRelativePath(target, root), expected, `${target} under ${root}`);
  }
});

test("existence checks answer false for empty and non-string values", () => {
  for (const value of ["", null, 5, undefined]) {
    assert.equal(fileExists(value), false);
    assert.equal(directoryExists(value), false);
  }
});

test("project roots from indicators", posix, () => {
  for (const { start, expected, indicators } of cases.project_root) {
    const resolved = resolveProjectRoot(under(start), { registry });
    assert.deepEqual([resolved.path, resolved.source, resolved.slug], [under(expected), "indicators", null], start);
    assert.deepEqual(resolved.indicators, indicators, start);
  }
});

test("the registry answers first and the deepest entry wins", posix, () => {
  const file = path.join(base, "projects.json");
  fs.writeFileSync(file, JSON.stringify({ all: { path: base }, repo: { path: under("repo") } }));
  const resolved = resolveProjectRoot(under("repo-link/docs/a.md"), { registry: file });
  assert.deepEqual([resolved.path, resolved.source, resolved.slug], [under("repo"), "registry", "repo"]);
});

test("no registry is read unless the caller passes one", posix, () => {
  const home = path.join(base, "registry-home");
  fs.mkdirSync(path.join(home, "config"), { recursive: true });
  fs.writeFileSync(path.join(home, "config", "projects.json"), JSON.stringify({ plain: { path: under("plain") } }));
  const previous = process.env.MYELINDRITE_ROOT;
  process.env.MYELINDRITE_ROOT = home;
  try {
    assert.throws(() => getProjectRoot(under("plain/inner")), ProjectRootNotFound);
  } finally {
    if (previous === undefined) delete process.env.MYELINDRITE_ROOT;
    else process.env.MYELINDRITE_ROOT = previous;
  }
});

test("no indicators and no registry entry is ProjectRootNotFound", posix, () => {
  assert.throws(() => getProjectRoot(under("plain/inner"), { registry }), ProjectRootNotFound);
});

test("real paths", posix, () => {
  for (const { parts, expected } of cases.real_path) {
    const [first, ...rest] = parts;
    assert.equal(realPath(`${base}/${first}`, ...rest), under(expected), parts.join("|"));
  }
  assert.equal(realPathIfPresent(under("repo-link/absent")), under("repo-link/absent"));
});

test("contained real paths", posix, () => {
  for (const { root, relative, expected } of cases.contained_real_path) {
    const found = containedRealPath(under(root), relative);
    assert.equal(found, expected === null ? null : under(expected), `${relative} in ${root}`);
  }
});

test("loadProjectPaths imports the path script once", posix, async () => {
  const root = path.join(base, "scripted");
  fs.mkdirSync(path.join(root, "_modules"), { recursive: true });
  await assert.rejects(loadProjectPaths(root, { registry }), ProjectPathsNotFound);
  fs.writeFileSync(path.join(root, "project_paths.ts"), "export const LOGS: string = \"logs\";\n");
  const first = await loadProjectPaths(root, { registry });
  assert.equal(first.LOGS, "logs");
  assert.equal(await loadProjectPaths(root, { registry }), first);
});

test("loadProjectPathsSync returns the path script without waiting", posix, () => {
  const root = path.join(base, "scripted-sync");
  fs.mkdirSync(path.join(root, "_modules"), { recursive: true });
  assert.throws(() => loadProjectPathsSync(root, { registry }), ProjectPathsNotFound);
  fs.writeFileSync(path.join(root, "project_paths.ts"), "export const LOGS: string = \"logs\";\n");
  const first = loadProjectPathsSync(root, { registry });
  assert.equal(first.LOGS, "logs");
  assert.equal(loadProjectPathsSync(root, { registry }), first);
});
