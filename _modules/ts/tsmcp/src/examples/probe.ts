import { initLog } from "../../../tslogger/dist/index.js";
import { error } from "../result.js";
import { probe } from "./client.js";
import { PROBE_LOG } from "./paths.js";

initLog(PROBE_LOG, true);
await probe().catch(cause => {
  error(`Live probe failed: ${cause instanceof Error ? cause.message : String(cause)}`);
  process.exitCode = 1;
});
