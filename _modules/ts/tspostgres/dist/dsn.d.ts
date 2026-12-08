import type { ClientConfig } from "pg";
export declare class DsnFormatError extends Error {
    constructor();
}
export interface ClientOverrides {
    /** Shown in pg_stat_activity; the keyword replaces any value in the stored DSN, as psycopg does. */
    readonly applicationName: string;
    /** Server options added to the DSN's own (a stored search_path survives), e.g. -c statement_timeout=N. */
    readonly options?: string;
    readonly connectTimeoutMs: number;
}
/**
 * The node-postgres client config for one connection: the stored DSN's settings with the caller's
 * overrides applied. The result holds the credential and must go straight to `new Client(...)`.
 */
export declare function resolveClientConfig(dsn: string, overrides: ClientOverrides): ClientConfig;
