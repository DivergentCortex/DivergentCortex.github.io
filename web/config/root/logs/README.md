# Site logs

Files live directly in the site root logs directory and use canonical pylogger for API/launcher diagnostics and tslogger for Node frontend configuration.
The logger adds date suffixes and owns rotation into .archives/.

| File template | Component | Writer |
|---|---|---|
| cfg.frontend.log | Frontend configuration and site compiler preparation | Website vite.config.ts and Foundation configuration tooling through tslogger |
| srv.api.log | API startup, requests and process diagnostics | Site build_app, Foundation engine, endpoints and pyprocess |
| srv.launcher.log | API launch, exit and process diagnostics | Site run.py and pyprocess |
| srv.api.log.lock | API file rotation coordination | Canonical pylogger |
| srv.launcher.log.lock | Launcher file rotation coordination | Canonical pylogger |
