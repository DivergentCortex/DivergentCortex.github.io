"use strict";

// =============================================================================
// DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.
// This module was authored and is maintained in-house. There is no upstream
// project to sync from and no external license to honor; it is ours.
// Copies of this file living inside other projects are local copies of OUR
// code, not dependencies. Edit here, then re-copy outward. Never edit a
// downstream copy: it diverges silently from every other project using it.
// =============================================================================
// version.js: the canonical JavaScript version reader.
//
// Two questions, two groups of functions:
//
//   What is this project's version?  (the changelog slot, YYYY.MM.DD.NNN)
//     getProjectVersion(path, searchDepth) -> {found, version, source, ...}
//     getVersionString(path, searchDepth, fallback) -> string | fallback
//     Same resolution rules as py/pyversion and ps/Get-ProjectVersion.ps1:
//     caller before module directory, nearest enclosing project first,
//     docs/CHANGELOG.md before CHANGELOG.md, bracketed then bare then loose
//     heading formats tested per line. Changes to these rules belong in all
//     three siblings.
//
//   What version does this packaged component say it is?  (the manifest)
//     readManifestVersion(dir) -> {found, version, source, reason}
//     parseManifestVersion(text) -> {found, version, reason}
//     A component that ships without its changelog (a VSIX, a plugin ZIP)
//     reports the version its manifest carries, set once at finalization
//     from the changelog slot (versioning-standards). The npm form
//     YYYY.M.D-NNN is returned exactly as written.
//
// THE ONE RULE: nothing here invents a version. When nothing can be read the
// result has found: false, version: null and a reason, and getVersionString
// returns the caller's fallback (null unless supplied). A caller that wants a
// placeholder supplies its own, so "could not read the version" is never
// mistaken for a real one.
//
// Initialize jslogger before calling (jslogger.initLog). Failures and
// refusals are logged at warning level, successes at verbose.

const fs = require("fs");
const path = require("path");
const { log } = require("../jslogger");

const DEFAULT_SEARCH_DEPTH = 6;
const MANIFEST_NAME = "package.json";

// Probe order at each level. docs/ first: the house convention keeps the real file in docs/ and a
// link to it at the project root.
const CHANGELOG_NAMES = [["docs", "CHANGELOG.md"], ["CHANGELOG.md"]];

