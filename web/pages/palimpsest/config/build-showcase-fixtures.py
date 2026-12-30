"""Project captured measures into public, provider-shaped showcase fixtures."""
import argparse
import json
import re
from collections import Counter
from pathlib import Path

VIEWS = {
    "usage": (
        "summary", "projects", "models", "flow", "flow-nodes", "day-models",
        "day-models-by-date", "daily-by-lane", "daily-by-lane-series", "cost-by-provider",
        "cost-by-provider-series", "calendar", "daily", "daily-state", "model-prices",
        "project-daily-by-scope",
    ),
    "forensics": (
        "cap-forensics-weekly", "cap-forensics-daily", "quota-capture-gaps",
        "block-composition", "token-check-alerts", "cap-forensics-intervals",
    ),
    "health": ("health",),
    "agent": ("sessions", "activity-by-agent"),
    "operations": (
        "adapter-status", "component-health", "collector-status", "engine-runs",
        "sweeps", "sweeps-summary", "ingest-failures-summary", "import-runs",
        "audit-session-agent-binding-totals", "audit-title-coverage", "audit-subagent-metadata",
        "engine-commands", "ingest-failures", "source-file-changes", "source-keys",
        "audit-session-agent-binding", "ingest-file-state",
    ),
    "cli": (
        "rate-limits-live", "session-windows", "usage-latest", "alerts",
    ),
    "corpus": ("coverage", "cortex-sessions"),
    "provider": ("latest",),
}

PROJECTS = ("myelindrite", "awlwrite", "identity", "sccm", "winget", "sentinel")
ROW_LIMITS = {"cap-forensics-intervals": 2000, "engine-commands": 1000, "ingest-file-state": 1000}
PROJECT_FIELDS = {"project", "project_path", "project_name", "project_slug", "cwd"}
PROVIDER_FIELDS = {"provider", "last_provider", "model_provider", "priced_provider"}
MODEL_FIELDS = {"model", "exact_model", "last_model", "evidence_model", "model_name", "priced_model"}
VOCABULARY = json.loads((Path(__file__).resolve().parent / "public-vocabulary.json").read_text())
NAMES = {field: frozenset(names) for field, names in VOCABULARY["names"].items()}
MODELS = frozenset(VOCABULARY["models"])
PATTERNS = {field: [re.compile(pattern) for pattern in patterns] for field, patterns in VOCABULARY["patterns"].items()}
REPLACEMENTS = VOCABULARY["replacements"]
ILLUSTRATIVE = json.loads((Path(__file__).resolve().parent / "illustrative-values.json").read_text())
CLI_SOURCES = {"claude", "codex"}
OTHER_PROJECTS = "other projects"
MODEL = re.compile(r"(?:claude[-_]|gpt[-_]|gemini[-_]|deepseek[-_]|codex[-_]|grok[-_])[a-zA-Z0-9._-]+(?:\[1m\])?")
IDENTIFIER = re.compile(r"(?:^|_)(?:id|uuid|hash|path)$")
FIELD = re.compile(r"[a-zA-Z][a-zA-Z0-9_-]{0,75}")
DATE = re.compile(r"\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?")
NUMBER = re.compile(r"-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?")
VERSION = re.compile(r"v?\d+(?:\.\d+){1,3}(?:-\d+)?")
LOCAL_PATH = re.compile(r"(?<!\w)(?:~|/home|/mnt|/tmp)[^\s']*")
SEAT = re.compile(r"(?P<role>awlwrite-maestro|myelind-maestro|palimpsest-maestro|python-expert|linchmoot-advisor|doctor|mentor|mimir|huginn|muninn|saga|pulse-scribe)"
                  r"(?:-review)?(?:-i(?P<instance>\d+))?-(?P<provider>claude|codex|deepseek|gemini|grok)$")

# Conversation titles are private, so every archived session gets a made-up engineering title.
TITLE_ACTIONS = ("Fix", "Review", "Trace", "Test", "Simplify", "Document", "Harden", "Rework")
TITLE_SUBJECTS = (
    "retry handling", "startup order", "error messages", "batch writes", "date handling", "duplicate checks",
    "cache invalidation", "log rotation", "timeout handling", "permission checks", "index selection", "paging",
    "health checks", "config loading", "session handoff", "row counts", "input validation", "shutdown order",
    "queue limits", "schema changes", "status reporting", "file watching", "version checks",
)
TITLE_COMPONENTS = (
    "transcript indexer", "usage dashboard", "agent launcher", "message bridge", "policy engine", "review runner",
    "quota collector", "session reader", "search API", "migration runner", "wake service", "package builder",
    "task ledger", "cost rollup", "telemetry page", "deployment script", "identity service",
)


