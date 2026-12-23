"""Command line for pynetspeed.

    cd <a project> && PYTHONPATH=_modules/py python3 -m pynetspeed [--seconds N] [--streams N] [--json]

The result is printed and also recorded in the project's own logs folder, so repeated runs
build a history. Exit status: 0 measured, 1 could not be measured, 2 bad arguments.
"""
from __future__ import annotations

import argparse
import json
import sys
from dataclasses import asdict
from pathlib import Path

from pypaths import ProjectPathsNotFound, ProjectRootNotFound, add_module_path

add_module_path()

from pylogger import init_log

from pynetspeed import LOG_TARGET, SpeedResult, SpeedTestError, measure_speed


def _latency(value: float | None) -> str:
    return "no reading" if value is None else f"{value:.1f} ms"


def _report(result: SpeedResult) -> str:
    return "\n".join((
        f"Server      {result.server}",
        f"Download    {result.download_mbps:.1f} Mbps "
        f"(low {result.download_low_mbps:.1f}, high {result.download_high_mbps:.1f})",
        f"Upload      {result.upload_mbps:.1f} Mbps "
        f"(low {result.upload_low_mbps:.1f}, high {result.upload_high_mbps:.1f})",
        f"Latency     {result.latency_ms:.1f} ms idle, jitter {result.jitter_ms:.1f} ms",
        f"Under load  {_latency(result.download_latency_ms)} downloading, "
        f"{_latency(result.upload_latency_ms)} uploading",
        f"Data used   {result.bytes_used / 1e6:.0f} MB",
    ))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="pynetspeed", description="Measure this machine's internet speed.")
    parser.add_argument("--seconds", type=float, default=10.0, help="Measured time in each direction (default 10).")
    parser.add_argument("--streams", type=int, default=6, help="Connections open at once (default 6).")
    parser.add_argument("--json", action="store_true", help="Print the result as JSON.")
    parser.add_argument("--project", default=str(Path.cwd()),
                        help="A folder in the project whose logs record the run (default: the current folder).")
    args = parser.parse_args(argv)
    if args.seconds <= 0 or args.streams < 1:
        parser.error("--seconds must be above 0 and --streams 1 or more")

    try:
        init_log("pynetspeed.measurement", target_name=LOG_TARGET, start=args.project)
    except (ProjectRootNotFound, ProjectPathsNotFound) as error:
        print(f"This run is not logged: {error}", file=sys.stderr)
    try:
        result = measure_speed(seconds=args.seconds, streams=args.streams)
    except SpeedTestError as error:
        print(f"Speed test failed: {error}", file=sys.stderr)
        return 1
    print(json.dumps(asdict(result), indent=2) if args.json else _report(result))
    return 0


if __name__ == "__main__":
    sys.exit(main())
