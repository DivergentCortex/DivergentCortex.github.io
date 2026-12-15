# pydates Architecture

## Architectural Role

`pydates` enforces the fleet-wide date computation boundary. In distributed systems, date formats and timezones drift rapidly when individual microservices or database queries re-parse and re-format temporal fields.

`pydates` provides a single authoritative transformation pass:
1. Inbound data arrives from external APIs, message buses, CLI parameters, or file streams.
2. The ingestion handler passes the raw value to `normalize_ingestion_date` or `coerce_date`.
3. The normalized local readable string is persisted; the timezone-aware datetime is an in-memory ingestion intermediate.
4. Downstream API endpoints transport the pre-computed value; SQL views and frontends render it directly without date conversions or arithmetic.

## Runtime Job Clock

`job_clock.py` owns the pure `utc_job_timestamp` operation. It reads
`datetime.now(timezone.utc)` and formats the result with second resolution.
It has no logger, configuration or ingestion dependency. The UTC text names
runtime jobs only; stored-date conversion remains at the ingestion boundary.
See the [API contract](README.md#runtime-job-identity) for format and collision limits.

## Runtime Reset Clock

`reset_clock.py` owns `now_epoch_ms`, `elapsed_ms` and `next_local_clock_epoch_ms`.
It reads `time.time_ns()` and uses the process local time zone to find the next
local wall-clock time, rolling a passed target forward by calendar day. It has no
logger, configuration or ingestion dependency, and it returns epoch milliseconds
for runtime scheduling only. See the [API contract](README.md#runtime-epoch-clock-and-reset-time).

## Parsing and Local Time

`dates.py` matches text against one regular expression, the grammar of the
[dates contract](../../../docs/architecture/dates-contract.md), and builds the
datetime from its parts. The local offset is resolved for each input instant with
`astimezone()`: a value without an offset is local wall clock, and a value with
one is converted to local time. Text outside the grammar raises `TypeError`.

## Reference Documentation

- [API Reference](README.md)
- [File Map](INDEX.md)
- [Module History](CHANGELOG.md)
- Technical contract: [dates-contract.md](../../../docs/architecture/dates-contract.md)
