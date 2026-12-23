# Logs

Every log this repository writes sits directly in this folder. The fleet logger names each file `<name>_YYYYMMDD.log`, keeps one active file per log, and moves earlier days into the verified daily archive `logs/.archive/.log_archive_YYYY-MM-DD.zip`. Only this README is tracked; `.gitignore` covers everything else here.

## Log files

| File | Component | Written by |
|---|---|---|
| `divergentcortex.reboot_YYYYMMDD.log` | The root reboot: build check, staged builds, the site server, health checks, Synapse announcement | `reboot.sh` and `ops/reboot/*.sh` through shlogger; `ops/reboot/read_manifest_version.cjs` through jslogger; the pyversion slot read through pylogger. All three write the same file |
| `divergentcortex.showcase.build_YYYYMMDD.log` | Local showcase and GitHub Pages builds, entrypoint generation, and Library tool staging | `ops/build-showcase.sh` and `ops/build-pages.sh` through shlogger; `ops/install-showcase-entrypoints.mjs` and `ops/install-library-entrypoints.mjs` through jslogger |
| `divergentcortex.site.server_YYYYMMDD.log` | The site's own `python3 -m http.server 8000`: its start, every request line, errors and its exit | `ops/reboot/site_server.sh`, started at boot by `divergentcortex-site.service` or by the reboot, through shlogger |
| `divergentcortex.reboot.log.lock` | The shlogger write lock for the reboot log | shlogger. It is not a log and holds nothing to read |
| `cfg.frontend.log` (date-suffixed) | Frontend configuration for the dev server and generated-site builds | `web/vite.config.ts` and Foundation configuration tooling through tslogger |
| `srv.api.log` (date-suffixed) | The site API: startup, requests, `/api/client-log` records and process diagnostics | `web/main.py`, the endpoints and pyprocess, only while that API runs |
| `srv.launcher.log` (date-suffixed) | The site API launcher | `web/run.py` and pyprocess |

The showcase demo pages write no file here. `web/site.config.ts` starts the browser logger's `/api/client-log` sink only in builds without `VITE_SHOWCASE`, and the demo builds set it.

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

**Demo page records reach no file.** The static demo serves no `/api/client-log`, and showcase builds do not start the sink, so a page failure on the demo leaves no record here. Where those records should go is undecided.
