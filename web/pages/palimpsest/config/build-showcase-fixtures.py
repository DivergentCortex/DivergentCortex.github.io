"""Project captured measures into public, provider-shaped showcase fixtures."""
import argparse
import json
import re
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

PROJECTS = ("myelindrite", "axon", "identity", "sccm", "winget", "sentinel")
ROW_LIMITS = {"cap-forensics-intervals": 2000, "engine-commands": 1000, "ingest-file-state": 1000}
PROJECT_FIELDS = {"project", "project_path", "project_name", "project_slug", "cwd"}
PROVIDER_FIELDS = {"provider", "last_provider", "model_provider"}
MODEL_FIELDS = {"model", "exact_model", "last_model", "evidence_model", "model_name"}
DIMENSION_FIELDS = {
    "source", "kind", "state", "status", "store_state", "engine_state", "engine_mode",
    "week_state", "usage_lane", "price_state", "block_type", "surface", "attribution_state",
    "last_outcome", "last_sweep_state", "parse_status", "bucket_key", "group_key", "value_state",
}
PROVIDERS = {"anthropic", "openai", "google", "grok", "deepseek", "xai", "perplexity", "unknown"}
SOURCES = {"claude", "claude_code", "codex", "gemini", "grok", "deepseek", "desktop", "cli", "unknown", "unattributed"}
DIMENSIONS = {
    *SOURCES, *PROVIDERS, "current", "finished", "covered", "ready", "healthy", "fresh",
    "stale", "ok", "success", "running", "complete", "completed", "pending", "idle",
    "failed", "error", "degraded", "active", "unknown", "missing", "adapter", "collector",
    "usage", "quota", "engine", "source", "model", "live", "observed", "unpriced", "priced",
    "text", "thinking", "tool_use", "tool_result", "image", "document", "input", "output",
    "five_hour", "weekly", "session", "local", "matched", "5h", "7d",
}
MODEL = re.compile(r"(?:claude[-_]|gpt[-_]|gemini[-_]|deepseek[-_]|codex[-_]|grok[-_])[a-zA-Z0-9._-]+|<synthetic>")
IDENTIFIER = re.compile(r"(?:^|_)(?:id|uuid|hash|path)$")
FIELD = re.compile(r"[a-zA-Z][a-zA-Z0-9_-]{0,75}")
DATE = re.compile(r"\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?")
NUMBER = re.compile(r"-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?")


def public_projects(rows):
    ordered = [row["project"] for row in rows
               if row.get("project") and not row.get("is_remainder")]
    mapping = {}
    for original in ordered:
        name = original.rsplit("/", 1)[-1].lower()
        if name == "myelindrite":
            mapping[original] = "myelindrite"
        elif name in {"axon", "cortex-axon"}:
            mapping[original] = "axon"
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
        return known.setdefault(value, f"demo-{family}-{len(known) + 1:04d}")

    def value(self, key, value):
        if value is None or isinstance(value, bool):
            return value
        if key in PROJECT_FIELDS:
            if value in {"Unattributed", "unattributed", "other projects"}:
                return value
            return self.projects.get(value)
        if IDENTIFIER.search(key) or key in {"agent_label", "last_model_id"}:
            if isinstance(value, (str, int)):
                return self.alias(key, value)
            return None
        if isinstance(value, (int, float)):
            return value
        if isinstance(value, list):
            return [self.value(key, item) for item in value]
        if isinstance(value, dict):
            return {k: self.value(k, v) for k, v in value.items() if FIELD.fullmatch(k)}
        if not isinstance(value, str):
            return None
        if DATE.fullmatch(value) or NUMBER.fullmatch(value):
            return value
        if key in MODEL_FIELDS:
            return value if MODEL.fullmatch(value) else None
        if key in PROVIDER_FIELDS:
            return value if value in PROVIDERS else None
        if key == "name":
            return value if value in SOURCES or MODEL.fullmatch(value) else None
        if key in DIMENSION_FIELDS or key.endswith("_state"):
            return value if value in DIMENSIONS else None
        if key in {"service_version", "view_version", "version"}:
            return value if re.fullmatch(r"v?\d+(?:\.\d+){1,3}", value) else None
        return None

    def response(self, view, payload):
        if (limit := ROW_LIMITS.get(view)) and len(payload.get("rows", [])) > limit:
            payload = {
                **payload, "rows": payload["rows"][:limit], "returned": limit,
                "complete": False, "next_offset": None,
            }
        out = self.value("", payload)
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
                                for provider, response in value.items() if provider in SOURCES}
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
    args.output.mkdir(parents=True, exist_ok=True)
    for family, payload in source.items():
        projected = fixture.document(family, payload)
        filename = "provider-usage.json" if family == "provider" else f"{family}.json"
        (args.output / filename).write_text(json.dumps(projected, separators=(",", ":")) + "\n")
    summary = source["usage"]["summary"]["rows"][0]
    range_data = {"from": summary["from_date"], "to": summary["to_date"]}
    (args.output.parent.parent / "showcase-range.json").write_text(json.dumps(range_data, indent=2) + "\n")


if __name__ == "__main__":
    main()
