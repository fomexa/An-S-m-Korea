# Keyword & Traffic Strategy — reverse-engineered from ucaremagazine.com

Source data: two Ahrefs exports supplied by the user
- `ucaremagazine.com top pages / subdomains / all` (17 rows, June 2026 snapshot)
- `ucaremagazine.com perf / subdomains / month6 / daily` (2026-03-10 → 2026-09-10)

## 1. The headline finding: the top-pages export is misleading

The top-pages export shows a total of **6,954 monthly organic visits**, dominated by two
skincare pages credited with 3,944 and 1,303 visits.

The daily performance export — the same domain, the same tool — shows the site has never
exceeded **~2,850 monthly organic visits**, and sits at **~1,729 as of 2026-09-10** across
**21 indexed pages**.

Those two numbers cannot both be true. Reconciling them:

| Cluster | Pages | Traffic in top-pages export | Matches the trend line? |
|---|---|---|---|
| Urdu medicine pages (`* uses in urdu`) | 12 | 1,666 | **Yes** — ~1,666 vs. the ~1,700 the trend reports |
| Skincare comparison pages | 5 | 5,288 | **No** — would put the site at 7k, it never got near that |

**Conclusion: the entire real traffic engine is the 12 Urdu medicine pages.** The skincare
pages are credited with volume from conversational, prompt-shaped keywords
("i'm a skincare beginner. is nivea a good starting brand compared to garnier?" — 82,000/mo).
A keyword with 82,000 monthly searches ranking at position 8 would return thousands of
visits. The trend line proves it returns approximately none. That volume figure is an
AI-prompt estimate, not realised search demand.

### Why this matters for our build
Copying the competitor's page mix at face value would mean pouring effort into the skincare
cluster because it "looks" like 76% of their traffic. It is not. **Priority 1 is the medicine
cluster.** Skincare stays in the plan as a cheap secondary bet — those prompt keywords may
convert into AI-assistant citations even when they return no blue-link clicks — but it is
not where the traffic is.

## 2. The trend line tells us the site is fragile

| Period | Pages | Traffic | Reading |
|---|---|---|---|
| 2026-03-10 | 11 | 895 | Baseline |
| 2026-04-10 | 11 | 2,844 | **Peak.** +218% on a static page count — pure ranking gain |
| 2026-05-26 | 11 | 1,103 | **-61% collapse**, again with no page-count change |
| 2026-07-01 | 14 | 764 | Floor |
| 2026-09-10 | 21 | 1,729 | Recovering by publishing, not by ranking better |

Traffic tripled and then collapsed by 61% while the page count never moved. That is not a
content problem — it is an authority/trust problem. A thin, new domain publishing YMYL
(Your Money or Your Life) medical content gets provisionally ranked, then re-scored down
once Google has enough data on it.

**The exploitable weakness:** they rank at positions 2–9 on real medical queries with a site
that has 0 referring domains on every single page and no visible E-E-A-T signals. The SERP
they are winning is weak. A site with genuine medical review, proper schema, and native-quality
Urdu can take those positions and, unlike them, hold them.

## 3. Target list — priority order

Priority is `volume × realistic CTR gain`, not their current traffic.

### Tier 1 — biggest gaps (they rank badly on high volume)

| Keyword | Volume | Their pos. | Their traffic | Opportunity |
|---|---|---|---|---|
| provas n tablet uses in urdu | 2,800 | 6 | 236 | **+550** |
| hydrozole cream uses in urdu | 1,400 | 9 | 56 | **+340** |
| daktarin oral gel uses in urdu | 1,200 | 6 | 79 | **+260** |
| flexin tablet uses in urdu | 900 | 9 | 35 | **+220** |
| focin ultra sachet uses in urdu | 700 | 4 | 112 | +85 |
| cellgee tablet uses in urdu | 600 | 4 | 59 | +110 |

### Tier 2 — defend/match (they already rank #2, we need parity + better content)

| Keyword | Volume | Their pos. | Their traffic |
|---|---|---|---|
| coldrex tablet uses in urdu | 1,300 | 2 | 241 |
| enflor sachet uses in urdu | 1,200 | 2 | 187 |
| brotin tablet uses in urdu | 1,000 | 2 | 187 |
| gtn cream uses in urdu | 1,000 | 2 | 156 |
| cytopan tablet uses in urdu | 1,000 | 2 | 150 |
| claritek tablet uses in urdu | 600 | 2 | 168 |

### Tier 3 — skincare / GEO bet (low click value, possible AI-citation value)

| Page | Real volume signal | Play |
|---|---|---|
| nivea vs garnier for beginners | 250-ish real, 82k prompt | Answer the prompt phrasing verbatim in an extractable block |
| la roche-posay vs neutrogena for acne | 26k prompt | Same |
| cerave vs the ordinary | 250 | Real query — worth ranking properly |
| nivea vs vaseline for dry skin | 250 | Real query |
| nivea vs aveeno for sensitive skin | 0 (pos 22) | Long tail, cheap to add |

## 4. How we beat them, concretely

1. **Write actual Urdu.** Their pages target Urdu queries. Native Urdu body copy with correct
   RTL rendering and `lang="ur"` markup is the single largest relevance gap available.
2. **Bilingual by design.** Urdu for the searcher, an English summary for Google's entity
   understanding and for AI assistants that index English better.
3. **Extractable answer block at the top.** One 40–60 word direct answer to "what is this
   medicine used for" — this is what wins featured snippets and what LLMs quote.
4. **Real E-E-A-T.** Named author, named medical reviewer, review date, sources cited to
   pharmacopoeia-grade references. They have none of this. On YMYL it is the ranking factor.
5. **Full schema.** `MedicalWebPage` + `Drug` + `FAQPage` + `BreadcrumbList`. They ship none.
6. **Zero-JS static pages.** Perfect Core Web Vitals on the low-end Android devices that
   dominate the Pakistani market their traffic comes from.
7. **Safety gate.** Every drug page carries a `verified` flag. Pages whose active ingredient
   has not been confirmed against a primary source build as `noindex` and stay out of the
   sitemap until a pharmacist signs them off. See `docs/verification.md`.
