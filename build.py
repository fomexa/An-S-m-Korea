#!/usr/bin/env python3
"""Static site generator for Sehat Compass.

Zero dependencies — Python standard library only.

Content files live in content/<section>/<slug>.html and content/pages/<slug>.html.
Each begins with a JSON front-matter block:

    <!--meta
    { "title": "...", ... }
    meta-->
    <p>body html</p>

Run:  python3 build.py        -> writes dist/
      python3 build.py --check -> build then run validations
"""
import html
import json
import os
import re
import shutil
import sys
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, "dist")
CONFIG = json.load(open(os.path.join(ROOT, "site.config.json"), encoding="utf-8"))
BASE = CONFIG["base_url"].rstrip("/")

META_RE = re.compile(r"^<!--meta\s*(\{.*?\})\s*meta-->\s*", re.S)
H2_RE = re.compile(r'<h2 id="([^"]+)"[^>]*>(.*?)</h2>', re.S)
TAG_RE = re.compile(r"<[^>]+>")


# ---------------------------------------------------------------- helpers

def strip_tags(s):
    return re.sub(r"\s+", " ", TAG_RE.sub("", s)).strip()


def esc(s):
    return html.escape(s or "", quote=True)


def read_content(path):
    raw = open(path, encoding="utf-8").read()
    m = META_RE.match(raw)
    if not m:
        raise SystemExit(f"{path}: missing <!--meta ... meta--> front matter")
    try:
        meta = json.loads(m.group(1))
    except json.JSONDecodeError as e:
        raise SystemExit(f"{path}: bad JSON front matter — {e}")
    meta["_path"] = path
    return meta, raw[m.end():]


def load_templates():
    t = {}
    d = os.path.join(ROOT, "templates")
    for name in os.listdir(d):
        if name.endswith(".html"):
            t[name[:-5]] = open(os.path.join(d, name), encoding="utf-8").read()
    return t


def render(tpl, ctx):
    """Minimal mustache-ish: {{key}} substitution, missing keys become ''."""
    def sub(m):
        return str(ctx.get(m.group(1), ""))
    return re.sub(r"\{\{(\w+)\}\}", sub, tpl)


def write(relpath, text):
    out = os.path.join(DIST, relpath)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write(text)


def toc(body):
    items = H2_RE.findall(body)
    if len(items) < 3:
        return ""
    lis = "".join(
        f'<li><a href="#{esc(i)}">{strip_tags(t)}</a></li>' for i, t in items
    )
    return (
        '<nav class="toc" aria-labelledby="toc-h">'
        '<h2 id="toc-h" class="toc-h">On this page</h2>'
        f"<ol>{lis}</ol></nav>"
    )


# ---------------------------------------------------------------- schema

def jsonld(blocks):
    return "\n".join(
        '<script type="application/ld+json">'
        + json.dumps(b, ensure_ascii=False, separators=(",", ":"))
        + "</script>"
        for b in blocks
    )


def org_node():
    return {
        "@type": "Organization",
        "@id": f"{BASE}/#organization",
        "name": CONFIG["brand"],
        "url": BASE + "/",
        "email": CONFIG["publisher_email"],
        "foundingDate": CONFIG["founded"],
    }


def breadcrumbs(trail):
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n,
             "item": BASE + u}
            for i, (n, u) in enumerate(trail)
        ],
    }


def person_node(key):
    p = CONFIG["people"][key]
    return {
        "@type": "Person",
        "name": p["name"],
        "jobTitle": p["role"],
        "description": p["bio"],
        "url": BASE + p["url"],
    }


def article_schema(meta, url, body):
    is_med = meta.get("section") == "medicines"
    node = {
        "@context": "https://schema.org",
        "@type": "MedicalWebPage" if is_med else "Article",
        "@id": url + "#article",
        "url": url,
        "headline": meta["h1"],
        "name": meta["h1"],
        "description": meta["description"],
        "inLanguage": meta.get("lang", "en"),
        "datePublished": meta["published"],
        "dateModified": meta.get("updated", meta["published"]),
        "author": person_node(meta.get("author", "author-editorial")),
        "publisher": org_node(),
        "isAccessibleForFree": True,
        "wordCount": len(strip_tags(body).split()),
    }
    if is_med:
        node["medicalAudience"] = {"@type": "MedicalAudience",
                                   "audienceType": "Patient"}
        node["lastReviewed"] = meta.get("reviewed", meta["published"])
        node["reviewedBy"] = person_node(
            meta.get("reviewer", "reviewer-pharmacist"))
        if meta.get("drug"):
            d = meta["drug"]
            node["about"] = {
                "@type": "Drug",
                "name": d["brand"],
                "activeIngredient": d["ingredient"],
                "drugClass": d.get("drug_class", ""),
                "administrationRoute": d.get("route", ""),
                "prescriptionStatus": d.get("prescription_status", ""),
            }
    return node


