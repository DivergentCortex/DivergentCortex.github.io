import * as fs from "fs";
import * as os from "os";
import * as path from "path";

import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { directoryExists, ensureDirectory, fileExists, getModuleRoot, getScriptRoot, normalizeRelativeName, joinPath, joinPathList, leafName, normalizePath, resolvePath } from "../paths.js";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tspaths-fixture-"));
process.on("exit", () => fs.rmSync(tmpDir, { recursive: true, force: true }));
const resolved = ensureDirectory(joinPath(tmpDir, "nested", "leaf"));

if (resolved !== resolvePath(tmpDir, "nested", "leaf")) {
  throw new Error("ensureDirectory did not return the resolved path");
}
if (!directoryExists(resolved)) {
  throw new Error("directoryExists did not detect the created directory");
}
if (fileExists(resolved)) {
  throw new Error("fileExists incorrectly reported a directory as a file");
}

const filePath = joinPath(resolved, "sample.txt");
fs.writeFileSync(filePath, "paths smoke test", "utf8");
if (!fileExists(filePath)) {
  throw new Error("fileExists did not detect the created file");
}
if (directoryExists(filePath)) {
  throw new Error("directoryExists incorrectly reported a file as a directory");
}

if (normalizePath("alpha//beta\\gamma") !== normalizePath("alpha/beta/gamma")) {
  throw new Error("normalizePath did not normalize separators");
}
if (getModuleRoot() !== path.resolve(__dirname, "..")) {
  throw new Error("getModuleRoot did not resolve the module directory");
}
if (getScriptRoot(__filename) !== path.dirname(__filename)) {
  throw new Error("getScriptRoot did not resolve the script directory");
}

const spaced = joinPath(resolved, " padded name .txt ");
if (path.basename(spaced) !== " padded name .txt ") {
  throw new Error("joinPath trimmed leading or trailing spaces from a filename");
}
if (path.basename(resolvePath(resolved, " lead")) !== " lead") {
  throw new Error("resolvePath trimmed a leading space from a filename");
}
if (!normalizePath("dir/ trail ").endsWith(" trail ")) {
  throw new Error("normalizePath trimmed spaces from a path segment");
}
for (const blank of ["", "   ", "\t\n", null, undefined]) {
  let rejected = false;
  try {
    normalizePath(blank);
  } catch (error) {
    rejected = error instanceof TypeError;
  }
  if (!rejected) {
    throw new Error("normalizePath accepted empty or whitespace-only input");
  }
}

// leafName and joinPathList share their cases with py/pypaths/tests/test_path_list.py.
interface PathListCase { entries: unknown; expected?: string; error?: string }
const shared = JSON.parse(
  fs.readFileSync(joinPath(process.cwd(), "tests", "leaf_path_list_cases.json"), "utf8"),
) as {
  leaf: { value: string; expected: string }[];
  leaf_invalid: unknown[];
  path_list: { entries: string[]; expected: string }[];
  path_list_invalid: PathListCase[];
};

function expectThrows(run: () => unknown, kind: ErrorConstructor, label: string): void {
  try {
    run();
  } catch (error) {
    if (error instanceof kind && (kind !== Error || error.constructor === Error)) {
      return;
    }
    throw new Error(`${label} threw ${String(error)} instead of ${kind.name}`);
  }
  throw new Error(`${label} did not throw`);
}

if (path.sep === "/") {
  for (const { value, expected } of shared.leaf) {
    if (leafName(value) !== expected) {
      throw new Error(`leafName(${JSON.stringify(value)}) gave ${JSON.stringify(leafName(value))}, expected ${JSON.stringify(expected)}`);
    }
  }
  for (const { entries, expected } of shared.path_list) {
    if (joinPathList(entries) !== expected) {
      throw new Error(`joinPathList(${JSON.stringify(entries)}) gave ${JSON.stringify(joinPathList(entries))}, expected ${JSON.stringify(expected)}`);
    }
  }
}
for (const value of shared.leaf_invalid) {
  expectThrows(() => leafName(value as string), TypeError, `leafName(${JSON.stringify(value)})`);
}
for (const { entries, error } of shared.path_list_invalid) {
  const kind = error === "range" ? RangeError : TypeError;
  expectThrows(() => joinPathList(entries as string[]), kind, `joinPathList(${JSON.stringify(entries)})`);
}
if (leafName(joinPath(resolved, "sample.txt")) !== "sample.txt") {
  throw new Error("leafName did not return the final component of a joined path");
}
if (joinPathList([resolved, filePath]) !== `${resolved}${path.delimiter}${filePath}`) {
  throw new Error("joinPathList did not join with the native delimiter");
}
expectThrows(() => joinPathList([`a${path.delimiter}b`]), RangeError, "joinPathList entry holding the delimiter");

// normalizeRelativeName.
for (const [input, expected] of [
  ["a.json", "a.json"], ["./sub//b.json", "sub/b.json"], [".\\sub\\b.json", "sub/b.json"],
  ["sub/./c d.json", "sub/c d.json"], ["a/b/", "a/b"],
] as const) {
  if (normalizeRelativeName(input) !== expected) {
    throw new Error(`normalizeRelativeName(${JSON.stringify(input)}) gave ${normalizeRelativeName(input)}`);
  }
}
for (const bad of ["/etc/x", "\\x", "C:/x", "C:x", "../x", "a/../b", "sub/..", ".", "./", "//"]) {
  expectThrows(() => normalizeRelativeName(bad), RangeError, `normalizeRelativeName(${JSON.stringify(bad)})`);
}
for (const bad of ["", "  ", "a\0b", 5, null, undefined]) {
  expectThrows(() => normalizeRelativeName(bad as string), TypeError, `normalizeRelativeName(${JSON.stringify(bad)})`);
}

// Project roots, real paths and containment run from path_cases.json in shared_cases.test.mjs.
console.log("ts/tspaths smoke test passed");
