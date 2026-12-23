# pyannounce

One announcement for the whole fleet. A script or service says what it did and how it ended, and `pyannounce` posts one notice to the thread of every project that holds agents. It is for anything that needs to tell the fleet something happened: reboots, deploys, cutovers, scheduled jobs.

## Rules it enforces

| Rule | How |
|---|---|
| The notice says only what the caller recorded | The body is built from the caller's own CMTrace log records for that run |
| Projects with agents only | Synapse's announcer chooses the destinations (`--event-all-projects`) |
| No wake | The post goes out as the launcher; Synapse wakes nobody for it while `notify.wake.launcher_announcements_enabled` is false, its default |
| Reconnect only when it is true | The reconnect line is written only when the caller names the MCP server whose adapter code changed |
| An announcement cannot fail the work | Delivery failures are returned and logged, never raised |

## From a shell script

```bash
source "$PROJECT_ROOT/_modules/sh/shlogger/index.sh"
init_log "ops.reboot" true          # true: echo to the operator's terminal
...                                  # do the work, log each step and the result

PYTHONPATH="$PROJECT_ROOT/_modules/py" python3 -m pyannounce \
  --project-root "$PROJECT_ROOT" --caller "$0" --log-name ops.reboot \
  --service "Axon" --action reboot --outcome succeeded \
  --log-file "$CMLOG_PATH" --pid $$ \
  --initiator "Operator (run from a terminal)"
```

`CMLOG_PATH` is set by shlogger's `init_log`. `--pid $$` selects the records this run wrote. Add `--reconnect-server axon` only when the adapter code changed. `--render-only` prints the notice and posts nothing.

Exit status: `0` delivered, `1` not delivered, `2` bad arguments. A script reports the status and carries on; it does not fail its own work over it.

## From Python

```python
from pyannounce import announce, read_run_records

records = read_run_records(log_file, os.getpid())
result = announce(project_root, "Synapse", "deploy", "succeeded", records=records, log_file=log_file)
if not result.delivered:
    log(f"Deploy notice not delivered: {result.detail}", "warning")
```

## Exports

- `announce(project_root, service, action, outcome, *, records, initiator, reconnect_server, log_file) -> AnnounceResult`
- `read_run_records(log_file, pid) -> list[RunRecord]`
- `compose_announcement(service, action, outcome, records, *, initiator, reconnect_server, log_file) -> (topic, body)`
- `OUTCOMES`: `started`, `succeeded`, `failed`, `refused`
- `AnnounceResult(delivered, detail, topic, body)`, `RunRecord(time, level, message)`

## What the notice looks like

```
[Axon reboot FAILED]

- Initiator: Operator (run from a terminal)
- 12:03:30.059 info: Axon reboot requested unit=cortex-axon-governor.service
- 12:04:36.260 error: Axon did not come back ready state=active endpoint_http=000
- Log: /path/to/logs/ops.reboot_20261217.log
```

Info, warning and error records are included; verbose and debug are not. Text is scrubbed of credentials, each record is cut at 400 characters, and the newest 40 records are kept.
