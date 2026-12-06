"""Site creation CLI. Launch through foundation/visage.sh with PYTHONPATH set to the modules py root."""

from pypaths import add_module_path

add_module_path()

import argparse

from pylogger import close_log, init_log, log
from scaffold import scaffold
from site_paths import creation_paths, evidence_paths


def main() -> int:
    parser = argparse.ArgumentParser(prog="visage")
    commands = parser.add_subparsers(dest="command", required=True)
    create = commands.add_parser("create-site", help="Copy a website template and configure it")
    create.add_argument("target", help="New website directory; must not exist")
    create.add_argument("--template", required=True, help="Website directory to copy")
    create.add_argument("--foundation-dir", required=True,
                        help="Value written to foundation.dir in the new site.json (relative to the new website directory, or absolute)")
    create.add_argument("--modules", required=True, help="Cortex Modules project the new site's _modules link points at")
    create.add_argument("--name", required=True, help="Site name written to site.name")
    arguments = parser.parse_args()
    evidence = evidence_paths()
    init_log(str(evidence.log), console=True)
    try:
        paths = creation_paths(arguments.template, arguments.target, arguments.foundation_dir, arguments.modules)
        scaffold(paths, arguments.name)
        log(f"Site ready at {paths.target}; log: {evidence.log}", "Success")
        return 0
    except (OSError, KeyError, ValueError) as error:
        log(f"create-site failed: {error}; log: {evidence.log}", "Error")
        return 1
    finally:
        close_log()


if __name__ == "__main__":
    raise SystemExit(main())
