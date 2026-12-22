"""Stop the build when a demo page's data has lost a name or a whole column.

Reads the JSON files the public build serves. A name field with no value, or a field with no value in any row
of a view, fails unless ops/demo-data-gaps.json lists it with the reason. So does a reading a Telemetry page asks
for that the demo data does not hold. The output is public, so it names the file, view and field and never prints
a value.
"""
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GAPS = json.loads((ROOT / "ops/demo-data-gaps.json").read_text())
NAME_FIELDS = frozenset(GAPS["name_fields"])
PAGES = json.loads((ROOT / "config/paths.json").read_text())["pages"]


def tables(value, place=""):
    """Every list of records in a document, with the view that holds it."""
    if isinstance(value, dict):
        for key, child in value.items():
            yield from tables(child, place if key in {"rows", "views", "response"} else f"{place}/{key}".strip("/"))
    elif isinstance(value, list):
        records = [item for item in value if isinstance(item, dict)]
        if records:
            yield place, records
        for item in records:
            yield from tables(item, place)


def gaps(document, columns):
    totals, empty = defaultdict(int), defaultdict(int)
    for place, records in tables(document):
        # Dated and per-project copies of one view are one table.
        view = place.split("/")[0]
        for record in records:
            for field, value in record.items():
                totals[view, field] += 1
                empty[view, field] += value is None or value == ""
    for (view, field), count in sorted(empty.items()):
        if count and (field in NAME_FIELDS or columns and count == totals[view, field] > 1):
            yield view, field, count, totals[view, field]


def unanswered_readings():
    """Readings the Telemetry pages ask for that the demo data does not hold."""
    page = ROOT / PAGES["telemetry"]["post_api"]
    routes = (ROOT / "web/pages/telemetry/data/routes.ts").read_text().split("export const ROUTES = [")[1].split("]")[0]
    held = json.loads((page / "showcase.json").read_text())
    return {route for route in re.findall(r"'(\w+)'", routes) if route not in held}


def main():
    known = {(entry["file"], entry["view"], field): entry.get("records") for entry in GAPS["known"] for field in entry["fields"]}
    seen, problems = set(), []
    for area in GAPS["areas"]:
        page = PAGES[area]
        folder = ROOT / page["post_api"]
        for path in [folder / name for name in page["served"]] if "served" in page else sorted(folder.glob("*.json")):
            name = path.relative_to(ROOT).as_posix()
            for view, field, count, total in gaps(json.loads(path.read_text()), area in GAPS["empty_columns_in"]):
                seen.add((name, view, field))
                if (name, view, field) not in known or known[name, view, field] not in (None, count):
                    problems.append(f"{name}: {view}.{field} has no value in {count} of {total} records")
    unanswered = unanswered_readings()
    problems += [f"Telemetry asks for {route}, which its demo data does not hold" for route in sorted(unanswered - GAPS["absent_readings"].keys())]
    problems += [f"{route} is listed in ops/demo-data-gaps.json but the demo data holds it" for route in sorted(GAPS["absent_readings"].keys() - unanswered)]
    problems += [f"{name}: {view}.{field} is listed in ops/demo-data-gaps.json but has no gap" for name, view, field in sorted(known.keys() - seen)]
    for problem in problems:
        print(f"::error::{problem}")
    if problems:
        raise SystemExit("Demo data check failed. Restore the values, or list a gap the source really has with its reason.")
    print(f"Demo data checked: no missing names, {len(known)} known gaps")


if __name__ == "__main__":
    main()