def demo_title(position):
    """One readable title per session. The three list lengths share no factor, so none repeats within 3,128 sessions."""
    action = TITLE_ACTIONS[position % len(TITLE_ACTIONS)]
    subject = TITLE_SUBJECTS[position % len(TITLE_SUBJECTS)]
    return f"{action} {subject} in the {TITLE_COMPONENTS[position % len(TITLE_COMPONENTS)]}"


def public_projects(rows):
    ordered = [row["project"] for row in rows
               if row.get("project") and not row.get("is_remainder")]
    mapping = {}
    for original in ordered:
        name = original.rsplit("/", 1)[-1].lower()
        if name == "myelindrite":
            mapping[original] = "myelindrite"
        elif name in {"awlwrite", "cortex-awlwrite"}:
            mapping[original] = "awlwrite"
    names = iter(name for name in PROJECTS if name not in mapping.values())
    for original in ordered:
        if original not in mapping:
            if (name := next(names, None)) is None:
                break
            mapping[original] = name
    return mapping


class PublicFixture:
    def __init__(self, mapping):
        self.projects = mapping
        self.aliases = {}
        self.view = ""
        self.unreviewed = Counter()
        self.unused = set(range(len(ILLUSTRATIVE["values"])))

    def alias(self, key, value):
        if value is None:
            return None
        if "session" in key or "conversation" in key:
            family = "session"
        elif "agent" in key or key.endswith("_label"):
            family = "seat"
        elif "file" in key or key.endswith("_path"):
            family = "file"
        else:
            family = "record"
        known = self.aliases.setdefault(family, {})
        if value not in known:
            known[value] = self.seat(value) if family == "seat" else f"demo-{family}-{len(known) + 1:04d}"
        return known[value]

    def seat(self, value):
        """A demo seat keeps its public role, instance and provider under a demo project name."""
        seats = self.aliases["seat"]
        found = SEAT.search(str(value))
        if not found:
            return f"demo-seat-{len(seats) + 1:04d}"
        project = PROJECTS[len(seats) % len(PROJECTS)]
        name = f"{project}-{found['role']}-i{found['instance'] or 1}-{found['provider']}"
        return name if name not in seats.values() else f"{name}-{len(seats) + 1}"

    def text(self, key, value):
        """The reviewed public form of a captured string. An unreviewed one is counted and stops the build."""
        if DATE.fullmatch(value) or NUMBER.fullmatch(value):
            return value
        if key in MODEL_FIELDS or key == "name":
            if MODEL.fullmatch(value) or value in MODELS:
                return value
        names = NAMES["provider"] if key in PROVIDER_FIELDS else NAMES["source"] if key == "name" else NAMES.get(key, ())
        if key.endswith("_value_state") or key in {"cost_usd_state", "tracked_tokens_state", "events_state", "cache_savings_usd_state"}:
            names = NAMES["value_state"]
        if value in names:
            return value
        # A path inside a message is private; the message around it is a reviewed template.
        public = LOCAL_PATH.sub("<path>", value)
        if public in names:
            return public
        pattern_key = {("alerts", "detail"): "alert_detail", ("source-file-changes", "detail"): "change_detail"}.get((self.view, key), key)
        if any(pattern.fullmatch(public) for pattern in PATTERNS.get(pattern_key, ())):
            return public
        if key in {"service_version", "view_version", "version", "engine_version"} and VERSION.fullmatch(value):
            return value
        replacement = REPLACEMENTS.get(key, {})
        if value in replacement or "*" in replacement:
            return replacement.get(value, replacement.get("*"))
        self.unreviewed[f"{self.view}.{key}"] += 1
        return None

    def value(self, key, value):
        if value is None or isinstance(value, bool):
            return value
        if key in PROJECT_FIELDS:
            if value in {"Unattributed", "unattributed", OTHER_PROJECTS}:
                return value
            return self.projects.get(value, OTHER_PROJECTS)
        if key == "key_path" and self.view == "source-keys":
            return self.text(key, value)
        if IDENTIFIER.search(key) or key in {"agent_label", "last_model_id"}:
            if isinstance(value, (str, int)):
                return self.alias(key, value)
            self.unreviewed[f"{self.view}.{key}"] += 1
            return None
        if isinstance(value, (int, float)):
            return value
        if isinstance(value, list):
            return [self.value(key, item) for item in value]
        if isinstance(value, dict):
            return {k: self.value(k, v) for k, v in value.items() if FIELD.fullmatch(k)}
        return self.text(key, value)

    def complete(self, view, rows):
        """Fill the gaps the capture left with the reviewed illustrative values. A captured value is never replaced."""
        if view == "cortex-sessions":
            for position, row in enumerate(rows):
                row["title"] = demo_title(position)
                row["cwd"] = f"~/projects/{PROJECTS[position % len(PROJECTS)]}"
                row["session_id"] = row["session_id"] or self.alias("session_id", row["file_path"])
        if view == "activity-by-agent":
            for row in rows:
                row["project"] = row["project"] or row["agent_label"].split("-", 1)[0]
                row["surface"] = row["surface"] or "cli"
        for entry in ILLUSTRATIVE["values"]:
            if entry["view"] != view:
                continue
            matched = [row for row in rows if all(k in row and row[k] == v for k, v in entry["match"].items())]
            self.unused.discard(ILLUSTRATIVE["values"].index(entry) if matched else None)
            source = next((row for row in rows if entry.get("like") and all(row.get(k) == v for k, v in entry["like"].items())), {})
            for row in matched:
                for field, filled in {**source, **entry.get("set", {})}.items():
                    if row.get(field) is None or field in entry.get("replace", ()):
                        row[field] = filled

    def response(self, view, payload):
        self.view = view
        if (limit := ROW_LIMITS.get(view)) and len(payload.get("rows", [])) > limit:
            payload = {
                **payload, "rows": payload["rows"][:limit], "returned": limit,
                "complete": False, "next_offset": None,
            }
        out = self.value("", payload)
        if isinstance(out.get("rows"), list):
            self.complete(view, out["rows"])
        if isinstance(out.get("quota_limits"), dict):
            self.complete("quota_limits", out["quota_limits"]["rows"])
        for part in ("quota", "windows", "window_behaviors", "window_items"):
            if isinstance(out.get(part), dict):
                self.complete(part, out[part]["rows"])
        if view == "projects":
            rows = []
            for raw, row in zip(payload["rows"], out["rows"], strict=True):
                name = self.projects.get(raw.get("project"))
                if name:
                    row.update(project=name, project_name=name)
                elif raw.get("is_unattributed"):
                    row.update(project_name="Unattributed")
                elif raw.get("is_remainder"):
                    row.update(project="other projects", project_name="Other projects")
                else:
                    continue
                rows.append(row)
            out.update(rows=rows, returned=len(rows), available=len(rows), complete=True, next_offset=None)
        return out

    def document(self, family, payload):
        result = {}
        for view in VIEWS[family]:
            if view not in payload:
                continue
            value = payload[view]
            if view == "project-daily-by-scope":
                result[view] = {
                    scope: self.response(view, value[original])
                    for original, scope in [(f"project:{p}", f"project:{n}") for p, n in self.projects.items()]
                    + [("unattributed", "unattributed"), ("remainder", "remainder")]
                    if original in value
                }
            elif view == "day-models-by-date":
                result[view] = {date: self.response(view, response)
                                for date, response in value.items() if DATE.fullmatch(date)}
            elif family == "cli":
                result[view] = {provider: self.response(view, response)
                                for provider, response in value.items() if provider in CLI_SOURCES}
            else:
                result[view] = self.response(view, value)
        return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("captures", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    source = {name: json.loads((args.captures / f"{name}.json").read_text()) for name in VIEWS}
    fixture = PublicFixture(public_projects(source["usage"]["projects"]["rows"]))
    documents = {family: fixture.document(family, payload) for family, payload in source.items()}
    if fixture.unreviewed:
        for place, count in sorted(fixture.unreviewed.items()):
            print(f"{place}: {count} names not reviewed for publication")
        raise SystemExit("Nothing was written. Add each name, a pattern or a replacement to public-vocabulary.json.")
    if fixture.unused:
        views = sorted({ILLUSTRATIVE["values"][position]["view"] for position in fixture.unused})
        raise SystemExit(f"Nothing was written. An entry in illustrative-values.json matches no row in: {', '.join(views)}")
    args.output.mkdir(parents=True, exist_ok=True)
    for family, projected in documents.items():
        if family in ILLUSTRATIVE["notes"]:
            projected["illustrative"] = ILLUSTRATIVE["notes"][family]
        filename = "provider-usage.json" if family == "provider" else f"{family}.json"
        (args.output / filename).write_text(json.dumps(projected, separators=(",", ":")) + "\n")
    summary = source["usage"]["summary"]["rows"][0]
    range_data = {"from": summary["from_date"], "to": summary["to_date"]}
    (args.output.parent.parent / "showcase-range.json").write_text(json.dumps(range_data, indent=2) + "\n")


if __name__ == "__main__":
    main()
