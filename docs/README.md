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

It checks every page build against the last successful one, rebuilds what is stale, restarts the services listed in `reboot.json` in order, checks that the site and its data answer, and posts the outcome to Synapse. No page folder needs to be entered.

A build is rebuilt when there is no record of it, a declared output is missing, the changelog slot moved, or its source, build configuration, dependencies or the shared Foundation and logger inputs changed. Dependencies are reinstalled when `node_modules` is missing or `package.json` or `package-lock.json` changed. New output is built into `dist.next` and replaces `dist` only after every build succeeded; the output it replaced stays in `dist.previous`. A failed build leaves the running site exactly as it was. The reboot reads the changelog slot, each page's manifest version and the Git SHA; it never allocates a slot or writes a version.

| Exit | Meaning |
|---|---|
| 0 | Builds current or rebuilt, every service restarted, every check passed, Synapse announcement delivered |
| 1 | A build, preflight, restart or check failed. The message names the step, the service states and what is served |
| 2 | Unknown argument or unreadable `reboot.json` |
| 3 | The site is healthy but the Synapse announcement was not delivered completely |

Other runs:

```bash
./reboot.sh --build-only              # check and rebuild only: no restart, no check, no post
ops/reboot/tests/contract.sh          # stand-in systemd and Synapse: five reboot cases, nothing reaches either
```

The demo is served by the `divergentcortex-site.service` user unit on 127.0.0.1:4180. Install it once:

```bash
systemctl --user link "$PWD/ops/systemd/divergentcortex-site.service"
systemctl --user enable --now divergentcortex-site.service
```

Each run's log is `logs/divergentcortex.reboot_YYYYMMDD.log`, described in [logs/README.md](../logs/README.md). Each announcement attempt leaves a receipt in `.runtime/reboot/receipts/`. The announcement goes through MyelinDrite Synapse's `scripts/announce_launch.py`, found under `~/projects/cortex-plugins/myelindrite` or `$MYELINDRITE_ROOT`.