def faq_schema(faqs):
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": strip_tags(q),
             "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}}
            for q, a in faqs
        ],
    }


# ---------------------------------------------------------------- pieces

def answer_box(meta):
    a = meta.get("answer")
    if not a:
        return ""
    ur = meta.get("answer_ur")
    ur_html = (f'<p class="ur" lang="ur" dir="rtl">{ur}</p>' if ur else "")
    return (
        '<div class="answer" role="note">'
        '<h2 class="answer-h" id="quick-answer">Quick answer</h2>'
        f"<p>{a}</p>{ur_html}</div>"
    )


def faq_block(faqs):
    if not faqs:
        return ""
    rows = "".join(
        f"<details><summary>{q}</summary><div>{a}</div></details>"
        for q, a in faqs
    )
    return (
        '<section class="faq" aria-labelledby="faq-h">'
        '<h2 id="faq-h">Frequently asked questions</h2>'
        f"{rows}</section>"
    )


def sources_block(meta):
    srcs = meta.get("sources") or []
    if not srcs:
        return ""
    lis = "".join(
        f'<li>{esc(s["title"])}'
        + (f' — <cite>{esc(s["publisher"])}</cite>' if s.get("publisher") else "")
        + "</li>"
        for s in srcs
    )
    return ('<section class="sources" aria-labelledby="src-h">'
            '<h2 id="src-h">Sources</h2>'
            f"<ol>{lis}</ol></section>")


def byline(meta):
    author = CONFIG["people"][meta.get("author", "author-editorial")]
    bits = [f'<span class="by">By <a href="{esc(author["url"])}">'
            f'{esc(author["name"])}</a></span>']
    if meta.get("section") == "medicines":
        rev = CONFIG["people"][meta.get("reviewer", "reviewer-pharmacist")]
        bits.append(f'<span class="rev">Medically reviewed by '
                    f'<a href="{esc(rev["url"])}">{esc(rev["name"])}</a></span>')
    d = meta.get("updated", meta["published"])
    bits.append(f'<time datetime="{esc(d)}">Updated {esc(d)}</time>')
    return '<div class="byline">' + " · ".join(bits) + "</div>"


def related_block(meta, all_articles):
    slugs = meta.get("related") or []
    by_slug = {a["slug"]: a for a in all_articles}
    picks = [by_slug[s] for s in slugs if s in by_slug and s != meta["slug"]]
    if not picks:
        picks = [a for a in all_articles
                 if a["section"] == meta["section"] and a["slug"] != meta["slug"]][:4]
    if not picks:
        return ""
    lis = "".join(
        f'<li><a href="{a["url_path"]}">{esc(a["h1"])}</a></li>' for a in picks[:6]
    )
    return ('<aside class="related" aria-labelledby="rel-h">'
            '<h2 id="rel-h">Related guides</h2>'
            f"<ul>{lis}</ul></aside>")


def nav_html(active=""):
    links = [("/", "Home")]
    for key, s in CONFIG["sections"].items():
        links.append((f"/{key}/", s["title"]))
    links.append(("/about/", "About"))
    cur = ' aria-current="page"'
    return "".join(
        f'<a href="{u}"{cur if u == active else ""}>{esc(t)}</a>'
        for u, t in links
    )


def crumb_html(trail):
    parts = []
    for i, (name, url) in enumerate(trail):
        last = i == len(trail) - 1
        parts.append(f'<span aria-current="page">{esc(name)}</span>' if last
                     else f'<a href="{url}">{esc(name)}</a>')
    return '<nav class="crumbs" aria-label="Breadcrumb">' + \
        '<span class="sep">/</span>'.join(parts) + "</nav>"


# ---------------------------------------------------------------- page render

def head_extra(meta, url, indexable, extra_ld):
    tags = [
        f'<link rel="canonical" href="{url}">',
        f'<meta property="og:type" content="{"article" if meta.get("section") else "website"}">',
        f'<meta property="og:title" content="{esc(meta["title"])}">',
        f'<meta property="og:description" content="{esc(meta["description"])}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:site_name" content="{esc(CONFIG["brand"])}">',
        f'<meta property="og:locale" content="{CONFIG["locale"]}">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:site" content="{esc(CONFIG["twitter"])}">',
    ]
    if not indexable:
        tags.insert(0, '<meta name="robots" content="noindex,follow">')
    else:
        tags.insert(0, '<meta name="robots" content="index,follow,max-snippet:-1,'
                       'max-image-preview:large,max-video-preview:-1">')
    for alt in meta.get("hreflang", []):
        tags.append(f'<link rel="alternate" hreflang="{esc(alt["lang"])}" '
                    f'href="{BASE}{alt["path"]}">')
    tags.append(jsonld(extra_ld))
    return "\n".join(tags)


