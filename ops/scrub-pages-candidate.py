"""Remove private source labels from an already assembled Pages candidate."""
import json
import re
import sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()
if not root.name.startswith("pages-candidate.") or root.parent.name != ".runtime":
    raise SystemExit("Expected an assembled Pages candidate under .runtime")

allowed_project_tokens = {
    "fallback", "myelindrite", "axon", "cortex-axon", "identity", "sccm",
    "winget", "sentinel", "office-2026", "threat-analysis",
}

for path in root.rglob("*"):
    if path.suffix not in {".css", ".js", ".json", ".html"}:
        continue
    source = path.read_text()
    result = source.replace("myelindrite-synapse-advisor-i1-claude", "advisor").replace("synapse-advisor", "advisor")
    if path.suffix == ".css":
        result = re.sub(
            r"--cortex-project-([a-z0-9-]+):[^;}]+;?",
            lambda match: match[0] if match[1] in allowed_project_tokens else "",
            result,
        )
    if path.suffix == ".json":
        parsed = json.loads(result)
        if isinstance(parsed, dict) and isinstance(parsed.get("capture"), dict) and "api" in parsed["capture"]:
            parsed["capture"]["api"] = parsed.get("route", "/api")
            result = json.dumps(parsed, ensure_ascii=False, separators=(",", ":")) + "\n"
        result = re.sub(r"127\.0\.0\.1:\d+(/metrics)?", "the demo metrics endpoint", result)
    if source != result:
        path.write_text(result)
