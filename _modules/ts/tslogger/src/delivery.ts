/**
 * delivery.ts - the Node binding of the delivery core.
 *
 * The error channel is process.stderr. The sink scope is an AsyncLocalStorage flag, so a sink's
 * own diagnostics stay out of its relay even when it logs after an await. The mechanism itself
 * lives in delivery-core.ts and is shared with the browser binding.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { createDelivery } from "./delivery-core.js";

export type { LazyLogTarget, LogLevel, LogRecord, LogSink, LoggingConfiguration } from "./types.js";

const sinkScope = new AsyncLocalStorage<boolean>();

export const { configureLogging, reportLogFailure, configuredContext, configuredTarget, deliverRecord } =
  createDelivery({
    writeError: line => { process.stderr.write(line + "\n"); },
    runInSinkScope: fn => sinkScope.run(true, fn),
    inSinkScope: () => sinkScope.getStore() === true,
  });
