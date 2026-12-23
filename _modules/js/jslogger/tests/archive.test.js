"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const AdmZip = require("adm-zip");
const { archiveLogs, nextRotationPath, sweepLogs } = require("../archive");

function fixture(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "jslogger-archive-"));
  t.diagnostic(`Fixture directory for Axon archival: ${directory}`);
  return directory;
}

function write(directory, name, content = "retained log\n") {
  const source = path.join(directory, name);
  fs.writeFileSync(source, content);
  return source;
}

function destination(directory, day = "2020-01-01") {
  return path.join(directory, ".archive", `.log_archive_${day}.zip`);
}

function patch(t, method, replacement) {
  const original = fs[method];
  fs[method] = (...args) => replacement(original, ...args);
  t.after(() => { fs[method] = original; });
}

test("compressed daily ZIP preserves components, rotations, days and replay", (t) => {
  const directory = fixture(t);
  const first = write(directory, "api_20200101.log", "first\n".repeat(100));
  const rotated = write(directory, "api_20200101_001.log", "rotated");
  const otherDay = write(directory, "api_20200102.log", "next day");
  assert.equal(archiveLogs([first, rotated, otherDay], directory), 3);
  let archive = new AdmZip(destination(directory));
  assert.deepEqual(archive.getEntries().map((entry) => entry.entryName).sort(),
    ["api_20200101.log", "api_20200101_001.log"]);
  assert.equal(archive.readAsText("api_20200101.log"), "first\n".repeat(100));
  assert.equal(archive.getEntry("api_20200101.log").header.method, 8);
  assert.equal(new AdmZip(destination(directory, "2020-01-02")).readAsText("api_20200102.log"), "next day");
  assert.equal(fs.existsSync(first), false);
  const second = write(directory, "worker_20200101.log", "worker");
  assert.equal(archiveLogs([second], directory), 1);
  write(directory, "api_20200101.log", "first\n".repeat(100));
  assert.equal(archiveLogs([first], directory), 1);
  assert.equal(archiveLogs([first], directory), 0);
  archive = new AdmZip(destination(directory));
  assert.equal(archive.getEntries().length, 3);
  assert.equal(archive.readAsText("worker_20200101.log"), "worker");
  write(directory, "api_20200101.log", "changed");
  assert.equal(archiveLogs([first], directory), 1);
  archive = new AdmZip(destination(directory));
  assert.equal(archive.getEntries().length, 4);
  assert.equal(archive.readAsText("api_20200101.log"), "first\n".repeat(100));
  const changed = archive.getEntries().find((entry) => /api_20200101_[a-f0-9]{64}\.log/.test(entry.entryName));
  assert.equal(changed.getData().toString(), "changed");
  write(directory, "api_20200101.log", "changed");
  assert.equal(archiveLogs([first], directory), 1);
  assert.equal(new AdmZip(destination(directory)).getEntries().length, 4);
  assert.equal(fs.existsSync(path.join(directory, ".archives")), false);
});

test("undated cleanup sources use their local modification day", (t) => {
  const directory = fixture(t);
  const source = write(directory, "legacy.log");
  const modified = new Date(2020, 0, 1, 12);
  fs.utimesSync(source, modified, modified);
  assert.equal(archiveLogs([source], directory), 1);
  assert.equal(new AdmZip(destination(directory)).readAsText("legacy.log"), "retained log\n");
});

test("corrupt archive is preserved and originals remain", (t) => {
  const directory = fixture(t);
  const source = write(directory, "api_20200101.log");
  fs.mkdirSync(path.join(directory, ".archive"));
  fs.writeFileSync(destination(directory), "not a ZIP");
  assert.throws(() => archiveLogs([source], directory));
  assert.equal(fs.readFileSync(source, "utf8"), "retained log\n");
  assert.equal(fs.readFileSync(destination(directory), "utf8"), "not a ZIP");
  assert.deepEqual(fs.readdirSync(path.join(directory, ".archive")), [".log_archive_2020-01-01.zip"]);
});

test("busy publisher retains originals without removing its lock", (t) => {
  const directory = fixture(t);
  const source = write(directory, "api_20200101.log");
  fs.mkdirSync(destination(directory) + ".lock", { recursive: true });
  assert.throws(() => archiveLogs([source], directory), { code: "EEXIST" });
  assert.ok(fs.existsSync(source));
  assert.ok(fs.existsSync(destination(directory) + ".lock"));
});

test("an abandoned lock is broken and the publication proceeds", (t) => {
  const directory = fixture(t);
  const source = write(directory, "api_20200101.log");
  const lock = destination(directory) + ".lock";
  fs.mkdirSync(lock, { recursive: true });
  const abandoned = new Date(Date.now() - 601000);
  fs.utimesSync(lock, abandoned, abandoned);
  assert.equal(archiveLogs([source], directory), 1);
  assert.equal(fs.existsSync(lock), false);
});

test("sweep takes closed logs and loose day folders, keeps active files and foreign files", (t) => {
  const directory = fixture(t);
  write(directory, "api_20200101.log", "earlier day");
  write(directory, "api_20200102_001.log", "rotated today");
  const active = write(directory, "api_20200102.log", "active");
  const plain = write(directory, "notes.log", "undated");
  const loose = path.join(directory, ".archives", "20191231");
  fs.mkdirSync(loose, { recursive: true });
  write(loose, "api_20191231.log", "loose");
  write(path.join(directory, ".archives"), ".cleanup_manifest.jsonl", "{}\n");
  assert.equal(sweepLogs(directory, "20200102"), 3);
  assert.equal(new AdmZip(destination(directory, "2019-12-31")).readAsText("api_20191231.log"), "loose");
  assert.equal(new AdmZip(destination(directory)).readAsText("api_20200101.log"), "earlier day");
  assert.equal(new AdmZip(destination(directory, "2020-01-02")).readAsText("api_20200102_001.log"), "rotated today");
  assert.ok(fs.existsSync(active));
  assert.ok(fs.existsSync(plain));
  assert.equal(fs.existsSync(path.join(directory, ".archives")), false);
  assert.ok(fs.existsSync(path.join(directory, ".archive", ".cleanup_manifest.jsonl")));
});

