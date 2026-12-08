import { readFileSync } from "node:fs";
import { log } from "../../tslogger/dist/index.js";
import { resolveConfigPath } from "./paths.js";

export type Config = Record<string, unknown>;

export function isConfig(value: unknown): value is Config {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

export function mergeConfig(...configs: readonly (Config | null | undefined)[]): Config {
  const result: Config = {};
  for (const config of configs) {
    if (config === null || config === undefined) continue;
    if (!isConfig(config)) throw new TypeError("mergeConfig requires configuration objects.");
    for (const [key, value] of Object.entries(config)) {
      const current: unknown = Object.hasOwn(result, key) ? result[key] : undefined;
      Object.defineProperty(result, key, {
        value: isConfig(current) && isConfig(value) ? mergeConfig(current, value) : value,
        enumerable: true, configurable: true, writable: true,
      });
    }
  }
  return result;
}

export function loadConfig(filePath: string, defaults?: Config): Config {
  const resolved = resolveConfigPath(filePath);
  log(`Reading configuration: path=${resolved}`, "debug");
  let text: string;
  try {
    text = readFileSync(resolved, "utf8");
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      log(`Configuration absent; using defaults: path=${resolved}`, "debug");
      return mergeConfig(defaults);
    }
    const code = error instanceof Error && "code" in error ? String(error.code) : "UNKNOWN";
    log(`Configuration read failed: path=${resolved}, category=read, code=${code}`, "error");
    throw error;
  }
  try {
    const loaded: unknown = JSON.parse(text);
    if (!isConfig(loaded)) throw new TypeError("Config file must contain a JSON object.");
    const result = mergeConfig(defaults, loaded);
    log(`Configuration loaded: path=${resolved}`, "debug");
    return result;
  } catch (error: unknown) {
    const category = error instanceof SyntaxError ? "json-syntax" : "object-shape";
    log(`Configuration content invalid: path=${resolved}, category=${category}`, "error");
    throw new TypeError("Config file must contain a valid JSON object.");
  }
}
