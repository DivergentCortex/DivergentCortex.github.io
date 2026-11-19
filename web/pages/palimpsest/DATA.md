# Palimpsest data

## System (example values)
- Health signals: label, value, tone (ok, warning, critical, quiet), note, sent ready by the endpoint. The page does not count services or alerts.
- Each service carries its own tone: running, idle and scheduled are ok; failed or stopped are warning or critical.

## Source adapters (v7) — real-shaped
- Endpoint: GET /api/adapter/status → { ok, rows[], returned, available, offset, complete, next_offset }. One row per source (16 on Nov 17).
- Tile reads: source, kind (tail | documents), adapter_state, freshness, percent_done, files_done, files_discovered, failures_since_success, last_error, last_failure_at. Detail adds roots, indexed_lines, changes_24h, new_keys, missing_keys, current_file_path.
- Tone: failures_since_success > 0 → critical; freshness not current → warning; else ok. A last_error with failures_since_success 0 is history (sodium tag), not a fault.
- Public build: home shown as ~, project and session names removed from roots, paths and errors.
- Performance: the endpoint took 19.5 s on Nov 17 (operator measurement). Pipeline must not wait on it; show the last result while it refreshes, and make the endpoint faster or cached.
