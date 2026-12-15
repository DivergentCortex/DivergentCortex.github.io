import { readFileSync, statSync } from "node:fs";
import { isAbsolute } from "node:path";
import { log } from "../../tslogger/dist/index.js";
import { joinPath, normalizeRelativeName, resolvePath } from "../../tspaths/dist/index.js";
import { isConfig } from "./config.js";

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
export class ConfigFileError extends TypeError {
  readonly file: string;
  readonly causeType: string;
  readonly causeCode: string;
  constructor(message: string, file: string, causeType: string, causeCode: string) {
    super(message);
    this.name = "ConfigFileError";
    this.file = file;
    this.causeType = causeType;
    this.causeCode = causeCode;
  }
}

function describe(error: unknown): string {
  if (error instanceof Error && "code" in error && typeof error.code === "string") return error.code;
  return error instanceof Error ? error.name : "UNKNOWN";
}

function normalizeNames(files: readonly string[]): string[] {
  if (!Array.isArray(files) || files.length === 0) throw new TypeError("Config file set requires a non-empty file list.");
  const seen = new Set<string>();
  for (const entry of files as readonly unknown[]) {
    const name = normalizeRelativeName(entry as string);
    if (seen.has(name)) throw new RangeError(`Duplicate config file name: ${name}`);
    seen.add(name);
  }
  return [...seen].sort();
}

/**
 * Explicit-file-set config loader with a metadata signature. The signature is a JSON
 * string over sorted [name, mtimeMs, size] triples, so an edit that leaves a file's
 * mtime and byte size unchanged is NOT detected. A load that fails for any reason
 * (missing file, malformed JSON, non-object, assemble rejection, or the tree changing
 * during the load) throws and leaves current() on the last good snapshot.
 */
export function createConfigFileSet<T>(options: ConfigFileSetOptions<T>): ConfigFileSet<T> {
  const { root: rawRoot, files: rawFiles, assemble } = options;
  if (typeof rawRoot !== "string" || !rawRoot.trim()) throw new TypeError("Config file set root must be a non-empty string.");
  if (typeof assemble !== "function") throw new TypeError("Config file set requires an assemble callback.");
  if (!isAbsolute(rawRoot)) throw new RangeError("Config file set root must be an absolute path.");
  const root = resolvePath(rawRoot);
  const names = normalizeNames(rawFiles);
  const paths = names.map(name => joinPath(root, name));
  let last: ConfigSnapshot<T> | undefined;
  let loading = false;
  // Failure context for the error record: which step and which declared file. Names only, never content.
  let phase = "idle";
  let currentFile = "-";

  function signatureOf(step: string): string {
    phase = step;
    const triples = paths.map((path, index) => {
      currentFile = names[index];
      const stat = statSync(path);
      if (!stat.isFile()) throw new TypeError(`Config path is not a file: ${names[index]}`);
      return [names[index], stat.mtimeMs, stat.size];
    });
    return JSON.stringify(triples);
  }

  function load(): ConfigSnapshot<T> {
    if (loading) throw new Error("Config file set load is not re-entrant.");
    loading = true;
    phase = "begin";
    currentFile = "-";
    try {
      log(`Config file set load starting: root=${root}, files=${names.length}, cached=${last !== undefined}`, "debug");
      const signature = signatureOf("stat");
      if (last !== undefined && last.signature === signature) {
        log(`Config file set cache hit: root=${root}, files=${names.length}`, "debug");
        return last;
      }
      const parsed = new Map<string, ConfigFileObject>();
      phase = "read";
      names.forEach((name, index) => {
        currentFile = name;
        log(`Reading config file: root=${root}, file=${name}`, "debug");
        let loaded: unknown;
        try {
          loaded = JSON.parse(readFileSync(paths[index], "utf8"));
        } catch (error: unknown) {
          // Wrap without the original message: JSON.parse messages can quote file content.
          throw new ConfigFileError(`Config file unreadable or malformed: ${name} (${describe(error)})`, name,
            error instanceof Error ? error.name : typeof error, describe(error));
        }
        if (!isConfig(loaded)) throw new ConfigFileError(`Config file must contain a JSON object: ${name}`, name, "JsonShape", "NOT_OBJECT");
        parsed.set(name, Object.freeze(loaded));
      });
      phase = "assemble";
      currentFile = "-";
      log(`Assembling config: root=${root}, files=${names.length}`, "debug");
      const value = assemble(parsed);
      if (signatureOf("recheck") !== signature) throw new Error("Config tree changed during load.");
      phase = "publish";
      currentFile = "-";
      log(`Publishing config snapshot: root=${root}, files=${names.length}, replacing=${last !== undefined}`, "info");
      last = Object.freeze({ signature, value });
      log(`Config file set published: root=${root}, files=${names.length}`, "info");
      return last;
    } catch (error: unknown) {
      const type = error instanceof Error ? error.name : typeof error;
      const origin = error instanceof ConfigFileError ? `, causeType=${error.causeType}, causeCode=${error.causeCode}` : "";
      log(`Config file set load failed; last good retained=${last !== undefined}: root=${root}, phase=${phase}, file=${currentFile}, type=${type}, code=${describe(error)}${origin}`, "error");
      throw error;
    } finally {
      loading = false;
    }
  }

  return { load, current: () => last };
}
