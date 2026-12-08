import type { LogRecord, LogSink } from "./types.js";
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
/**
 * Run fn inside a fresh execution scope and pass it that scope's transcript. The caller keeps the
 * transcript and exports it after fn settles; records logged by fn and everything it awaits are
 * appended to it, and records of any other execution are not.
 */
export declare function runWithTranscript<T>(fn: (transcript: Transcript) => T, options?: TranscriptOptions): T;
/** The transcript of the execution scope that is current, or undefined outside any scope. */
export declare function currentTranscript(): Transcript | undefined;
/** Register once through configureLogging({ sinks }); it appends to the current execution's transcript. */
export declare const transcriptSink: LogSink;
