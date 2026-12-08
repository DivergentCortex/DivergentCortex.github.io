import { getScriptRoot, joinPath, resolvePath } from "../../../tspaths/dist/index.js";

export const EXAMPLE_ROOT = getScriptRoot();
export const LOG_FILE = resolvePath("logs", "tool.tsmcp.example.log");
export const PROBE_LOG = resolvePath("logs", "tool.tsmcp.probe.log");
export const SERVER_FILE = joinPath(EXAMPLE_ROOT, "minimal_server.js");
export const TEST_LOG = resolvePath("logs", "tool.tsmcp.tests.log");
