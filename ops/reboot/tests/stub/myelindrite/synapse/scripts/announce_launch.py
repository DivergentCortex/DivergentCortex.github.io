"""Test stand-in for MyelinDrite Synapse's announce_launch.py: records each post instead of sending it.

It records the arguments it was given to STUB_STATE/announcements.jsonl and exits STUB_ANNOUNCE_EXIT, so the
contract test can read exactly what the reboot would have posted. It never reaches Synapse.
"""
import argparse
import json
import os
import sys

parser = argparse.ArgumentParser()
parser.add_argument("--project-path")
parser.add_argument("--event")
parser.add_argument("--event-topic")
parser.add_argument("--event-all-projects", action="store_true")
args = parser.parse_args()
with open(os.path.join(os.environ["STUB_STATE"], "announcements.jsonl"), "a", encoding="utf-8") as handle:
    handle.write(json.dumps({"topic": args.event_topic, "event": args.event}) + "\n")
print("stub announce: recorded, not sent")
sys.exit(int(os.environ.get("STUB_ANNOUNCE_EXIT", "0")))
