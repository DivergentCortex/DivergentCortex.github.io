# Divergent Cortex showcase

Divergent Cortex is a collection of tools for coordinating AI coding agents. This repository contains a showcase of its interface. Its local configuration includes captured responses and operational data; it is not a live instance of the private system.

The portal has four doors:

- **Palimpsest** shows transcript collection, usage, costs, and quotas.
- **Synapse** shows agent coordination, tasks, reviews, and conversations.
- **MyelinDrite** shows agent and project launch controls.
- **Axon** shows governed file operations.

The approved direction is a React, TypeScript and Vite showcase using local data for layout validation. The checkout also contains earlier page implementations, and the current Pages workflow does not yet build a React bundle. Local operational data requires a separate sanitization and publication review before any deployment. No GitHub Pages site is published for this repository yet.

The pages are built on a Foundation snapshot that is formed in this repository and promoted to the private Visage interface. See the [architecture](https://github.com/DivergentCortex/DivergentCortex.github.io/blob/main/docs/ARCHITECTURE.md), [configuration guide](https://github.com/DivergentCortex/DivergentCortex.github.io/blob/main/docs/CONFIGURATION.md), [documentation index](https://github.com/DivergentCortex/DivergentCortex.github.io/blob/main/docs/INDEX.md), and [changelog](https://github.com/DivergentCortex/DivergentCortex.github.io/blob/main/docs/CHANGELOG.md) for details. The repository is private, so these links open only for readers with access to it.

## Reboot the site

From the repository root:

```bash
./reboot.sh --initiator operator
```

It checks every page build against the last successful one, rebuilds what is stale, makes sure the site server is up on port 8000, checks that the site and its data answer, and posts the outcome to Synapse. No page folder needs to be entered.

A build is rebuilt when there is no record of it, a declared output is missing, the changelog slot moved, a file it compiled changed, or its build configuration, dependencies or the shared Foundation and logger inputs changed. The files a build compiled are the ones Vite bundled into it (page source, Foundation and module sources, imported data, CSS and assets): every page's `vite.config.ts` includes `rebootBuildInputs()` from `ops/reboot/buildInputs.ts`, which writes that list when the reboot runs the build, and the build record keeps it. A data file a page serves but never imports, such as most of `config/data/post_api`, is not build input, so refreshing it rebuilds nothing. A type-only import is erased before bundling, so it is not on the list either. Dependencies are reinstalled when `node_modules` is missing or `package.json` or `package-lock.json` changed. New output is built into `dist.next` and replaces `dist` only after every build succeeded; the output it replaced stays in `dist.previous`. A failed build leaves the running site exactly as it was.

When a check fails after the restart, the reboot puts back the `dist.previous` of every page it rebuilt, with that page's earlier build record entry, keeps the output that failed in `dist.failed`, serves the earlier output and runs every check again. The run still exits 1; its message and Synapse post say which pages were rolled back and whether the site is healthy on them. A page with no earlier output stays on its new build. The reboot reads the changelog slot, each page's manifest version and the Git SHA; it never allocates a slot or writes a version.

| Exit | Meaning |
|---|---|
| 0 | Builds current or rebuilt, the site server running, every check passed, Synapse announcement delivered |
| 1 | A build, preflight, server start or check failed. The message names the step, what holds port 8000 and what is served |
| 2 | Unknown argument or unreadable `reboot.json` |
| 3 | The site is healthy but the Synapse announcement was not delivered completely |

Other runs:

```bash
./reboot.sh --build-only              # check and rebuild only: no restart, no check, no post
ops/reboot/tests/contract.sh          # stand-in Synapse, real server on 8000: the reboot cases, nothing reaches Synapse
```

The demo is served by `python3 -m http.server 8000` from the repository root, at http://127.0.0.1:8000/. The reboot runs that server itself, in the background, so `./reboot.sh` is all it takes to start the site. When port 8000 is already taken by a `python3 -m http.server` serving this repository (the one you start by hand in VS Code, say), the reboot keeps it. One serving another folder is replaced. Anything else on the port is named and left running, and the reboot stops before building. The port, the process title and the server's log name are in `reboot.json` under `static_server`; the folder it serves and every build folder, data file and check path come from `config/paths.json`.

Each run's log is `logs/divergentcortex.reboot_YYYYMMDD.log`, described in [logs/README.md](../logs/README.md). Each announcement attempt leaves a receipt in `.runtime/reboot/receipts/`. The announcement goes through MyelinDrite Synapse's `scripts/announce_launch.py`, found under `~/projects/cortex-plugins/myelindrite` or `$MYELINDRITE_ROOT`.
