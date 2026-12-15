#!/usr/bin/env python3
"""Read-only: check every internal link and asset found on sitemap pages (GET/HEAD only)."""
import html, re, sys, urllib.request, urllib.parse, concurrent.futures as cf
BASE = "https://bywharf.com"
UA = {"User-Agent": "wharf-seo-audit/1.0 (read-only)"}
def get(u, method="GET"):
    r = urllib.request.Request(u, headers=UA, method=method)
    try:
        with urllib.request.urlopen(r, timeout=20) as x:
            return x.status, x.read() if method == "GET" else b""
    except urllib.error.HTTPError as e:
        return e.code, b""
    except Exception as e:
        return 0, str(e).encode()
_, sm = get(BASE + "/sitemap.xml")
pages = re.findall(r"<loc>([^<]+)</loc>", sm.decode())
links = {}
for p in pages:
    s, b = get(p)
    for h in re.findall(r'(?:href|src)="([^"#]+)', b.decode("utf8", "ignore")):
        u = urllib.parse.urljoin(p, html.unescape(h))
        pu = urllib.parse.urlparse(u)
        if pu.netloc not in ("bywharf.com", "www.bywharf.com") or pu.scheme not in ("http", "https"):
            continue
        links.setdefault(u.split("?")[0] if "/_next/image" not in u else u, set()).add(p)
def chk(u):
    s, _ = get(u, "HEAD")
    if s in (0, 405, 403, 501): s, _ = get(u)
    return u, s
bad = []
with cf.ThreadPoolExecutor(8) as ex:
    for u, s in ex.map(chk, sorted(links)):
        if s >= 400 or s == 0: bad.append((u, s, sorted(links[u])[:3]))
print(f"pages={len(pages)} unique_internal_targets={len(links)} broken={len(bad)}")
for u, s, f in bad: print(s, u, "<-", f)
