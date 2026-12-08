/**
 * backend.ts - the credential backend contract, a port of py/pysecrets/backends/base.py.
 *
 * Interface only, no implementation. list() and lookup() return metadata, never a value, so no
 * backend can leak a value through the listing path.
 */
/** One stored credential's metadata: its name and the rotation date attribute, never a value. */
export interface SecretEntry {
    readonly name: string;
    readonly rotated: string | null;
}
export interface SecretBackend {
    readonly name: string;
    /** True when the backend answers a health probe; never throws. */
    available(): Promise<boolean>;
    /** The raw value bytes of one credential. The caller owns and should zero the buffer. */
    get(name: string): Promise<Buffer>;
    set(name: string, value: Buffer, metadata: Readonly<Record<string, string>>): Promise<void>;
    /** Metadata for every stored credential. */
    list(): Promise<SecretEntry[]>;
    /** Metadata for one credential, or null when none is stored under that name. */
    lookup(name: string): Promise<SecretEntry | null>;
    remove(name: string): Promise<void>;
}