def build_article(meta, body, tpls, all_articles):
    url = BASE + meta["url_path"]
    indexable = meta.get("verified", True) is not False
    faqs = [(f["q"], f["a"]) for f in meta.get("faqs", [])]
    trail = [("Home", "/")]
    sec = meta.get("section")
    if sec:
        trail.append((CONFIG["sections"][sec]["title"], f"/{sec}/"))
    trail.append((meta["h1"], meta["url_path"]))

    ld = [article_schema(meta, url, body), breadcrumbs(trail)]
    if faqs:
        ld.append(faq_schema(faqs))

    warn = ""
    if not indexable:
        warn = ('<div class="warn" role="alert"><strong>Awaiting pharmacist '
                'sign-off.</strong> This guide is published as <code>noindex</code> '
                'and is excluded from the sitemap until its active ingredient is '
                'confirmed against the manufacturer\'s leaflet. See '
                '<a href="/editorial-policy/">our editorial policy</a>.</div>')

    ctx = {
        "lang": meta.get("lang", "en"),
        "dir": "rtl" if meta.get("lang", "en").startswith("ur") else "ltr",
        "title": esc(meta["title"]),
        "description": esc(meta["description"]),
        "head_extra": head_extra(meta, url, indexable, ld),
        "nav": nav_html(f"/{sec}/" if sec else ""),
        "crumbs": crumb_html(trail),
        "h1": meta["h1"],
        "h1_ur": (f'<p class="h1-ur" lang="ur" dir="rtl">{meta["h1_ur"]}</p>'
                  if meta.get("h1_ur") else ""),
        "byline": byline(meta),
        "warn": warn,
        "answer": answer_box(meta),
        "toc": toc(body),
        "body": body,
        "faq": faq_block(faqs),
        "sources": sources_block(meta),
        "related": related_block(meta, all_articles),
        "brand": esc(CONFIG["brand"]),
        "year": datetime.now(timezone.utc).year,
        "footer_nav": footer_nav(),
    }
    write(meta["out"], render(tpls["article"], ctx))
    return indexable


def footer_nav():
    items = [("/about/", "About"), ("/contact/", "Contact"),
             ("/editorial-policy/", "Editorial Policy"),
             ("/medical-disclaimer/", "Medical Disclaimer"),
             ("/privacy-policy/", "Privacy"), ("/terms/", "Terms")]
    return "".join(f'<a href="{u}">{esc(t)}</a>' for u, t in items)


def build_hub(key, section, arts, tpls):
    url = f"{BASE}/{key}/"
    trail = [("Home", "/"), (section["title"], f"/{key}/")]
    cards = "".join(
        f'<li class="card"><a href="{a["url_path"]}"><h2>{esc(a["h1"])}</h2>'
        + (f'<p class="ur" lang="ur" dir="rtl">{a["h1_ur"]}</p>' if a.get("h1_ur") else "")
        + f'<p>{esc(a["description"])}</p></a></li>'
        for a in arts
    )
    ld = [breadcrumbs(trail), {
        "@context": "https://schema.org", "@type": "CollectionPage",
        "url": url, "name": section["title"],
        "description": section["description"],
        "publisher": org_node(),
        "mainEntity": {
            "@type": "ItemList",
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1,
                 "url": BASE + a["url_path"], "name": a["h1"]}
                for i, a in enumerate(arts)],
        }}]
    meta = {"title": f"{section['title']} — {CONFIG['brand']}",
            "description": section["description"]}
    ctx = {
        "lang": "en", "dir": "ltr",
        "title": esc(meta["title"]), "description": esc(meta["description"]),
        "head_extra": head_extra(meta, url, True, ld),
        "nav": nav_html(f"/{key}/"), "crumbs": crumb_html(trail),
        "h1": esc(section["title"]),
        "h1_ur": f'<p class="h1-ur" lang="ur" dir="rtl">{section["title_ur"]}</p>',
        "intro": esc(section["description"]),
        "cards": cards, "count": len(arts),
        "brand": esc(CONFIG["brand"]),
        "year": datetime.now(timezone.utc).year,
        "footer_nav": footer_nav(),
    }
    write(f"{key}/index.html", render(tpls["hub"], ctx))


