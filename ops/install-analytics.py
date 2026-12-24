"""Add the site's analytics tags to the static Pages output."""
import sys
from pathlib import Path

# The Pages launcher changes to its resolved PROJECT_ROOT before calling this installer.
ops = Path.cwd() / "ops"
root = Path(sys.argv[1]).resolve()
try:
    snippet = (ops / "cloudflare-web-analytics.html").read_text().strip()
    google = (ops / "google-analytics.html").read_text().strip()
except OSError as error:
    raise SystemExit(f"Cannot read analytics templates from {ops}: {error}") from error

for path in sorted(root.rglob("*.html")):
    page = path.read_text()
    blocks = [tag for tag in (snippet, google) if tag not in page]
    if not blocks:
        continue
    head = page.lower().rfind("</head>")
    if head < 0:
        raise SystemExit(f"{path.relative_to(root)}: no </head> to place the analytics beacon in")
    path.write_text(page[:head] + "\n".join(blocks) + "\n" + page[head:])
