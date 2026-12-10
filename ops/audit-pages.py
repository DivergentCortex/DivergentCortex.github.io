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
analytics = re.search(r'"token":"([^"]+)"', (Path(__file__).resolve().parent / "cloudflare-web-analytics.html").read_text())[1]
google = (Path(__file__).resolve().parent / "google-analytics.html").read_text().strip()
files = sorted(path for path in root.rglob("*") if path.is_file())
terms = ("career", "vulture", "livery", "curts", "resume", "b&r", "job hunt", "synapse-advisor", "real home path")
home = str(Path.home())
counts = Counter(dict.fromkeys(terms, 0))
restricted = re.compile(r"career[-_ ]vulture|\blivery[-_]|curts[_ -]?resumes|\bb&r\b|job hunt|synapse-advisor|/home/[^/]+/|https?://127\.0\.0\.1:", re.I)
errors = []
for route in ("index.html", "overview/index.html", "palimpsest/index.html", "synapse/index.html", "myelindrite/index.html", "axon/index.html", "telemetry/index.html", "library/index.html", "sitemap.xml", "robots.txt", "showcase/version.json"):
    if not (root / route).is_file():
        errors.append((route, "missing required public file"))
# Search engines find every indexable route: robots.txt allows crawling and names the sitemap, and the
# sitemap lists each route that has its own index.html.
origin = json.loads((Path(__file__).resolve().parent.parent / "web/config/showcase-metadata.json").read_text())["public_origin"].rstrip("/")
if (root / "robots.txt").is_file() and (root / "sitemap.xml").is_file():
    robots = (root / "robots.txt").read_text()
    if "Disallow: /\n" in robots or f"Sitemap: {origin}/sitemap.xml" not in robots:
        errors.append(("robots.txt", "blocks crawling or does not name the sitemap"))
    from xml.etree import ElementTree
    listed = {loc.text for loc in ElementTree.parse(root / "sitemap.xml").iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    for page in root.rglob("index.html"):
        route = f"{origin}/{page.parent.relative_to(root).as_posix()}/".replace("/./", "/")
        if page.parent != root / "showcase" and route not in listed:
            errors.append((page.relative_to(root), "missing from sitemap.xml"))
# Every Library publication has its crawlable page.
library = json.loads((Path(__file__).resolve().parent.parent / "web/pages/library/library.json").read_text())
for item in library.get("publications", []):
    if not (root / "library" / item["id"] / "index.html").is_file():
        errors.append((f"library/{item['id']}/index.html", "missing publication page"))
json_count = 0
checked = 0
css_checked = 0

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.headings = 0
        self.paragraphs = 0
        self.canonical = 0
        self.description = 0

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == 'h1': self.headings += 1
        if tag == 'p': self.paragraphs += 1
        if tag == 'link' and attrs.get('rel') == 'canonical': self.canonical += 1
        if tag == 'meta' and attrs.get('name') == 'description' and attrs.get('content'): self.description += 1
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
        if not text.startswith("google-site-verification:") and (text.count(analytics) != 1 or text.count("<!-- Cloudflare Web Analytics -->") != 1):
            errors.append((path.relative_to(root), 'missing or duplicate analytics beacon'))
        if not text.startswith("google-site-verification:") and (text.count(google) != 1 or text.count("<!-- Google Analytics -->") != 1 or text.count("G-XESQFB13ZW") != 2):
            errors.append((path.relative_to(root), 'missing or duplicate Google Analytics tag'))
        if path.name == 'index.html' and (parser.headings != 1 or not parser.paragraphs or parser.canonical != 1 or parser.description != 1):
            errors.append((path.relative_to(root), 'missing or duplicate static SEO content'))
        if path.name == 'index.html':
            blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S)
            if len(blocks) != 1:
                errors.append((path.relative_to(root), 'missing structured data'))
            for block in blocks:
                json.loads(block)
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