def build_home(arts, tpls):
    url = BASE + "/"
    ld = [
        {"@context": "https://schema.org", "@graph": [
            org_node(),
            {"@type": "WebSite", "@id": f"{BASE}/#website", "url": url,
             "name": CONFIG["brand"], "description": CONFIG["tagline"],
             "publisher": {"@id": f"{BASE}/#organization"},
             "inLanguage": ["en", "ur"]},
        ]}]
    secs = ""
    for key, s in CONFIG["sections"].items():
        items = [a for a in arts if a["section"] == key][:8]
        lis = "".join(
            f'<li><a href="{a["url_path"]}">{esc(a["h1"])}</a></li>' for a in items)
        secs += (f'<section class="home-sec"><h2><a href="/{key}/">'
                 f'{esc(s["title"])}</a></h2><p>{esc(s["description"])}</p>'
                 f"<ul>{lis}</ul>"
                 f'<p><a class="more" href="/{key}/">All {len(items)} guides →</a></p>'
                 "</section>")
    meta = {"title": f"{CONFIG['brand']} — {CONFIG['tagline']}",
            "description": CONFIG["tagline"]}
    ctx = {
        "lang": "en", "dir": "ltr",
        "title": esc(meta["title"]), "description": esc(meta["description"]),
        "head_extra": head_extra(meta, url, True, ld),
        "nav": nav_html("/"),
        "brand": esc(CONFIG["brand"]),
        "brand_ur": CONFIG["brand_ur"],
        "tagline": esc(CONFIG["tagline"]),
        "tagline_ur": CONFIG["tagline_ur"],
        "sections": secs,
        "year": datetime.now(timezone.utc).year,
        "footer_nav": footer_nav(),
    }
    write("index.html", render(tpls["home"], ctx))


# ---------------------------------------------------------------- feeds

def build_sitemap(urls):
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    def block(items):
        return "".join(
            f"<url><loc>{esc(u)}</loc><lastmod>{esc(m)}</lastmod></url>"
            for u, m in items)
    posts = [(u, m) for u, m, kind in urls if kind == "post"]
    pages = [(u, m) for u, m, kind in urls if kind != "post"]
    write("post-sitemap.xml",
          '<?xml version="1.0" encoding="UTF-8"?>'
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
          + block(posts) + "</urlset>")
    write("page-sitemap.xml",
          '<?xml version="1.0" encoding="UTF-8"?>'
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
          + block(pages) + "</urlset>")
    write("sitemap_index.xml",
          '<?xml version="1.0" encoding="UTF-8"?>'
          '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
          + "".join(f"<sitemap><loc>{BASE}/{n}</loc>"
                    f"<lastmod>{now}</lastmod></sitemap>"
                    for n in ("post-sitemap.xml", "page-sitemap.xml"))
          + "</sitemapindex>")


def build_robots():
    write("robots.txt",
          "User-agent: *\nAllow: /\n\n"
          "# AI assistants are welcome to read and cite these pages.\n"
          "User-agent: GPTBot\nAllow: /\n"
          "User-agent: ClaudeBot\nAllow: /\n"
          "User-agent: PerplexityBot\nAllow: /\n"
          "User-agent: Google-Extended\nAllow: /\n\n"
          f"Sitemap: {BASE}/sitemap_index.xml\n")


def build_llms(arts):
    lines = [f"# {CONFIG['brand']}", "", f"> {CONFIG['tagline']}", "",
             "Every medicine guide is written from primary drug references and "
             "checked by a pharmacist before it is indexed. Guides awaiting "
             "sign-off are marked noindex and are not listed here.", ""]
    for key, s in CONFIG["sections"].items():
        lines.append(f"## {s['title']}")
        lines.append("")
        for a in arts:
            if a["section"] == key:
                lines.append(f"- [{a['h1']}]({BASE}{a['url_path']}): "
                             f"{a['description']}")
        lines.append("")
    write("llms.txt", "\n".join(lines))


def build_feed(arts):
    now = datetime.now(timezone.utc).strftime("%a, %d %b %Y %H:%M:%S +0000")
    items = "".join(
        f"<item><title>{esc(a['h1'])}</title>"
        f"<link>{BASE}{a['url_path']}</link>"
        f"<guid isPermaLink=\"true\">{BASE}{a['url_path']}</guid>"
        f"<description>{esc(a['description'])}</description></item>"
        for a in arts[:30])
    write("feed.xml",
          '<?xml version="1.0" encoding="UTF-8"?>'
          '<rss version="2.0"><channel>'
          f"<title>{esc(CONFIG['brand'])}</title><link>{BASE}/</link>"
          f"<description>{esc(CONFIG['tagline'])}</description>"
          f"<lastBuildDate>{now}</lastBuildDate>{items}</channel></rss>")


