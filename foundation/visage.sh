#!/usr/bin/env bash
# Foundation tools launcher: visage.sh create-site --template T --foundation-dir F --modules M --name N <target>
# MODULES_ROOT names the _modules bridge; PYTHONPATH names its py directory.
set -eu
: "${PYTHONPATH:?Set PYTHONPATH to the canonical modules py directory}"
: "${MODULES_ROOT:?Set MODULES_ROOT to the _modules bridge}"
source "$MODULES_ROOT/sh/shpaths/index.sh"
foundation="$(get_script_root "${BASH_SOURCE[0]}")"
export PYTHONDONTWRITEBYTECODE=1
exec "$foundation/backend/.venv/bin/python" "$foundation/tools/cli.py" "$@"
