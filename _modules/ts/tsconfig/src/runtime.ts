import * as os from "node:os";
import { joinPath, ensureDirectory } from "../../tspaths/dist/index.js";
import { log } from "../../tslogger/dist/index.js";
import { getEnv } from "./env.js";
import { resolveConfigPath } from "./paths.js";

const MODE_ALIASES: Readonly<Record<string, string>> = {
  prod: "production", production: "production", dev: "development", development: "development",
  local: "development", test: "test", testing: "test", ci: "test", stage: "staging", staging: "staging",
};

export interface RuntimeContext {
  host: string;
  user: string;
  pid: number;
  platform: string;
  runtime_mode: string;
  temp_workspace: string;
}

export function detectRuntimeMode(defaultValue = "development"): string {
  const candidate = ["TS_RUNTIME_MODE", "RUNTIME_MODE", "APP_MODE", "NODE_ENV", "ENV"]
    .map(name => getEnv(name)).find(value => value !== undefined) ?? defaultValue;
  if (!candidate.trim()) throw new TypeError("Runtime mode cannot be empty.");
  const mode = candidate.trim().toLowerCase();
  return Object.hasOwn(MODE_ALIASES, mode) ? MODE_ALIASES[mode] : mode;
}

export function getTempWorkspace(name = "tsconfig", create = false): string {
  if (!name.trim()) throw new TypeError("Workspace name cannot be empty.");
  const candidate = ["TS_TEMP_WORKSPACE", "TEMP_WORKSPACE", "TMP_WORKSPACE"]
    .map(key => getEnv(key)).find(value => value !== undefined);
  const workspace = resolveConfigPath(candidate ?? joinPath(os.tmpdir(), name.trim()));
  if (!create) return workspace;
  try {
    log(`Creating temporary workspace: path=${workspace}`, "debug");
    ensureDirectory(workspace);
    log(`Temporary workspace ready: path=${workspace}`, "debug");
    return workspace;
  } catch (error: unknown) {
    const code = error instanceof Error && "code" in error ? String(error.code) : "UNKNOWN";
    log(`Temporary workspace creation failed: path=${workspace}, code=${code}`, "error");
    throw error;
  }
}

export function getRuntimeContext(workspaceName = "tsconfig", createWorkspace = false): RuntimeContext {
  return {
    host: getEnv("HOSTNAME") || getEnv("COMPUTERNAME") || os.hostname(),
    user: getEnv("USER") || getEnv("USERNAME") || getEnv("LOGNAME") || os.userInfo().username,
    pid: process.pid,
    platform: process.platform === "win32" ? "windows" : process.platform,
    runtime_mode: detectRuntimeMode(),
    temp_workspace: getTempWorkspace(workspaceName, createWorkspace),
  };
}
