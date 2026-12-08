/**
 * types.ts - the record, sink and option types shared by the Node and browser entries.
 * Imports nothing, so any bundle target can load it.
 */
export type LogLevel = "info" | "success" | "warning" | "error" | "verbose" | "debug" | "emergency" | "alert" | "critical" | "notice";
export interface LogRecord {
    readonly message: string;
    readonly level: LogLevel;
    readonly target: string;
    readonly component: string;
    readonly context: string;
    readonly source: string;
    readonly line: number;
    readonly data?: Readonly<Record<string, unknown>>;
}
export interface LazyLogTarget {
    readonly path: string;
    readonly component?: string;
}
export type LogSink = (record: LogRecord) => void | Promise<void>;
export interface LoggingConfiguration {
    readonly context?: () => string | undefined;
    readonly target?: (name: string) => LazyLogTarget | undefined;
    readonly stderrLevels?: readonly LogLevel[];
    readonly sinks?: readonly LogSink[];
}
/** Per-call overrides. All optional; omitting them preserves prior behavior. */
export interface LogOptions {
    /** Structured relay data; not added to the CMTrace message. */
    data?: Readonly<Record<string, unknown>>;
    /** Which registered target to write to. Omitted means the default. */
    target?: string;
    /** Overrides the CMTrace component field, otherwise the calling stack frame. */
    component?: string;
    /** Overrides the CMTrace context field, otherwise the OS user (Node) or "browser". */
    context?: string;
    /**
     * Internal provenance control: extra stack frames to skip when locating the originating frame.
     *
     * Caller attribution reads the frame that called log(). Application code calls log()
     * directly and leaves this unset.
     */
    depth?: number;
}
