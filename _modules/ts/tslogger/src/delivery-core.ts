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

export function createDelivery(platform: DeliveryPlatform): Delivery {
  let configuration: LoggingConfiguration = {};

  function configureLogging(value: LoggingConfiguration): void {
    configuration = {
      ...value,
      stderrLevels: [...(value.stderrLevels ?? [])],
      sinks: [...new Set(value.sinks ?? [])],
    };
  }

  function reportLogFailure(stage: string): void {
    try {
      platform.writeError(`[tslogger] ${stage} failed`);
    } catch {
      // The error channel is the last diagnostic path; logging never changes host outcomes.
    }
  }

  function configuredContext(): string | undefined {
    try {
      return configuration.context?.();
    } catch {
      reportLogFailure("context provider");
      return undefined;
    }
  }

  function configuredTarget(name: string): LazyLogTarget | undefined {
    try {
      return configuration.target?.(name);
    } catch {
      reportLogFailure("target provider");
      return undefined;
    }
  }

  function deliverRecord(record: LogRecord): void {
    if (configuration.stderrLevels?.includes(record.level)) {
      try {
        platform.writeError(`[${record.component}] ${record.level.toUpperCase()}: ${record.message}`);
      } catch {
        reportLogFailure("stderr mirror");
      }
    }
    // A sink may itself log, including after an await. Keep that diagnostic out of the same
    // relay instead of feeding it back in.
    if (platform.inSinkScope()) return;
    const sinks = configuration.sinks ?? [];
    platform.runInSinkScope(() => {
      // A failure names the sink by its registration position in the configured list and never
      // carries the record or the error text, which may hold sensitive detail.
      sinks.forEach((sink, index) => {
        const stage = `sink[${index}]`;
        try {
          void Promise.resolve(sink(record)).catch(() => reportLogFailure(stage));
        } catch {
          reportLogFailure(stage);
        }
      });
    });
  }

  return { configureLogging, reportLogFailure, configuredContext, configuredTarget, deliverRecord };
}
