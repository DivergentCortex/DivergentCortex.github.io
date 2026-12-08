import { error } from "../result.js";
import { serve } from "./server.js";

await serve().catch(cause => {
  error(`Stdio example startup failed: ${cause instanceof Error ? cause.message : String(cause)}`);
  process.exitCode = 1;
});
