import type { SecretBackend, SecretEntry } from "./backend.js";
export declare const APPLICATION = "cortex-fleet";
export interface SecretServiceOptions {
    /** Deadline for one whole operation, connection included. */
    readonly timeoutMs?: number;
}
export declare class SecretServiceBackend implements SecretBackend {
    #private;
    readonly name = "secretservice";
    constructor(options?: SecretServiceOptions);
    available(): Promise<boolean>;
    get(name: string): Promise<Buffer>;
    set(name: string, value: Buffer, metadata: Readonly<Record<string, string>>): Promise<void>;
    list(): Promise<SecretEntry[]>;
    lookup(name: string): Promise<SecretEntry | null>;
    remove(name: string): Promise<void>;
}
