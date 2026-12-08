/** UTC clock text for runtime job identifiers, not persisted dates. */
/**
 * Return current UTC as YYYY-MM-DDTHH-MM-SS-mmm, filename safe.
 *
 * Mirrors pydates.utc_backup_timestamp. Milliseconds are truncated.
 */
export declare function utcBackupTimestamp(): string;
/**
 * Return current UTC as YYYYmmddHHMMSS, with second resolution.
 *
 * Mirrors pydates.utc_job_timestamp. This runtime identity clock does not
 * convert ingested or stored dates. Multiple calls within one second may
 * return the same value.
 */
export declare function utcJobTimestamp(): string;
/**
 * Return current UTC as a standard ISO 8601 instant (YYYY-MM-DDTHH:mm:ss.sssZ).
 *
 * No Python mirror exists yet. This runtime clock does not convert ingested
 * or stored dates.
 */
export declare function utcIsoTimestamp(): string;
