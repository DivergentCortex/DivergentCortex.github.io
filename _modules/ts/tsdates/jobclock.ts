/** UTC clock text for runtime job identifiers, not persisted dates. */

function pad(value: number, width: number): string {
  return String(value).padStart(width, "0");
}

/**
 * Return current UTC as YYYY-MM-DDTHH-MM-SS-mmm, filename safe.
 *
 * Mirrors pydates.utc_backup_timestamp. Milliseconds are truncated.
 */
export function utcBackupTimestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, "-").slice(0, 23);
}

/**
 * Return current UTC as YYYYmmddHHMMSS, with second resolution.
 *
 * Mirrors pydates.utc_job_timestamp. This runtime identity clock does not
 * convert ingested or stored dates. Multiple calls within one second may
 * return the same value.
 */
export function utcJobTimestamp(): string {
  const now = new Date();
  return (
    pad(now.getUTCFullYear(), 4) +
    pad(now.getUTCMonth() + 1, 2) +
    pad(now.getUTCDate(), 2) +
    pad(now.getUTCHours(), 2) +
    pad(now.getUTCMinutes(), 2) +
    pad(now.getUTCSeconds(), 2)
  );
}

/**
 * Return current UTC as a standard ISO 8601 instant (YYYY-MM-DDTHH:mm:ss.sssZ).
 *
 * No Python mirror exists yet. This runtime clock does not convert ingested
 * or stored dates.
 */
export function utcIsoTimestamp(): string {
  return new Date().toISOString();
}
