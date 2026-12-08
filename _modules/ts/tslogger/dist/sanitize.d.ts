export declare const REDACTED_VALUE = "[REDACTED: value matched a credential pattern]";
/** Cut text to limit characters with a marker naming the full length in characters. */
export declare function boundText(text: string, limit: number): string;
/**
 * Redact credential-shaped text as a whole value, then bound the length.
 *
 * A lone surrogate becomes "?", and CR, LF and the CMTrace record terminator are escaped so a
 * value cannot split or forge a record. When any credential-shaped substring is found the whole
 * value is replaced by REDACTED_VALUE. Use redact() to keep the rest of a long body.
 */
export declare function scrub(text: string): string;
