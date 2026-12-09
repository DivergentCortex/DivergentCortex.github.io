# Logs

Every log this repository writes sits directly in this folder. The fleet logger names each file `<name>_YYYYMMDD.log`, keeps one active file per log, and moves earlier days into the verified daily archive `logs/.archive/.log_archive_YYYY-MM-DD.zip`. Only this README is tracked; `.gitignore` covers everything else here.

## Log files

| File | Component | Written by |
|---|---|---|
| `divergentcortex.reboot_YYYYMMDD.log` | The root reboot: build check, staged builds, the site server, health checks, Synapse announcement | `reboot.sh` and `ops/reboot/*.sh` through shlogger; `ops/reboot/read_manifest_version.cjs` through jslogger; the pyversion slot read through pylogger. All three write the same file |
| `divergentcortex.site.server_YYYYMMDD.log` | The site's own `python3 -m http.server 8000`: its start, every request line, errors and its exit | `ops/reboot/site_server.sh`, started at boot by `divergentcortex-site.service` or by the reboot, through shlogger |
| `divergentcortex.reboot.log.lock` | The shlogger write lock for the reboot log | shlogger. It is not a log and holds nothing to read |

The GitHub traffic workflow writes no file here either: it runs on GitHub, and its logs, `github.traffic.collection_YYYYMMDD.log` and `github.traffic.summary_YYYYMMDD.log` through tslogger, are committed to `logs/` of the private traffic history repository (`ops/github-traffic/README.md`).

The pages write no file here. Their browser loggers post to `/api/client-log`, which the static demo does not serve, so on the demo those records go nowhere (see Known gaps).

## Reading a reboot

One reboot is one run id, `reboot-YYYYMMDD-<epoch>-<pid>`, printed on the first console line. Every line the reboot modules and the manifest reader write starts with `run=<id>`, so this pulls one run out of the day's file:

```bash
grep 'run=reboot-20261129-1795930805-1472' logs/divergentcortex.reboot_20261129.log
```

A run records each step as intent, then success or the actual failure:

| Step | Lines to look for |
|---|---|
| Request | `Reboot requested deployment=... build_only=... units=...` |
| Versions | `Changelog slot read slot=...`, `Checkout commit read sha=... tracked_files=...`, `Manifest version read folder=... manifest_version=...` or `Manifest carries no finalized version` |
| Build decision | `Build is current build=...` or `Build is stale build=... reasons=...`, then `Build check complete builds=... stale=...`. When the slot moved and a manifest did not: `Manifest version unchanged since the last build ... slot_then=... slot_now=...` |
| Build work | `Starting Dependency refresh` / `Starting Staged build`, then `succeeded` or `FAILED ... exit=... output_tail=...`, then `Staged build holds every declared output` |
| Swap | `Staged output is now served build=... previous_output=...`, then `Build record written` |
| Site server | `Site server preflight: port 8000 is free`, `... already serves ... it will be reused` or `... it will be replaced`, or `Site server preflight FAILED ... left running`; then `Site server started pid=...`, `Site server reused pid=...` or `Site server did not answer` |
| Checks | `Probing label=... kind=... url=...`, then `Probe passed` or `Probe FAILED ... reason=...` |
| Outcome | `Site healthy ... loaded_version=... slot=... sha=...` or `Reboot FAILED ... units_touched=...` |
| Announcement | `Posting lifecycle announcement outcome=... topic=...`, each `Announcement entry output:` line, then `delivered to every destination` or `NOT delivered completely exit=...`, and `Announcement receipt written path=... delivered=...` |

The internal lines of jsversion (`ManifestVersion read ...`, `ManifestVersion failed ...`) carry no run id, because the module takes no context to stamp. They sit between the run's own lines and are read by time. Carrying a context through jsversion is Fleet Commons work.

The receipt of every announcement attempt, delivered or not, is `.runtime/reboot/receipts/<run id>.json`. The build record the next reboot compares against is `.runtime/reboot/build-record.json`. Neither is a log and neither is tracked.

## Known gaps

These are logging gaps found in the pages. None is fixed by the reboot work; each needs its own change.

1. **The root page drops its site.json failure.** `index.html` loads `web/config/site.json`, and its `.catch(() => ...)` shows a notice but logs nothing, so a broken configuration leaves no record of why.
2. **Palimpsest's capture failure is not logged.** When a capture request in `web/pages/palimpsest/src/data/captureLoader.ts` fails (the `promise.catch` at line 89), the page shows the failed state and no log line records which capture failed or why.
3. **`support.js` writes to the console only.** The generated `support.js` at the root and under each page's `mockup/` reports through `console`, not the fleet logger.
4. **Axon logs as `mockup.app-shell`.** `web/pages/axon/index.html` runs through `web/mockup/app-shell.js`, which initializes the browser logger with context `mockup.app-shell`, so Axon's records do not name Axon.
5. **The browser loggers post to an endpoint the demo does not serve.** Every page's `config/client-log.json` names `/api/client-log`. On the static demo nothing answers there, so page records are lost. Visage has that route (`sites/web/api/endpoints/client_log.py`); the demo needs a decision on where page records go.
