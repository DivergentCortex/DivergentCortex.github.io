/**
 * Log-argument scrubbing, port of py/pylogger/sanitize.py scrub().
 *
 * The logger already redacts every record (redaction.ts); scrub adds whole-value replacement,
 * escaping that keeps a value inside its CMTrace record, and a bounded length. Lengths count
 * characters (code points), not UTF-16 code units, so a bound cuts where pylogger cuts.
 */
import { redact } from "./redaction.js";
export const REDACTED_VALUE = "[REDACTED: value matched a credential pattern]";
const MAX_VALUE_CHARS = 200;
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;
/** Cut text to limit characters with a marker naming the full length in characters. */
export function boundText(text, limit) {
    const chars = Array.from(text);
    if (chars.length <= limit)
        return text;
    return `${chars.slice(0, limit).join("")}...[truncated, ${chars.length} chars total]`;
}
/**
 * Redact credential-shaped text as a whole value, then bound the length.
 *
 * A lone surrogate becomes "?", and CR, LF and the CMTrace record terminator are escaped so a
 * value cannot split or forge a record. When any credential-shaped substring is found the whole
 * value is replaced by REDACTED_VALUE. Use redact() to keep the rest of a long body.
 */
export function scrub(text) {
    const safe = text
        .replace(LONE_SURROGATE, "?")
        .replace(/\r/g, "\\r")
        .replace(/\n/g, "\\n")
        .replace(/\]LOG\]!>/g, "]LOG]!\\>");
    if (redact(safe) !== safe)
        return REDACTED_VALUE;
    return boundText(safe, MAX_VALUE_CHARS);
}
