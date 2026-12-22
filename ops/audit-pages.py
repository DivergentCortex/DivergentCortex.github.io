"""Validate the generated public website before deployment."""
import json
import re
import sys
from collections import Counter, defaultdict
from html import unescape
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
if (root / "overview").exists():
    errors.append(("overview/", "retired standalone page in public output"))
for route in ("index.html", "palimpsest/index.html", "linchmoot/index.html", "myelindrite/index.html", "axon/index.html", "telemetry/index.html", "library/index.html", "sitemap.xml", "robots.txt", "showcase/version.json"):
    if not (root / route).is_file():
        errors.append((route, "missing required public file"))
# The operator chooses which pages to list. Report coverage without changing that selection.
origin = json.loads((Path(__file__).resolve().parent.parent / "web/config/showcase-metadata.json").read_text())["public_origin"].rstrip("/")
listed = set()
if (root / "robots.txt").is_file() and (root / "sitemap.xml").is_file():
    robots = (root / "robots.txt").read_text()
    if "Disallow: /\n" in robots or f"Sitemap: {origin}/sitemap.xml" not in robots:
        errors.append(("robots.txt", "blocks crawling or does not name the sitemap"))
    from xml.etree import ElementTree
    listed = {loc.text for loc in ElementTree.parse(root / "sitemap.xml").iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    for page in root.rglob("index.html"):
        route = f"{origin}/{page.parent.relative_to(root).as_posix()}/".replace("/./", "/")
        if page.parent != root / "showcase" and route not in listed:
            print(f"::notice::Page omitted from the maintained sitemap: {route}")
# The published site configuration carries no local address, and every in-app link in it is the directory form a static host serves without a redirect.
site_text = (Path(__file__).resolve().parent.parent / "web/config/site.json").read_text()
if re.search(r"127\.0\.0\.1|localhost|~/|/home/|\.divergentcortex\b", site_text):
    errors.append(("web/config/site.json", "local or private address in the published configuration"))
site_config = json.loads(site_text)
for entry in (*site_config["portal"]["doors"], *site_config["pages"]):
    if not urlsplit(entry["href"]).path.endswith("/"):
        errors.append(("web/config/site.json", f"in-app link without trailing slash: {entry['href']}"))
# Every Library publication has its crawlable page.
library = json.loads((Path(__file__).resolve().parent.parent / "web/pages/library/library.json").read_text())
for item in library.get("publications", []):
    if not (root / "library" / item["id"] / "index.html").is_file():
        errors.append((f"library/{item['id']}/index.html", "missing publication page"))
# Every retired address holds a page that forwards to a live one and names it as canonical.
moved = json.loads((Path(__file__).resolve().parent.parent / "web/config/showcase-metadata.json").read_text())["moved"]
forwarding = {}
for route, destination in moved.items():
    page = Path(route.lstrip("/") + ("index.html" if route.endswith("/") else ""))
    forwarding[page] = destination
    target = root / (destination.lstrip("/") + ("index.html" if destination.endswith("/") else ""))
    if not (root / page).is_file() or not target.is_file() or destination in moved:
        errors.append((page, f"retired address does not forward to a page: {destination}"))
    if f"{origin}{route}" in listed:
        errors.append(("sitemap.xml", f"lists a retired address: {route}"))
json_count = 0
checked = 0
css_checked = 0

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.headings = 0
        self.paragraphs = 0
        self.canonical = []
        self.meta = defaultdict(list)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == 'h1': self.headings += 1
        if tag == 'p': self.paragraphs += 1
        if tag == 'link' and attrs.get('rel') == 'canonical': self.canonical.append(attrs.get('href'))
        if tag == 'meta':
            self.meta[attrs.get('name') or attrs.get('property')].append(attrs.get('content', ''))
        for key, value in attributes:
            if key in ("href", "src") and value:
                self.links.append(value)

titles = set()
descriptions = set()


def audit_document(route, document, parser):
    url = origin + '/' + route.as_posix().removesuffix('index.html')
    if parser.headings != 1 or not parser.paragraphs or parser.canonical != [url]:
        errors.append((route, 'invalid static content or canonical URL'))
    if route.name == 'index.html' and ('id="root"' not in document or 'type="module"' not in document):
        errors.append((route, 'missing React entry'))
    meta = parser.meta
    for key in ('description', 'author', 'robots', 'og:type', 'og:image', 'og:image:alt',
                'og:image:width', 'og:image:height', 'twitter:card'):
        if len(meta[key]) != 1 or not meta[key][0].strip():
            errors.append((route, f'missing or duplicate {key}'))
    title = [unescape(value) for value in re.findall(r'<title>([^<]+)</title>', document.split('</head>')[0])]
    if len(title) != 1 or title[0] in titles or descriptions.intersection(meta['description']):
        errors.append((route, 'missing or duplicate title or description'))
    titles.update(title)
    descriptions.update(meta['description'])
    if meta['og:url'] != [url]:
        errors.append((route, 'incorrect social URL'))
    for prefix in ('og:', 'twitter:'):
        if meta[prefix + 'title'] != title or meta[prefix + 'description'] != meta['description']:
            errors.append((route, 'inconsistent social metadata'))
    if meta['twitter:image'] != meta['og:image'] or meta['twitter:image:alt'] != meta['og:image:alt']:
        errors.append((route, 'inconsistent social preview'))
    for image in meta['og:image']:
        if not image.startswith(origin + '/') or not (root / image[len(origin)+1:]).is_file():
            errors.append((route, 'missing social image'))
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', document, re.S)
    graph = json.loads(blocks[0])['@graph'] if len(blocks) == 1 else []
    if not any(node.get('url') == url for node in graph):
        errors.append((route, 'missing or inconsistent structured data'))
    if url != origin + '/' and not any(node['@type'] == 'BreadcrumbList' and
                                       node['itemListElement'][-1]['item'] == url for node in graph):
        errors.append((route, 'missing or inconsistent breadcrumb'))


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
        relative = path.relative_to(root)
        if relative in forwarding:
            destination = forwarding[relative]
            if (parser.canonical != [origin + destination] or text.count(f'<meta http-equiv="refresh" content="0; url={destination}">') != 1
                    or parser.links.count(destination) != 1 or parser.meta["robots"]):
                errors.append((relative, "forwarding page does not send visitors and search engines to its new address"))
            continue
        if not text.startswith("google-site-verification:") and (text.count(analytics) != 1 or text.count("<!-- Cloudflare Web Analytics -->") != 1):
            errors.append((path.relative_to(root), 'missing or duplicate analytics beacon'))
        if not text.startswith("google-site-verification:") and (text.count(google) != 1 or text.count("<!-- Google Analytics -->") != 1 or text.count("G-XESQFB13ZW") != 2):
            errors.append((path.relative_to(root), 'missing or duplicate Google Analytics tag'))
        if not text.startswith("google-site-verification:"):
            audit_document(path.relative_to(root), text, parser)
        for ref in parser.links:
            url = urlsplit(ref)
            if not url.path or url.scheme or url.netloc:
                continue
            checked += 1
            target = root / url.path.lstrip("/") if url.path.startswith("/") else path.parent / url.path
            if target.is_dir():
                if not url.path.endswith("/"):
                    errors.append((path.relative_to(root), f"directory link without trailing slash: {ref}"))
                target /= "index.html"
            if not target.is_file():
                errors.append((path.relative_to(root), ref))

print(f"Unique SEO titles checked: {len(titles)}")
print(f"Public files scanned: {len(files)}")
for term in terms:
    print(f"{term}: {counts[term]}")
print(f"JSON: {json_count} parsed")
print(f"Assets: {checked} HTML references and {css_checked} absolute CSS references checked")
for path, issue in errors:
    print(f"{path}: {issue}")
if errors:
    raise SystemExit(1)