// Most specific first, tested per line rather than per file, so a bracketless newest entry is not
// shadowed by a stale bracketed one lower down. The sequence is 1 to 6 digits. Semantic version
// headings (## 1.2.3) are deliberately not matched: vendored changelogs use that shape.
const PATTERNS = [
  ["Bracketed", /^\s*#{1,6}\s*\[(\d{4}\.\d{2}\.\d{2}\.\d{1,6})\]/],
  ["Bare", /^\s*#{1,6}\s*v?(\d{4}\.\d{2}\.\d{2}\.\d{1,6})(?:\s|$)/],
  ["Loose", /^\s*#{1,6}\s.{0,40}?\[?(\d{4}\.\d{2}\.\d{2}\.\d{1,6})\]?/],
];

const THIS_FILE = fs.realpathSync(__filename);

// Directory of the nearest stack frame outside this file: the consumer's own file, so a shared copy
// answers for the project that called it rather than for the modules repository.
function callerDirectory() {
  const lines = String(new Error().stack || "").split("\n").slice(1);
  for (const line of lines) {
    const match = line.match(/\(?((?:file:\/\/)?[^()\s][^()]*?):\d+:\d+\)?$/);
    if (!match) {
      continue;
    }
    const file = match[1].replace(/^file:\/\//, "");
    if (!path.isAbsolute(file)) {
      continue;
    }
    let resolved;
    try {
      resolved = fs.realpathSync(file);
    } catch (e) {
      continue;
    }
    if (resolved !== THIS_FILE) {
      return path.dirname(resolved);
    }
  }
  return null;
}

// {start, anchor}: an explicit path, else the caller's directory, else this module's directory.
function resolveAnchor(target) {
  if (target !== undefined && target !== null && String(target).trim()) {
    return { start: String(target), anchor: "Parameter" };
  }
  const caller = callerDirectory();
  if (caller) {
    return { start: caller, anchor: "Caller" };
  }
  return { start: path.dirname(THIS_FILE), anchor: "Module" };
}

// Candidate {file, root} pairs, nearest level first. A file as the start is its own only candidate.
function buildCandidates(start, searchDepth) {
  try {
    if (fs.statSync(start).isFile()) {
      return [{ file: start, root: path.dirname(start) }];
    }
  } catch (e) {
    // A start that cannot be read has no candidates below it; the caller reports it.
  }
  const candidates = [];
  let current = path.resolve(start);
  for (let level = 0; level <= Math.max(searchDepth, 0); level++) {
    for (const parts of CHANGELOG_NAMES) {
      candidates.push({ file: path.join(current, ...parts), root: current });
    }
    const parent = path.dirname(current);
    if (parent === current) {
      break;
    }
    current = parent;
  }
  return candidates;
}

// {version, format, line} for the first line that matches any tier, or null. The newest entry is at the top.
function scan(text) {
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    for (const [format, pattern] of PATTERNS) {
      const match = pattern.exec(lines[i]);
      if (match) {
        return { version: match[1], format, line: i + 1 };
      }
    }
  }
  return null;
}

function notFound(anchor, reason, probed) {
  return { found: false, version: null, source: null, realSource: null, projectRoot: null, line: 0,
    format: null, anchor, reason, probed: probed || [] };
}

// Resolves the project's version from its CHANGELOG. target is an optional changelog file or a directory
// to search up from; an explicit path that does not exist is refused rather than used as a search hint.
// Never throws for a lookup failure and never invents a version.
function getProjectVersion(target, searchDepth) {
  const depth = searchDepth === undefined ? DEFAULT_SEARCH_DEPTH : searchDepth;
  const { start, anchor } = resolveAnchor(target);
  if (anchor === "Parameter" && !fs.existsSync(start)) {
    log("ChangelogParse refused: path does not exist: '" + start + "'", "warning");
    return notFound(anchor, "PathNotFound: '" + start + "'");
  }
  const candidates = buildCandidates(start, depth);
  const probed = candidates.map((c) => c.file);
  for (const { file, root } of candidates) {
    let text;
    try {
      if (!fs.statSync(file).isFile()) {
        continue;
      }
      text = fs.readFileSync(file, "utf8");
    } catch (e) {
      if (e.code === "ENOENT" || e.code === "ENOTDIR") {
        continue;
      }
      const reason = "ReadError on '" + file + "': " + e.code + ": " + e.message;
      log("ChangelogParse failed on '" + file + "': " + reason, "warning");
      return notFound(anchor, reason, probed);
    }
    const hit = scan(text);
    if (!hit) {
      log("ChangelogParse found no version stamp in '" + file + "'", "verbose");
      continue;
    }
    log("ChangelogParse succeeded on '" + file + "' -> " + hit.version + " (" + hit.format + ", line " + hit.line + ")", "verbose");
    return { found: true, version: hit.version, source: file, realSource: fs.realpathSync(file), projectRoot: root,
      line: hit.line, format: hit.format, anchor, reason: null, probed };
  }
  const reason = candidates.length
    ? "NoVersionFound after probing " + candidates.length + " path(s) up from '" + start + "' (anchor: " + anchor + ")"
    : "NoCandidatePaths";
  return notFound(anchor, reason, probed);
}

// The version alone, or fallback (null unless supplied) when it cannot be read.
function getVersionString(target, searchDepth, fallback) {
  const result = getProjectVersion(target, searchDepth);
  return result.found ? result.version : (fallback === undefined ? null : fallback);
}

// The version a manifest's text carries: {found, version, reason}. The text must be a JSON object with
// a non-empty string "version". Nothing else is looked at, so a block such as VS Code's __metadata is
// irrelevant here.
function parseManifestVersion(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch (e) {
    return { found: false, version: null, reason: "ManifestNotJson: " + String(e.message).split("\n")[0] };
  }
  if (!json || typeof json !== "object" || Array.isArray(json)) {
    return { found: false, version: null, reason: "ManifestNotAnObject" };
  }
  if (typeof json.version !== "string" || !json.version.trim()) {
    return { found: false, version: null, reason: "ManifestHasNoVersion" };
  }
  return { found: true, version: json.version.trim(), reason: null };
}

// The version in dir/package.json: {found, version, source, reason}. dir is required and is read exactly:
// no search, because a packaged component answers for the folder it was loaded from.
function readManifestVersion(dir) {
  if (!dir || !String(dir).trim()) {
    return { found: false, version: null, source: null, reason: "NoDirectory" };
  }
  const source = path.join(String(dir), MANIFEST_NAME);
  let text;
  try {
    text = fs.readFileSync(source, "utf8");
  } catch (e) {
    const reason = (e.code === "ENOENT" ? "ManifestNotFound" : "ReadError: " + e.code) + ": '" + source + "'";
    log("ManifestVersion failed: " + reason, "warning");
    return { found: false, version: null, source, reason };
  }
  const parsed = parseManifestVersion(text);
  if (!parsed.found) {
    log("ManifestVersion failed on '" + source + "': " + parsed.reason, "warning");
    return { found: false, version: null, source, reason: parsed.reason };
  }
  log("ManifestVersion read '" + source + "' -> " + parsed.version, "verbose");
  return { found: true, version: parsed.version, source, reason: null };
}

module.exports = {
  getProjectVersion,
  getVersionString,
  readManifestVersion,
  parseManifestVersion,
  CHANGELOG_NAMES,
};
