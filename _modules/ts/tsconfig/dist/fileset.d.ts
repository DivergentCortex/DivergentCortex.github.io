/** One declared JSON object file, parsed. */
export type ConfigFileObject = Readonly<Record<string, unknown>>;
/** Parsed files keyed by normalized root-relative name (forward slashes, sorted order). */
export type ConfigFileMap = ReadonlyMap<string, ConfigFileObject>;
/** One published, immutable load result. */
export interface ConfigSnapshot<T> {
    readonly signature: string;
    readonly value: T;
}
export interface ConfigFileSetOptions<T> {
    /** Absolute directory every declared file is relative to. */
    readonly root: string;
    /** Explicit root-relative JSON file names. Duplicates and escapes are rejected. */
    readonly files: readonly string[];
    /**
     * Project-owned validation and assembly. Throw to reject the whole tree. Must be
     * synchronous and must not call load() on this file set.
     */
    readonly assemble: (files: ConfigFileMap) => T;
}
export interface ConfigFileSet<T> {
    /** Stat every file, return the cached snapshot on a signature hit, else rebuild. Throws on any failure and keeps the last good snapshot. */
    load(): ConfigSnapshot<T>;
    /** Last good snapshot, or undefined before the first successful load. */
    current(): ConfigSnapshot<T> | undefined;
}
/**
 * A declared file that could not be read, parsed or accepted as a JSON object. Carries
 * the sanitized original failure (exception name and native code) as plain strings; the
 * original exception and its message are not retained because parser messages can quote
 * file content.
 */
export declare class ConfigFileError extends TypeError {
    readonly file: string;
    readonly causeType: string;
    readonly causeCode: string;
    constructor(message: string, file: string, causeType: string, causeCode: string);
}
/**
 * Explicit-file-set config loader with a metadata signature. The signature is a JSON
 * string over sorted [name, mtimeMs, size] triples, so an edit that leaves a file's
 * mtime and byte size unchanged is NOT detected. A load that fails for any reason
 * (missing file, malformed JSON, non-object, assemble rejection, or the tree changing
 * during the load) throws and leaves current() on the last good snapshot.
 */
export declare function createConfigFileSet<T>(options: ConfigFileSetOptions<T>): ConfigFileSet<T>;
