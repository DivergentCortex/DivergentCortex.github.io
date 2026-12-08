/** A process instance, not a credential or a caller-selected Synapse identity. */
export interface ProcessIdentity {
    readonly bootId: string;
    readonly pidNamespace: string;
    readonly pid: number;
    readonly startTicks: number;
    readonly ppid: number;
    readonly realUid: number;
    readonly effectiveUid: number;
}
/** Kernel ancestry evidence without requiring a namespace handle for each ancestor. */
export interface ProcessLink {
    readonly pid: number;
    readonly startTicks: number;
    readonly ppid: number;
    readonly realUid: number;
    readonly effectiveUid: number;
}
/**
 * True for a ProcessIdentity, false for a ProcessLink. Python tells them apart with isinstance
 * on two dataclasses; these are structural interfaces, so the namespace evidence is the tell.
 */
export declare function isProcessIdentity(value: ProcessIdentity | ProcessLink): value is ProcessIdentity;
/**
 * Value equality of two process records of the same kind; a ProcessIdentity never equals a
 * ProcessLink. Python gets this from dataclass `==`; JavaScript objects compare by reference.
 */
export declare function sameProcess(a: ProcessIdentity | ProcessLink, b: ProcessIdentity | ProcessLink): boolean;
/** OS evidence is unavailable or changed; callers must refuse attribution. */
export declare class ProcessInspectionError extends Error {
    constructor(message: string);
}
/** The OS confirms this process is absent or has exited. */
export declare class ProcessNotRunning extends ProcessInspectionError {
}
/**
 * Read Linux procfs evidence consistently (stat read twice and compared); never
 * consults argv or environment. Port of pyprocess inspect_process.
 */
export declare function inspectProcess(pid: number): ProcessIdentity;
/**
 * Read and recheck birth/parent/owner; this is not a complete host identity.
 * Port of pyprocess inspect_process_link.
 */
export declare function inspectProcessLink(pid: number): ProcessLink;
