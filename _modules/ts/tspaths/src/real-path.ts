import { realpathSync } from "node:fs";
import { resolve } from "node:path";

/** Resolve existing symlinks; retain the lexical absolute path only when absent. */
export function realPathIfPresent(value: unknown): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new TypeError("Path must be a non-empty string.");
  }
  const absolute = resolve(value);
  try {
    return realpathSync(absolute);
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error
        && (error.code === "ENOENT" || error.code === "ENOTDIR")) {
      return absolute;
    }
    throw error;
  }
}
