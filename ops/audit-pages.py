"""Validate the generated public website before deployment."""
import json
import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

root = Path(sys.argv[1]).resolve()
if not root.is_dir():
    raise SystemExit(f"Missing generated website: {root}")
files = sorted(path for path in root.rglob("*") if path.is_file())
terms = ("career", "vulture", "livery", "curts", "resume", "b&r", "job hunt", "synapse-advisor", "real home path")
home = str(Path.home())
counts = Counter(dict.fromkeys(terms, 0))
restricted = re.compile(r"career[-_ ]vulture|\blivery[-_]|curts[_ -]?resumes|\bb&r\b|job hunt|synapse-advisor|/home/[^/]+/|https?://127\.0\.0\.1:", re.I)
errors = []
for route in ("index.html", "overview/index.html", "palimpsest/index.html", "synapse/index.html", "myelindrite/index.html", "axon/index.html", "telemetry/index.html", "library/index.html", "sitemap.xml", "robots.txt", "showcase/version.json"):
    if not (root / route).is_file():
        errors.append((route, "missing required public file"))
json_count = 0
checked = 0
css_checked = 0

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attributes):
        for key, value in attributes:
            if key in ("href", "src") and value:
                self.links.append(value)

for path in files:
    if path.is_symlink():
        errors.append((path.relative_to(root), "symlink"))
    contents = path.read_bytes()
    lowered = contents.lower()
    for term in terms:
        counts[term] += lowered.count((home if term == "real home path" else term).lower().encode())
    if path.suffix not in (".css", ".html", ".js", ".json", ".txt", ".xml"):
        continue
    text = contents.decode()
    if restricted.search(text):
        errors.append((path.relative_to(root), "restricted text"))
    if path.suffix == ".json":
        json.loads(text)
        json_count += 1
    if path.suffix == ".css":
        for ref in re.findall(r"""url\(["']?(/[^)"']+)""", text):
            css_checked += 1
            if not (root / urlsplit(ref).path.lstrip("/")).is_file():
                errors.append((path.relative_to(root), ref))
    if path.suffix == ".html":
        parser = References()
        parser.feed(text)
        for ref in parser.links:
            url = urlsplit(ref)
            if not url.path or url.scheme or url.netloc:
                continue
            checked += 1
            target = root / url.path.lstrip("/") if url.path.startswith("/") else path.parent / url.path
            if target.is_dir():
                target /= "index.html"
            if not target.is_file():
                errors.append((path.relative_to(root), ref))

print(f"Public files scanned: {len(files)}")
for term in terms:
    print(f"{term}: {counts[term]}")
print(f"JSON: {json_count} parsed")
print(f"Assets: {checked} HTML references and {css_checked} absolute CSS references checked")
for path, issue in errors:
    print(f"{path}: {issue}")
if errors:
    raise SystemExit(1)
