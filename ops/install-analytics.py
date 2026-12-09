"""Add the site's Cloudflare Web Analytics beacon to every page of the generated public website."""
import sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()
snippet = (Path(__file__).resolve().parent / "cloudflare-web-analytics.html").read_text().strip()
for path in sorted(root.rglob("*.html")):
    page = path.read_text()
    if snippet in page:
        continue
    head = page.lower().rfind("</head>")
    if head < 0:
        raise SystemExit(f"{path.relative_to(root)}: no </head> to place the analytics beacon in")
    path.write_text(page[:head] + snippet + "\n" + page[head:])
