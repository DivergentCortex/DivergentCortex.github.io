# First-party ownership

This directory is Divergent Cortex fleet source code. It is not vendor code, not a third-party dependency, and has no external upstream.

This directory is the canonical implementation for its language. Change it here, test it here. Projects consume it through one base-directory `_modules` symlink to the whole modules repository and import it by a project-relative path; `cortex-plugins/package-plugins.sh` dereferences the link into real files at package time. If you are reading this outside `~/projects/modules`, you are in a packaged copy: do not patch it, fix canonical instead.

## What this family replaced

Before 2026-12-17 every project carried its own `announce_text` shell function in `ops/reboot.sh` and `ops/deploy.sh`. Each copy located Synapse's Python, built `PYTHONPATH`, called `synapse/scripts/announce_launch.py` and read the exit code its own way, and the copies drifted. This family is the one implementation. A reboot or deploy script that grows its own announcement code again is a Local stand-in under `cortex-toolbox:module-standards`.

## Sibling implementations

None. Shell callers use the command line (`python3 -m pyannounce`); there is no `sh` port and none is planned.
