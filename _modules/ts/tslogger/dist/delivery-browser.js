/**
 * delivery-browser.ts - the browser binding of the delivery core.
 *
 * The error channel is console.error. The sink scope is a depth counter, so it covers a sink's
 * synchronous diagnostics; a browser sink must not log after an await.
 */
import { createDelivery } from "./delivery-core.js";
let sinkDepth = 0;
export const { configureLogging, reportLogFailure, configuredContext, configuredTarget, deliverRecord } = createDelivery({
    writeError: line => { console.error(line); },
    runInSinkScope: fn => {
        sinkDepth++;
        try {
            return fn();
        }
        finally {
            sinkDepth--;
        }
    },
    inSinkScope: () => sinkDepth > 0,
});
