/**
 * transcript.ts - an in-memory transcript of one execution's log records.
 *
 *   configureLogging({ sinks: [transcriptSink] });          // once, at startup
 *   const text = await runWithTranscript(async transcript => {
 *     await doWork();                                       // anything it logs lands in this transcript
 *     return transcript.toText();                           // redacted export for the host to persist
 *   });
 *
 * Isolation comes from AsyncLocalStorage, not from a global buffer or a per-execution target:
 * transcriptSink is one shared sink that appends each record to the transcript of the execution
 * scope that is current when the record is logged, and does nothing outside any scope. Two
 * overlapping executions therefore never see each other's records. The file output, rotation and
 * caller attribution of log() are untouched; the transcript is an extra delivery, like any sink.
 *
 * Node only: a browser has no AsyncLocalStorage, so the browser entry carries no transcript.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { redact, redactData } from "./redaction.js";
import type { LogRecord, LogSink } from "./types.js";

const DEFAULT_MAX_RECORDS = 1000;

export interface TranscriptOptions {
  /** Most records kept; the oldest are evicted first and counted by dropped(). Default 1000. */
  readonly maxRecords?: number;
}

/** The records one execution logged, with a redacted export. */
export interface Transcript {
  /** A frozen copy of the kept records, oldest first. */
  records(): readonly LogRecord[];
  /** How many records were evicted because maxRecords was reached. */
  dropped(): number;
  /** One redacted line per record: [component] LEVEL: message. */
  toText(): string;
  /** One redacted JSON object per line: level, target, component, context, source, line, message, data. */
  toJsonLines(): string;
}

interface Scope {
  readonly transcript: Transcript;
  readonly append: (record: LogRecord) => void;
}

const executionScope = new AsyncLocalStorage<Scope>();

function createScope(maxRecords: number): Scope {
  const kept: LogRecord[] = [];
  let dropped = 0;
  const transcript: Transcript = {
    records: () => Object.freeze([...kept]),
    dropped: () => dropped,
    toText: () => kept
      .map(record => `[${record.component}] ${record.level.toUpperCase()}: ${redact(record.message)}`)
      .join("\n"),
    toJsonLines: () => kept
      .map(record => JSON.stringify({
        level: record.level,
        target: record.target,
        component: record.component,
        context: record.context,
        source: record.source,
        line: record.line,
        message: redact(record.message),
        ...(record.data ? { data: redactData(record.data) } : {}),
      }))
      .join("\n"),
  };
  const append = (record: LogRecord): void => {
    kept.push(record);
    if (kept.length > maxRecords) {
      kept.shift();
      dropped++;
    }
  };
  return { transcript, append };
}

/**
 * Run fn inside a fresh execution scope and pass it that scope's transcript. The caller keeps the
 * transcript and exports it after fn settles; records logged by fn and everything it awaits are
 * appended to it, and records of any other execution are not.
 */
export function runWithTranscript<T>(fn: (transcript: Transcript) => T, options: TranscriptOptions = {}): T {
  const maxRecords = options.maxRecords ?? DEFAULT_MAX_RECORDS;
  if (!Number.isInteger(maxRecords) || maxRecords < 1) {
    throw new RangeError("maxRecords must be a positive integer.");
  }
  const scope = createScope(maxRecords);
  return executionScope.run(scope, () => fn(scope.transcript));
}

/** The transcript of the execution scope that is current, or undefined outside any scope. */
export function currentTranscript(): Transcript | undefined {
  return executionScope.getStore()?.transcript;
}

/** Register once through configureLogging({ sinks }); it appends to the current execution's transcript. */
export const transcriptSink: LogSink = record => {
  executionScope.getStore()?.append(record);
};