test("rotation numbering follows loose files and members of the day ZIP", (t) => {
  const directory = fixture(t);
  const template = path.join(directory, "api.log");
  assert.equal(nextRotationPath(template, "20200101"), path.join(directory, "api_20200101_001.log"));
  archiveLogs([write(directory, "api_20200101_004.log")], directory);
  assert.equal(nextRotationPath(template, "20200101"), path.join(directory, "api_20200101_005.log"));
  write(directory, "api_20200101_007.log");
  assert.equal(nextRotationPath(template, "20200101"), path.join(directory, "api_20200101_008.log"));
});

test("publication failure preserves previous ZIP and new original", (t) => {
  const directory = fixture(t);
  const first = write(directory, "api_20200101.log", "first");
  archiveLogs([first], directory);
  const previous = fs.readFileSync(destination(directory));
  const source = write(directory, "worker_20200101.log", "second");
  patch(t, "renameSync", () => { throw Object.assign(new Error("publication denied"), { code: "EACCES" }); });
  assert.throws(() => archiveLogs([source], directory), /publication denied/);
  assert.ok(fs.existsSync(source));
  assert.deepEqual(fs.readFileSync(destination(directory)), previous);
  assert.deepEqual(fs.readdirSync(path.join(directory, ".archive")), [".log_archive_2020-01-01.zip"]);
});

test("source mutation during read is refused", (t) => {
  const directory = fixture(t);
  const source = write(directory, "api_20200101.log", "before");
  patch(t, "readFileSync", (original, target, ...args) => {
    const result = original(target, ...args);
    if (typeof target === "number") fs.appendFileSync(source, "after");
    return result;
  });
  assert.throws(() => archiveLogs([source], directory), /changed during archive read/);
  assert.equal(fs.readFileSync(source, "utf8"), "beforeafter");
  assert.equal(fs.existsSync(destination(directory)), false);
});

test("source mutation after publication is retained for retry", (t) => {
  const directory = fixture(t);
  const source = write(directory, "api_20200101.log", "before");
  patch(t, "renameSync", (original, ...args) => {
    original(...args);
    fs.appendFileSync(source, "after");
  });
  assert.throws(() => archiveLogs([source], directory), /changed during archival/);
  assert.equal(fs.readFileSync(source, "utf8"), "beforeafter");
  assert.equal(new AdmZip(destination(directory)).readAsText("api_20200101.log"), "before");
});

test("published ZIP read-back failure retains originals", (t) => {
  const directory = fixture(t);
  const source = write(directory, "api_20200101.log");
  patch(t, "readFileSync", (original, target, ...args) => {
    if (target === destination(directory)) {
      try { fs.accessSync(target); } catch (error) { throw error; }
      return Buffer.from("corrupted publication");
    }
    return original(target, ...args);
  });
  assert.throws(() => archiveLogs([source], directory));
  assert.ok(fs.existsSync(source));
});

test("cleanup failures preserve the primary error and its evidence", (t) => {
  const directory = fixture(t);
  const source = write(directory, "api_20200101.log");
  patch(t, "renameSync", () => { throw new Error("publication denied"); });
  patch(t, "rmdirSync", () => { throw new Error("cleanup denied"); });
  assert.throws(() => archiveLogs([source], directory), (error) =>
    error.message === "publication denied" &&
    error.cleanupError.message === "cleanup denied" &&
    error.lockCleanupError.message === "cleanup denied" &&
    error.archivedCount === 0);
  assert.ok(fs.existsSync(source));
});

test("deletion failure reports verified removals without losing the failed source", (t) => {
  const directory = fixture(t);
  const first = write(directory, "api_20200101.log");
  const second = write(directory, "worker_20200101.log");
  patch(t, "unlinkSync", (original, target) => {
    if (target === second) throw Object.assign(new Error("unlink denied"), { code: "EACCES" });
    return original(target);
  });
  assert.throws(() => archiveLogs([first, second], directory), (error) => error.archivedCount === 1);
  assert.equal(fs.existsSync(first), false);
  assert.ok(fs.existsSync(second));
  assert.equal(new AdmZip(destination(directory)).getEntries().length, 2);
});

test("sweep merges existing cleanup manifests when retiring .archives", (t) => {
  const directory = fixture(t);
  const legacyDay = path.join(directory, ".archives", "20200101");
  const zipRoot = path.join(directory, ".archive");
  fs.mkdirSync(legacyDay, { recursive: true });
  fs.mkdirSync(zipRoot, { recursive: true });
  write(legacyDay, "api_20200101.log", "legacy");
  write(path.join(directory, ".archives"), ".cleanup_manifest.jsonl", '{"day":"2020-01-01"}\n{"day":"2020-01-02"}\n');
  write(zipRoot, ".cleanup_manifest.jsonl", '{"day":"2020-01-01"}\n{"day":"2020-01-03"}\n');
  assert.equal(sweepLogs(directory, "20200102"), 1);
  assert.equal(fs.existsSync(path.join(directory, ".archives")), false);
  const lines = fs.readFileSync(path.join(zipRoot, ".cleanup_manifest.jsonl"), "utf8").trim().split("\n");
  assert.deepEqual(lines, ['{"day":"2020-01-01"}', '{"day":"2020-01-03"}', '{"day":"2020-01-02"}']);
});
