# Sehat Compass

A bilingual (Urdu / English) medicine and skincare information site, built to compete for the
keyword set that `ucaremagazine.com` currently ranks for.

Static, zero-dependency, zero-JavaScript. `python3 build.py` produces `dist/`.

## Why this exists

Analysis of two Ahrefs exports for the competitor showed that its real traffic — roughly
1,700 organic visits a month — comes almost entirely from **12 Urdu-language medicine pages**,
not from the skincare pages that a top-pages export appears to credit with 76% of it. The full
reasoning is in [`docs/keyword-strategy.md`](docs/keyword-strategy.md); it changes what is
worth building.

The competitor's traffic also **collapsed 61% in May 2026 with no change in page count**,
which points at a trust problem rather than a content problem on a thin YMYL domain. The
strategy here is to win the same queries with content that is genuinely better in Urdu, and to
carry the E-E-A-T signals the competitor lacks so the rankings hold.

## What is here

| | Count | Status |
|---|---|---|
| Medicine guides (Urdu-first) | 6 | Written, indexable |
| Medicine guides pending | 6 | Briefed in [`docs/content-backlog.md`](docs/content-backlog.md) |
| Skincare comparisons (English, GEO-oriented) | 5 | Written, indexable |
| Trust pages | 6 | Templates — placeholders must be filled |

Six medicine targets are briefed rather than written. Their active ingredients could not be
established with enough confidence to publish, and guessing on a drug page is a safety
problem before it is a quality one. The briefs contain everything except that one fact.

## Layout

```
site.config.json      brand, domain, sections, author and reviewer profiles
build.py              the generator — stdlib only, ~450 lines
content/
  medicines/          Urdu-first drug guides
  skincare/           English comparison articles
  pages/              about, contact, legal, editorial policy
templates/            article, hub, home, 404
assets/style.css      light/dark, RTL-aware, no webfonts
docs/                 strategy, verification checklist, backlog, deployment
dist/                 build output (gitignored)
```

## Quick start

```bash
python3 build.py --check
python3 -m http.server -d dist 8000
```

## Before you launch

Read [`docs/verification.md`](docs/verification.md). It is short and every item on it matters.
The two that matter most:

1. **Confirm each active ingredient against a real pack or the DRAP register.** Set
   `"verified": false` on any page that fails — the build then forces it `noindex` and out of
   the sitemap automatically.
2. **Replace the placeholder medical reviewer** in `site.config.json` with a real, named,
   credentialled person. A named reviewer is the highest-value E-E-A-T signal on a YMYL site.
   A fabricated one is fraud.

## SEO features

Per page: canonical, Open Graph, Twitter card, `MedicalWebPage`/`Article` + `Drug` +
`FAQPage` + `BreadcrumbList` JSON-LD, auto table of contents, extractable answer block,
author and reviewer byline with review date, cited sources, related-article internal links.

Site-wide: `sitemap_index.xml` with split post/page sitemaps, `robots.txt` with explicit
AI-crawler allowances, `llms.txt`, RSS, correct `lang`/`dir` on Urdu content.
