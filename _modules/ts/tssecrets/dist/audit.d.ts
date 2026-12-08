export declare const AUDIT_TARGET = "tssecrets";
/**
 * 'file:function' of the first stack frame outside this package, the code that called the
 * tssecrets function. Called synchronously at the top of each public function, before any await,
 * so the frames are intact.
 */
export declare function captureCaller(): string;
export interface AuditFields {
    readonly event: string;
    readonly name: string;
    readonly outcome: string;
    readonly caller: string;
    readonly durationMs?: number;
    /** Non-value context only: an exception class name or a result count. */
    readonly detail?: string;
}
export declare function audit(fields: AuditFields): void;
