/**
 * Error types for canonical process identity resolution.
 *
 * Port of py/pyidentity/errors.py.
 */
/**
 * No identity may be inferred or allocated after a failed association.
 *
 * Counterpart: py/pyidentity/errors.py:5-10. Python subclasses ValueError; JavaScript has no
 * ValueError, so this extends Error.
 */
export declare class BindingRefused extends Error {
    constructor(message: string);
}
/** type(exc).__name__ */
export declare function errorType(exc: unknown): string;
/** An f-string prints a missing value as None. */
export declare function shown(value: unknown): string;
/**
 * A refusal's fixed reason, otherwise only the exception class. A driver error can carry a DSN or
 * token in its message, so only a BindingRefused reason is logged.
 */
export declare function failureDetail(exc: unknown): string;
/** Reason code to log sentence. The same table as py/pyidentity/errors.py _REFUSAL_WORDS. */
export declare const REFUSAL_WORDS: Readonly<Record<string, string>>;
/** Error class name to log sentence. The same table as py/pyidentity/errors.py _TYPE_WORDS. */
export declare const TYPE_WORDS: Readonly<Record<string, string>>;
/**
 * The reason an identity operation was refused, in plain words, for a log line.
 *
 * A BindingRefused carries a fixed reason code that is mapped to a sentence; any other error is
 * described by its class alone, because its message can carry a DSN or token.
 */
export declare function refusalWords(error: unknown): string;
