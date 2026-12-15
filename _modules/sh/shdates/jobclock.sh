#!/usr/bin/env bash
# jobclock.sh - UTC clock text for runtime job identifiers, not persisted dates.

# utc_backup_timestamp - current UTC as YYYY-MM-DDTHH-MM-SS-mmm, filename safe.
utc_backup_timestamp() {
  date -u '+%Y-%m-%dT%H-%M-%S-%3N'
}

# utc_job_timestamp - current UTC as YYYYmmddHHMMSS; calls within one second may match.
utc_job_timestamp() {
  date -u '+%Y%m%d%H%M%S'
}
