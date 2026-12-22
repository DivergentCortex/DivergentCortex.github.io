"""Add the site's Cloudflare and Google Analytics tags to every page of the generated public website.

Pages the Library shows inside a frame (a publication's `embed` in library.json) get the same
beacon behind a check that the page is the top window, so a visit counts once: the framing page
records it, and the framed page records only when someone opens it directly.
"""
import json
import re
import sys
from pathlib import Path

ops = Path(__file__).resolve().parent
root = Path(sys.argv[1]).resolve()
snippet = (ops / "cloudflare-web-analytics.html").read_text().strip()
google = (ops / "google-analytics.html").read_text().strip()
library = json.loads((ops.parent / "web/pages/library/library.json").read_text())
moved = json.loads((ops.parent / "web/config/showcase-metadata.json").read_text())["moved"]
forwarding = {root / (route.lstrip("/") + ("index.html" if route.endswith("/") else "")) for route in moved}
framed = {item["embed"]["src"].lstrip("/") for item in library.get("publications", []) if item.get("embed")}

source = re.search(r'src="([^"]+)"', snippet)[1]
config = re.search(r"data-cf-beacon='([^']+)'", snippet)[1]
guarded = f"""<!-- Cloudflare Web Analytics -->
<script>
if (window.top === window) {{
  const beacon = document.createElement('script')
  beacon.type = 'module'
  beacon.src = {json.dumps(source)}
  beacon.setAttribute('data-cf-beacon', {json.dumps(config)})
  document.head.appendChild(beacon)
}}
</script>
<!-- End Cloudflare Web Analytics -->"""

for path in sorted(root.rglob("*.html")):
    # A forwarding page is never the page a visitor reads, so it records no visit of its own.
    if path in forwarding:
        continue
    page = path.read_text()
    block = guarded if path.relative_to(root).as_posix() in framed else snippet
    blocks = [tag for tag in (block, google) if tag not in page]
    if not blocks:
        continue
    head = page.lower().rfind("</head>")
    if head < 0:
        raise SystemExit(f"{path.relative_to(root)}: no </head> to place the analytics beacon in")
    path.write_text(page[:head] + "\n".join(blocks) + "\n" + page[head:])
