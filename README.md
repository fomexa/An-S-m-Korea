# 🏠 SEO Estate

An interactive game for learning SEO and GEO, built on one extended metaphor:

> **Building a website is building a house.** Survey the land before you buy it.
> Pour a foundation nobody will ever see. Only *then* start choosing furniture.

Your username becomes your character and your domain. Ten SEO pillars are ten
construction stages, each played as a hands-on mini-game. On top sits a live
algorithm score and periodic **Core Updates** that audit what you actually
built — so shortcuts pay now and bill later.

Aimed at junior SEOs and marketers (0–18 months) who know the vocabulary but
not the priority order.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

```bash
npm run build        # typecheck + production build to dist/
npm run build:single # packs it into one self-contained dist/seo-estate.html
npm run typecheck
npm run verify:model # asserts the game still teaches the right lessons
npm run smoke        # end-to-end: needs `npm run preview` running
```

No backend, no accounts, no build-time secrets. `dist/` is a static site you
can host anywhere, and `npm run build:single` collapses it into a single HTML
file you can open straight off disk or email to someone.

New players get a **How to play** panel on first load; the header button brings
it back at any time.

---

## The ten pillars

| # | Pillar | The room | What you actually do |
|---|---|---|---|
| 1 | Keyword Research | 🗺️ The Land Survey | Cluster keyword cards by intent; refuse the plots you can't win |
| 2 | Technical SEO | 🧱 Foundation & Plumbing | Spend nine dev days on the fixes that matter, not the ones that look busy |
| 3 | Security | 🔒 Locks & Alarms | Patch, lock down and monitor — without blocking Googlebot along with the attackers |
| 4 | On-page SEO | 🚪 Layout & Signage | Nine edit points on one page: signs on the doors, doorways between rooms |
| 5 | Content SEO | 🛋️ Furniture People Use | Match each query to the format it actually wants — or decline to build |
| 6 | Off-page SEO | 🏘️ The Neighborhood | Judge six link offers. Take, downgrade to a mention, or walk away |
| 7 | GEO | 📡 The AI Concierge | Make the page quotable: extractable answers, a named author, crawler access |
| 8 | Social SEO | 🎉 The Housewarming | Create the demand that causes links, rather than chasing links directly |
| 9 | Omni-channel | 🏢 Branch Locations | Sort channels into compounding, borrowed, searchable, and not-your-buyer |
| 10 | Parasite SEO | 🏨 The Landmark Tower | Rent rankings on someone else's domain — and learn what that actually costs |

Pillars unlock in dependency order. You physically cannot furnish rooms before
the foundation is poured, because that ordering *is* the lesson.

---

## The mechanic that does the teaching

Visibility is **multiplicative**, not additive:

```
Visibility = Craft × Foundation × Trust
```

| Player | Craft | Foundation | Trust | Visitors/mo |
|---|---|---|---|---|
| Content-first (great writing, broken site) | 89 | ×0.19 | ×0.34 | **34** |
| Balanced (mediocre everything) | 55 | ×0.68 | ×0.60 | **139** |

Brilliant content on a broken foundation is multiplied by a number near zero.
A player who dumps every quarter into Content while Technical sits at 10 will
watch their traffic refuse to move — no tooltip required. The HUD draws this
formula live and names the current bottleneck.

`npm run verify:model` asserts this stays true. If a tuning change ever makes
content-first the winning strategy, the build fails.

### Core Updates don't roll dice

Every second quarter an update audits your **shortcut debt** — toxic links
accepted, rankings rented from other domains, security and content neglected.

| Debt | Outcome |
|---|---|
| < 14 | Rewarded: every pillar gains, weaker competitors fall |
| 14–28 | Survived: no damage, nothing compounded |
| > 28 | Punished: spam links devalued, rented rankings reclaimed, cracks in the house |

One bad backlink is a survivable mistake. Three is a pattern — and a pattern is
what an algorithm update actually detects.

---

## Architecture

Three shared interaction engines carry all ten pillars, so the content is what
varies, not the plumbing:

| Engine | Interaction | Used by |
|---|---|---|
| **Sorter** | Drop cards into the right bucket | Keyword, Content, Omni-channel |
| **Triage** | Spend a limited budget; some options are traps | Technical, Security, On-page, Social |
| **Verdict** | Judge one case at a time, live with the outcome | Off-page, GEO, Parasite |

```
src/
├── types.ts              All game types
├── game/
│   ├── pillars.ts        ← all SEO content lives here, and only here
│   ├── scoring.ts        The multiplicative formula + shortcut debt
│   ├── engine.ts         Reducer, unlock rules, Core Updates
│   └── storage.ts        The entire persistence layer (swap this for a backend)
└── components/
    ├── House.tsx         Hand-coded SVG cutaway that grows as you build
    ├── HUD.tsx           The formula, drawn live
    ├── games/            Sorter · Triage · Verdict
    └── …
```

**To change the SEO content, edit `src/game/pillars.ts` only.** Every keyword,
trap, link offer and explanation is data. Nothing in the engine knows what SEO is.

---

## Known limits

- Progress is saved per browser via `localStorage` — no cross-device sync, and
  clearing site data resets the estate. All of it goes through
  `src/game/storage.ts`, so adding a backend means rewriting that file and
  nothing else.
- The numbers are a teaching model, not a simulator. They are tuned so the
  right lesson wins, not to predict anyone's actual rankings.
- Ten signature mini-games, one per pillar. Replaying a room keeps your best
  result, so practice improves the house and a worse run never demolishes it.
