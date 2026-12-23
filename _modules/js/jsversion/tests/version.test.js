"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const jslogger = require("../../jslogger");
const {
  getProjectVersion, getVersionString, readManifestVersion, parseManifestVersion,
} = require("../version");

const consumerVersion = require("./fixtures/consumer-project/src/consumer");

// The module logs failures and refusals, so the logger writes to a temporary file, never to the tree.
jslogger.initLog(path.join(fs.mkdtempSync(path.join(os.tmpdir(), "jsversion-log-")), "test.log"));

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "jsversion-"));
}

function write(dir, rel, content) {
  const file = path.join(dir, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return file;
}

test("the bracketed heading at the top of docs/CHANGELOG.md is the version", () => {
  const dir = tempDir();
  write(dir, "docs/CHANGELOG.md", "# Changelog\n\n## [2026.10.27.030] - 2026-10-27\nBody\n\n## [2026.10.27.029] - 2026-10-27\n");
  const result = getProjectVersion(dir);
  assert.equal(result.found, true);
  assert.equal(result.version, "2026.10.27.030");
  assert.equal(result.format, "Bracketed");
  assert.equal(result.line, 3);
  assert.equal(result.anchor, "Parameter");
  assert.equal(result.projectRoot, dir);
  assert.equal(getVersionString(dir), "2026.10.27.030");
});

test("docs/CHANGELOG.md is probed before the root CHANGELOG.md, and a linked root resolves to the real file", () => {
  const dir = tempDir();
  write(dir, "docs/CHANGELOG.md", "## [2026.01.02.003] - x\n");
  fs.symlinkSync(path.join(dir, "docs", "CHANGELOG.md"), path.join(dir, "CHANGELOG.md"));
  const result = getProjectVersion(dir);
  assert.equal(result.source, path.join(dir, "docs", "CHANGELOG.md"));
  assert.equal(result.realSource, fs.realpathSync(path.join(dir, "docs", "CHANGELOG.md")));
});

test("the first line that matches any tier wins, so a bare newest entry beats a stale bracketed one", () => {
  const dir = tempDir();
  write(dir, "CHANGELOG.md", "## 2026.04.23.129 - Fix: something\n\n## [2026.03.01.100] - older\n");
  const result = getProjectVersion(dir);
  assert.equal(result.version, "2026.04.23.129");
  assert.equal(result.format, "Bare");
});

test("a loose heading is the last resort, and the sequence may be up to six digits", () => {
  const dir = tempDir();
  write(dir, "CHANGELOG.md", "### Release 2026.08.31.1335 notes\n");
  const loose = getProjectVersion(dir);
  assert.equal(loose.version, "2026.08.31.1335");
  assert.equal(loose.format, "Loose");
  const big = tempDir();
  write(big, "CHANGELOG.md", "## [2026.08.31.123456] - x\n");
  assert.equal(getVersionString(big), "2026.08.31.123456");
});

test("semantic version headings are never read as the project's version", () => {
  const dir = tempDir();
  write(dir, "CHANGELOG.md", "## 1.2.3\n## [2.0.0] - 2020-01-01\n");
  const result = getProjectVersion(dir);
  assert.equal(result.found, false);
  assert.equal(result.version, null);
  assert.match(result.reason, /^NoVersionFound/);
  assert.equal(getVersionString(dir), null);
  assert.equal(getVersionString(dir, 6, "UNKNOWN"), "UNKNOWN");
});

test("the search walks up to the nearest enclosing project and stops at the depth", () => {
  const root = tempDir();
  write(root, "docs/CHANGELOG.md", "## [2026.05.05.005] - x\n");
  const deep = path.join(root, "a", "b", "c");
  fs.mkdirSync(deep, { recursive: true });
  assert.equal(getProjectVersion(deep).version, "2026.05.05.005");
  assert.equal(getProjectVersion(deep, 1).found, false);
  const nearer = write(root, "a/docs/CHANGELOG.md", "## [2026.06.06.006] - x\n");
  assert.ok(nearer);
  assert.equal(getProjectVersion(deep).version, "2026.06.06.006");
});

test("an explicit path that does not exist is refused, not used as a search hint", () => {
  const root = tempDir();
  write(root, "CHANGELOG.md", "## [2026.05.05.005] - x\n");
  const result = getProjectVersion(path.join(root, "typo"));
  assert.equal(result.found, false);
  assert.match(result.reason, /^PathNotFound/);
  assert.equal(result.anchor, "Parameter");
});

test("a changelog file given directly is the only candidate", () => {
  const dir = tempDir();
  const file = write(dir, "other/NOTES.md", "## [2026.07.07.007] - x\n");
  write(dir, "CHANGELOG.md", "## [2026.01.01.001] - x\n");
  assert.equal(getProjectVersion(file).version, "2026.07.07.007");
});

test("with no path the caller's own project answers, not the modules repository", (t) => {
  // The fixture's consumer.js calls getVersionString() with no argument from inside its own project. Its
  // changelog is written here and removed afterwards, so the fixture tree holds no changelog at rest.
  const docs = path.join(__dirname, "fixtures", "consumer-project", "docs");
  write(docs, "CHANGELOG.md", "# Changelog\n\n## [2026.09.09.909] - 2026-09-09\n");
  t.after(() => fs.rmSync(docs, { recursive: true, force: true }));
  assert.equal(consumerVersion(), "2026.09.09.909");
});

test("a manifest's version is read as written, in the npm form too", () => {
  assert.deepEqual(parseManifestVersion('{"name":"x","version":"2026.10.27-28"}'), { found: true, version: "2026.10.27-28", reason: null });
  assert.deepEqual(parseManifestVersion('{"version":" 1.0.0 ","__metadata":{"size":5}}'), { found: true, version: "1.0.0", reason: null });
});

test("a manifest that cannot give a version says why and invents none", () => {
  assert.match(parseManifestVersion("{not json").reason, /^ManifestNotJson/);
  assert.equal(parseManifestVersion("[1]").reason, "ManifestNotAnObject");
  assert.equal(parseManifestVersion("null").reason, "ManifestNotAnObject");
  assert.equal(parseManifestVersion('{"name":"x"}').reason, "ManifestHasNoVersion");
  assert.equal(parseManifestVersion('{"version":5}').reason, "ManifestHasNoVersion");
  assert.equal(parseManifestVersion('{"version":"  "}').reason, "ManifestHasNoVersion");
  assert.equal(parseManifestVersion("{}").version, null);
});

test("readManifestVersion reads dir/package.json exactly and reports a missing or broken one", () => {
  const dir = tempDir();
  write(dir, "package.json", '{"name":"x","version":"2026.10.27-28"}');
  const ok = readManifestVersion(dir);
  assert.deepEqual([ok.found, ok.version, ok.source, ok.reason], [true, "2026.10.27-28", path.join(dir, "package.json"), null]);

  const none = readManifestVersion(path.join(dir, "missing"));
  assert.equal(none.found, false);
  assert.match(none.reason, /^ManifestNotFound/);

  const broken = tempDir();
  write(broken, "package.json", "{oops");
  assert.match(readManifestVersion(broken).reason, /^ManifestNotJson/);

  assert.equal(readManifestVersion("").reason, "NoDirectory");
  assert.equal(readManifestVersion(undefined).found, false);
  // The parent folder's manifest is never consulted: a packaged component answers for its own folder.
  const child = path.join(dir, "child");
  fs.mkdirSync(child);
  assert.equal(readManifestVersion(child).found, false);
});
