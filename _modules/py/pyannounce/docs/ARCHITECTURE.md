# pyannounce architecture

## Boundary

`pyannounce` composes a notice and asks Synapse to post it. Synapse owns the thread write, the destination list and the wake policy. This module never opens Synapse's database and imports nothing from Synapse.

```
caller script or service
   | writes its own CMTrace log (shlogger, pylogger)
   v
pyannounce.read_run_records(log_file, pid)     this run's info/warning/error records
pyannounce.compose_announcement(...)           title, initiator, records, optional reconnect line
pyannounce.announce(...)                       runs Synapse's announcer as a child process
   v
<MYELINDRITE_ROOT>/synapse/scripts/announce_launch.py --event ... --event-all-projects
   v
Synapse thread of every project that holds agents, sender synapse-launcher, kind announcement
```

## Why the body comes from the log

A notice written by hand in each script can say something the script never checked. On 2026-12-17 a reboot notice told twenty project threads that Axon had failed and that every seat must reconnect; Axon was running and no reconnect was needed. Building the body from the run's own records removes the second, hand-written account: the notice and the log cannot disagree.

## The one Synapse-specific place

`_synapse_announcer()` in `announce.py` locates Synapse's Python and its `announce_launch.py` under `MYELINDRITE_ROOT` (default `~/projects/cortex-plugins/myelindrite`), the same lookup each reboot script used to carry. When Synapse serves announcements through its API, that function and the `run_command` call in `announce()` are the only code that changes; no caller changes.

## Failure handling

| Situation | Result |
|---|---|
| Unknown outcome, empty service or action | `ValueError` before anything is sent: a caller mistake |
| Run log missing or unreadable | Warning logged, notice sent with no records |
| Synapse announcer not installed | `AnnounceResult(delivered=False)`, warning logged |
| Announcer exits non-zero | `AnnounceResult(delivered=False)` with its last output line, error logged |
| Announcer hangs past 120 s | Process group killed by pyprocess, `delivered=False`, error logged |

## Logging

The module calls `log()` and never `init_log`. The command line opens the caller's own log by name (`--log-name`, resolved from `--caller`), so the announcement step is recorded in the same file as the run. A Python caller has already opened its log.

## Dependencies

`pylogger` (log, scrub), `pyprocess` (run_command), `pypaths` (command line bootstrap). No third-party packages.
