# Palimpsest samples (public copy)

Real responses from the v7 API, captured by `scripts/cap-data.ps1` (repo DivergentCortex/palimpsest-v7, commit 78c8035, run of Nov 18 07:26). Each file is one route's response as sent. `mock-endpoint.js` serves them when `config/api.json` has `"mode": "mock"`.

Cleaned for the public site, nothing else changed:
- home paths → `~`; login name → `operator`; machine hostname → `workstation`
- 279 session, agent and record UUIDs replaced with stand-ins `00000000-0000-4000-8000-NNNNNNNNNNNN`. The same original id gets the same stand-in in every file, so ids still join across routes.

Not here (see `../../API_SAMPLES_INDEX.md` for their fields): `claude-sessions`, `codex-context-sessions`, `ingest-file-state` (4.9–27 MB), `claude-alerts` (times out), the eight corpus routes that carry chat text (left out on purpose).

These are example values. Builders copy field names and shapes, never the numbers.
