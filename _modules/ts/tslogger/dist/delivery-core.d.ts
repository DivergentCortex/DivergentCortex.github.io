/**
 * delivery-core.ts - registered context and target providers, error mirroring and sink dispatch.
 *
 * Runtime free: the two things that differ between Node and a browser (the diagnostic error
 * channel and the scope that keeps a sink's own diagnostics out of its own relay) arrive as a
 * DeliveryPlatform. delivery.ts binds Node; delivery-browser.ts binds a browser. One mechanism,
 * two bindings.
 */
import type { LazyLogTarget, LogRecord, LoggingConfiguration } from "./types.js";
export interface DeliveryPlatform {
    /** Write one diagnostic line (no trailing newline) to the runtime's error channel. */
    readonly writeError: (line: string) => void;
    /** Run fn with sink-origin diagnostics marked, so they are not relayed again. */
    readonly runInSinkScope: <T>(fn: () => T) => T;
    /** True while a sink's own diagnostics are being logged. */
    readonly inSinkScope: () => boolean;
}
export interface Delivery {
    readonly configureLogging: (value: LoggingConfiguration) => void;
    readonly reportLogFailure: (stage: string) => void;
    readonly configuredContext: () => string | undefined;
    readonly configuredTarget: (name: string) => LazyLogTarget | undefined;
    readonly deliverRecord: (record: LogRecord) => void;
}
export declare function createDelivery(platform: DeliveryPlatform): Delivery;
