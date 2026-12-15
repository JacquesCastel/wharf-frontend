#!/usr/bin/env python3
"""Inventaire SEO en lecture seule du site public (US-SEO-001).

Usage : python3 -I docs/seo-geo/tools/crawl-inventory.py [BASE_URL] > docs/seo-geo/02-inventaire-urls.csv

- Lit le sitemap, récupère chaque URL (HTTP GET, sans JavaScript), extrait les balises SEO
  et calcule les liens internes entrants/sortants à partir du HTML initial.
- Ne fait que des GET sur des pages publiques, avec un User-Agent identifiable et une pause.
- Aucune dépendance externe (bibliothèque standard uniquement).
"""
import csv, re, sys, time, urllib.request, urllib.error, urllib.parse
from html import unescape

BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://bywharf.com").rstrip("/")
HOST = urllib.parse.urlparse(BASE).netloc
UA = "Mozilla/5.0 (compatible; WharfSEOAudit/1.0; lecture-seule)"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


OPENER = urllib.request.build_opener(NoRedirect)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        r = OPENER.open(req, timeout=20)
        return r.status, dict(r.headers), r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read().decode("utf-8", "replace") if e.fp else ""
    except Exception as e:  # réseau
        return 0, {}, ""


def tag(pattern, html, group=1):
    m = re.search(pattern, html, re.S | re.I)
    return unescape(re.sub(r"\s+", " ", m.group(group)).strip()) if m else ""


def meta(name, html):
    for m in re.finditer(r"<meta\b[^>]*>", html, re.I):
        t = m.group(0)
        if re.search(r'(?:name|property)="%s"' % re.escape(name), t, re.I):
            c = re.search(r'content="([^"]*)"', t)
            return unescape(c.group(1)) if c else ""
    return ""


def links(html):
    out = set()
    for h in re.findall(r'<a\b[^>]*?href="([^"]+)"', html, re.I):
        if h.startswith(("mailto:", "tel:", "javascript:", "#")):
            continue
        u = urllib.parse.urljoin(BASE + "/", h).split("#")[0]
        p = urllib.parse.urlparse(u)
        if p.netloc in (HOST, "www." + HOST):
            out.add(BASE + (p.path.rstrip("/") or ""))
    return out


def norm(u):
    p = urllib.parse.urlparse(u)
    return BASE + (p.path.rstrip("/") or "")


def kind(path):
    if path in ("", "/"):
        return "accueil"
    if path.startswith("/work/"):
        return "réalisation"
    if path == "/work":
        return "portfolio"
    if path.startswith("/insights/auteurs/"):
        return "auteur"
    if path.startswith("/insights/formats/"):
        return "archive format"
    if path.startswith("/insights/"):
        return "archive thème" if path.count("/") == 2 else "article"
    if path == "/insights":
        return "hub insights"
    if path in ("/agence-audiovisuelle-paris", "/film-corporate-paris", "/agence-video-ia-paris"):
        return "page commerciale"
    return "institutionnelle"


INTENT = {
    "/agence-audiovisuelle-paris": "prestataire (agence audiovisuelle Paris)",
    "/film-corporate-paris": "format (film corporate Paris)",
    "/agence-video-ia-paris": "prestataire/format (vidéo IA Paris)",
    "/work": "preuve / portfolio",
    "/": "marque / navigation",
    "/contact": "conversion",
    "/agence": "confiance (qui est Wharf)",
}

sm_status, _, sm = get(BASE + "/sitemap.xml")
sitemap_urls = [unescape(u) for u in re.findall(r"<loc>([^<]+)</loc>", sm)]
rows, outl = {}, {}
for u in sitemap_urls:
    time.sleep(0.3)
    st, hd, html = get(u)
    path = urllib.parse.urlparse(u).path
    title = tag(r"<title>(.*?)</title>", html)
    desc = meta("description", html)
    h1s = re.findall(r"<h1\b[^>]*>(.*?)</h1>", html, re.S | re.I)
    h1 = unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", re.sub(r"<br\s*/?>", " ", h1s[0]))).strip()) if h1s else ""
    canon = tag(r'<link[^>]*rel="canonical"[^>]*href="([^"]*)"', html)
    robots = meta("robots", html)
    xrt = hd.get("x-robots-tag", hd.get("X-Robots-Tag", ""))
    jsonld = sorted(set(re.findall(r'"@type":"([A-Za-z]+)"', html)))
    ol = links(html) - {norm(u)}
    outl[norm(u)] = ol
    problems = []
    if st != 200: problems.append(f"HTTP {st}")
    if not title: problems.append("title absent")
    elif len(title) > 65: problems.append(f"title long ({len(title)} car.)")
    if not desc: problems.append("meta description absente")
    elif len(desc) > 165: problems.append(f"meta description longue ({len(desc)} car.)")
    elif len(desc) < 70: problems.append(f"meta description courte ({len(desc)} car.)")
    if len(h1s) != 1: problems.append(f"{len(h1s)} H1")
    if canon and norm(canon) != norm(u): problems.append("canonical différent de l'URL")
    if not canon: problems.append("canonical absent")
    if "noindex" in (robots + xrt).lower(): problems.append("noindex dans une URL du sitemap")
    if kind(path) == "réalisation" and re.fullmatch(r"/work/[a-z0-9]{20,}", path):
        problems.append("slug = documentId (URL non descriptive)")
    rows[norm(u)] = dict(
        url=u, type=kind(path), statut=st, title=title, meta_description=desc, h1=h1,
        canonical=canon, robots=robots or "(défaut : index, follow)", x_robots_tag=xrt or "",
        dans_sitemap="oui", jsonld="|".join(jsonld), intention=INTENT.get(path, ""),
        problemes=" ; ".join(problems),
    )

inbound = {u: 0 for u in rows}
for src, dsts in outl.items():
    for d in dsts:
        if d in inbound:
            inbound[d] += 1
fields = ["url", "type", "statut", "title", "meta_description", "h1", "canonical", "robots",
          "x_robots_tag", "dans_sitemap", "liens_entrants", "liens_sortants_internes",
          "jsonld", "intention", "problemes", "recommandation"]
w = csv.DictWriter(sys.stdout, fieldnames=fields, lineterminator="\n")
w.writeheader()
for k, r in rows.items():
    r["liens_entrants"] = inbound[k]
    r["liens_sortants_internes"] = len(outl[k])
    if inbound[k] == 0 and r["type"] not in ("accueil",):
        r["problemes"] = (r["problemes"] + " ; " if r["problemes"] else "") + "orpheline (aucun lien interne entrant dans le HTML initial)"
    r["recommandation"] = ""
    w.writerow(r)
