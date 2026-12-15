import type { ErrorCode, ErrorDefinition } from "./codes.js";
export interface PublicError {
    code: ErrorCode;
    message: string;
}
export interface PublicErrorEnvelope {
    error: PublicError;
}
export interface ErrorFrame {
    readonly filename: string;
    readonly function: string;
    readonly line: number;
}
export interface ErrorReport {
    readonly definition: ErrorDefinition;
    readonly exceptionType: string;
    readonly frames: readonly ErrorFrame[];
}
/** Discard all runtime detail rather than guessing which text is secret. */
export declare function publicError(error: unknown): PublicErrorEnvelope;
/** Snapshot the stack, outermost frame first, without reading source text or error values. */
export declare function toReport(error: unknown): ErrorReport;
