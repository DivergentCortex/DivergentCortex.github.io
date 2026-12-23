// sanitize.js - log-argument scrubbing, port of py/pylogger/sanitize.py scrub().
//
// scrub adds whole-value replacement, escaping that keeps a value inside its CMTrace record, and
// a bounded length. Lengths count characters (code points), not UTF-16 code units, so a bound cuts
// where pylogger cuts.
"use strict";

const { redact } = require("./redaction");

const REDACTED_VALUE = "[REDACTED: value matched a credential pattern]";
const MAX_VALUE_CHARS = 200;
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

// Cut text to limit characters with a marker naming the full length in characters.
function boundText(text, limit) {
  const chars = Array.from(text);
  if (chars.length <= limit) return text;
  return `${chars.slice(0, limit).join("")}...[truncated, ${chars.length} chars total]`;
}

// A lone surrogate becomes "?", CR, LF and the CMTrace terminator are escaped, a value holding any
// credential shape is replaced whole by REDACTED_VALUE, and the rest is bounded at 200 characters.
function scrub(text) {
  const safe = String(text)
    .replace(LONE_SURROGATE, "?")
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n")
    .replace(/\]LOG\]!>/g, "]LOG]!\\>");
  if (redact(safe) !== safe) return REDACTED_VALUE;
  return boundText(safe, MAX_VALUE_CHARS);
}

module.exports = { REDACTED_VALUE, boundText, scrub };
