"""Command line for pyannounce, so a shell script announces with one call and no glue of its own.

    PYTHONPATH="$PROJECT_ROOT/_modules/py" python3 -m pyannounce \\
        --project-root "$PROJECT_ROOT" --caller "$0" --log-name ops.reboot \\
        --service "Axon" --action reboot --outcome succeeded \\
        --log-file "$CMLOG_PATH" --pid $$ [--initiator TEXT] [--reconnect-server axon] [--render-only]

--caller and --log-name put this module's own records in the calling script's log, so the
announcement step stays in the same file as the run it describes. --log-file and --pid name
the run whose records become the notice body; shlogger exports CMLOG_PATH after init_log.
Exit status: 0 delivered (or rendered), 1 not delivered, 2 bad arguments.
"""
from __future__ import annotations

import argparse
import sys

from pypaths import add_module_path

add_module_path()

from pylogger import init_log, log

from pyannounce import OUTCOMES, announce, compose_announcement, read_run_records


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="pyannounce", description="Post one fleet announcement built from a run's log.")
    parser.add_argument("--project-root", required=True, help="Root of the announcing project.")
    parser.add_argument("--caller", required=True, help="The calling script's path; its project supplies the LOGS folder.")
    parser.add_argument("--log-name", required=True, help="The calling script's log name, for example ops.reboot.")
    parser.add_argument("--service", required=True, help="Display name of what was acted on, for example Axon.")
    parser.add_argument("--action", required=True, help="What was done, for example reboot or deploy.")
    parser.add_argument("--outcome", required=True, choices=OUTCOMES)
    parser.add_argument("--log-file", default="", help="The run's CMTrace log file (shlogger CMLOG_PATH).")
    parser.add_argument("--pid", type=int, default=0, help="Process id that wrote the run's records (the script's $$).")
    parser.add_argument("--initiator", default="", help="Who started the run, as the script established it.")
    parser.add_argument("--reconnect-server", default="",
                        help="MCP server whose adapter code changed. Leave out when it did not change.")
    parser.add_argument("--render-only", action="store_true", help="Print the notice and post nothing.")
    args = parser.parse_args(argv)

    init_log(args.log_name, start=args.caller)
    log(f"Announcement requested service={args.service} action={args.action} outcome={args.outcome} "
        f"project_root={args.project_root} run_pid={args.pid}", "info")
    records = read_run_records(args.log_file, args.pid) if args.log_file and args.pid > 0 else []
    if args.render_only:
        _topic, body = compose_announcement(
            args.service, args.action, args.outcome, records,
            initiator=args.initiator, reconnect_server=args.reconnect_server, log_file=args.log_file,
        )
        log(f"Announcement rendered only; nothing posted service={args.service} action={args.action}", "info")
        print(body, end="")
        return 0
    result = announce(
        args.project_root, args.service, args.action, args.outcome,
        records=records, initiator=args.initiator, reconnect_server=args.reconnect_server, log_file=args.log_file,
    )
    stream = sys.stdout if result.delivered else sys.stderr
    print(f"Announcement {'delivered' if result.delivered else 'NOT delivered'}: {result.detail}", file=stream)
    return 0 if result.delivered else 1


if __name__ == "__main__":
    sys.exit(main())
