#!/usr/bin/env python3
"""Prepare chart series from captured rows without changing their values."""

import json
from pathlib import Path
from typing import Any


def prepare(rows: list[dict[str, Any]], key: str, field: str) -> list[dict[str, Any]]:
    groups: dict[str, dict[str, Any]] = {}
    for row in rows:
        name = row[key]
        if not isinstance(name, str):
            raise ValueError(f"Missing series name in {key}")
        group = groups.setdefault(name, {"name": name, "dates": [], "values": []})
        group["dates"].append(row["local_date"])
        group["values"].append(row[field])
    series = list(groups.values())
    if series and any(group["dates"] != series[0]["dates"] for group in series):
        raise ValueError(f"Series dates do not align for {key}")
    return series


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    registry = json.loads((root / "config/paths.json").read_text())
    paths = registry["pages"]["palimpsest"]
    api = json.loads((root / paths["api"]).read_text())
    config = json.loads((root / paths["page_config"]).read_text())
    sample_root = (root / paths["api"]).parent / api["samples_dir"]
    output: dict[str, Any] = {
        "$comment": "Chart presentation of captured rows. Dates and values are copied, not calculated."
    }
    for route, key, field in (
        ("usage-daily-by-lane", "usage_lane", "tracked_tokens"),
        ("usage-cost-by-provider", "provider", "cost_usd"),
    ):
        sample = json.loads((sample_root / f"{route}.json").read_text())
        series = prepare(sample["rows"], key, field)
        output[route] = {
            "returned": sample["returned"],
            "available": sample["available"],
            "complete": sample["complete"],
            "range": config["showcase"]["capture_ranges"][route],
            "series": series,
        }
    (root / paths["presentation_series"]).write_text(
        json.dumps(output, ensure_ascii=False, indent=2) + "\n"
    )


if __name__ == "__main__":
    main()