# ---------------------------------------------------------------- main

def collect():
    arts, pages = [], []
    for section in list(CONFIG["sections"]) + ["pages"]:
        d = os.path.join(ROOT, "content", section)
        if not os.path.isdir(d):
            continue
        for name in sorted(os.listdir(d)):
            if not name.endswith(".html"):
                continue
            meta, body = read_content(os.path.join(d, name))
            slug = name[:-5]
            meta["slug"] = slug
            if section == "pages":
                meta["section"] = None
                meta["url_path"] = f"/{slug}/"
                meta["out"] = f"{slug}/index.html"
                pages.append((meta, body))
            else:
                meta["section"] = section
                meta["url_path"] = f"/{section}/{slug}/"
                meta["out"] = f"{section}/{slug}/index.html"
                arts.append((meta, body))
    return arts, pages


def main():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    tpls = load_templates()
    arts, pages = collect()

    art_metas = [m for m, _ in arts]
    art_metas.sort(key=lambda m: (m["section"], -m.get("priority", 0), m["slug"]))

    urls = []
    for meta, body in arts:
        if build_article(meta, body, tpls, art_metas):
            urls.append((BASE + meta["url_path"],
                         meta.get("updated", meta["published"]), "post"))
    for meta, body in pages:
        if build_article(meta, body, tpls, art_metas):
            urls.append((BASE + meta["url_path"],
                         meta.get("updated", meta["published"]), "page"))

    indexed = [m for m in art_metas if m.get("verified", True) is not False]
    for key, s in CONFIG["sections"].items():
        build_hub(key, s, [m for m in indexed if m["section"] == key], tpls)
        urls.append((f"{BASE}/{key}/",
                     datetime.now(timezone.utc).strftime("%Y-%m-%d"), "page"))
    build_home(indexed, tpls)
    urls.append((BASE + "/", datetime.now(timezone.utc).strftime("%Y-%m-%d"), "page"))

    build_sitemap(urls)
    build_robots()
    build_llms(indexed)
    build_feed(indexed)
    shutil.copytree(os.path.join(ROOT, "assets"), os.path.join(DIST, "assets"))
    write("404.html", render(tpls["notfound"], {
        "lang": "en", "dir": "ltr", "title": "Page not found",
        "description": "That page does not exist.",
        "head_extra": '<meta name="robots" content="noindex">',
        "nav": nav_html(), "brand": esc(CONFIG["brand"]),
        "year": datetime.now(timezone.utc).year, "footer_nav": footer_nav()}))

    held = [m["slug"] for m in art_metas if m.get("verified", True) is False]
    print(f"built {len(arts)} articles + {len(pages)} pages -> dist/")
    print(f"  indexable: {len(urls)} urls in sitemap")
    if held:
        print(f"  held (noindex, awaiting sign-off): {len(held)} -> {', '.join(held)}")
    if "--check" in sys.argv:
        check(art_metas)


def check(metas):
    errs, warns = [], []
    seen_titles, seen_desc = {}, {}
    for m in metas:
        t, d = m["title"], m["description"]
        if len(t) > 62:
            warns.append(f"{m['slug']}: title {len(t)} chars (>62)")
        if not 110 <= len(d) <= 165:
            warns.append(f"{m['slug']}: description {len(d)} chars (want 110-165)")
        if t in seen_titles:
            errs.append(f"duplicate title: {m['slug']} vs {seen_titles[t]}")
        if d in seen_desc:
            errs.append(f"duplicate description: {m['slug']} vs {seen_desc[d]}")
        seen_titles[t], seen_desc[d] = m["slug"], m["slug"]
        if m["section"] == "medicines" and not m.get("drug"):
            errs.append(f"{m['slug']}: medicine page missing 'drug' block")
    # every emitted json-ld must parse
    for dirpath, _, files in os.walk(DIST):
        for fn in files:
            if not fn.endswith(".html"):
                continue
            p = os.path.join(dirpath, fn)
            txt = open(p, encoding="utf-8").read()
            for blob in re.findall(
                    r'<script type="application/ld\+json">(.*?)</script>', txt, re.S):
                try:
                    json.loads(blob)
                except json.JSONDecodeError as e:
                    errs.append(f"{p}: invalid JSON-LD — {e}")
            if "<h1" not in txt:
                errs.append(f"{p}: no <h1>")
    for w in warns:
        print("  warn:", w)
    for e in errs:
        print("  ERROR:", e)
    print(f"check: {len(errs)} errors, {len(warns)} warnings")
    if errs:
        sys.exit(1)


if __name__ == "__main__":
    main()
