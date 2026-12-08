export interface PostgresSettings {
    /** Connections the pool keeps open while idle. */
    readonly poolMin: number;
    /** Connections the pool may hold at once. */
    readonly poolMax: number;
    /** Seconds a lease waits for a free connection before failing. */
    readonly poolTimeoutSeconds: number;
    /** Server-side statement_timeout applied to every pooled connection. */
    readonly statementTimeoutMs: number;
    /** Milliseconds one physical connection attempt may take, so an unreachable database never stalls. */
    readonly connectTimeoutMs: number;
    /** Seconds an idle connection above poolMin is kept before the pool closes it. */
    readonly poolMaxIdleSeconds: number;
}
export declare const DEFAULT_SETTINGS: PostgresSettings;
/** Throw DatabaseConfigurationError unless every bound holds. */
export declare function validateSettings(settings: PostgresSettings): PostgresSettings;
/**
 * Read the process-wide settings once, without logging values. The caller's overrides win over the
 * TSPOSTGRES_* environment variables, which win over the defaults.
 */
export declare function loadSettings(overrides?: Partial<PostgresSettings>): PostgresSettings;
