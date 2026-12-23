"use strict";

// Text rules shared by the path files, matching pypaths: what counts as blank input, how
// separators are unified and what a normalized path looks like (os.path.normpath).
const path = require("node:path");

function assertText(value, label = "Path") {
  if (value === null || value === undefined) {
    throw new TypeError(`${label} cannot be empty.`);
  }
  // Blank is refused, but surrounding whitespace is part of a filename and is kept.
  const text = String(value);
  if (!text.trim()) {
    throw new TypeError(`${label} cannot be empty.`);
  }
  return text;
}

function normalizeInput(value) {
  return assertText(value).replace(/[\\/]/g, path.sep);
}

// POSIX gives exactly two leading separators their own meaning, so they are kept.
function hasDoubleRoot(text) {
  return path.sep === "/" && /^\/\/(?!\/)/.test(text);
}

// os.path.normpath: path.normalize without the trailing separator it keeps.
function normpath(text) {
  let result = path.normalize(text);
  const root = path.parse(result).root;
  while (result.length > root.length && result.endsWith(path.sep)) {
    result = result.slice(0, -1);
  }
  return hasDoubleRoot(text) ? `/${result}` : result;
}

module.exports = { assertText, normalizeInput, hasDoubleRoot, normpath };
