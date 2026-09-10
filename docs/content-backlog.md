# Content backlog — the six remaining medicine targets

Six keywords from the competitor's traffic set are **not** written. This was a deliberate
call, and it is worth understanding why before you fill them in.

For these six brands, the active ingredient could not be established with enough confidence to
publish. Writing a drug page around a guessed ingredient is not a content-quality problem, it
is a safety problem — and on a YMYL site it is also the fastest way to lose the trust signals
the whole strategy depends on. Guessing here would have undermined the six pages that are
solid.

Each brief below is complete apart from that one fact. Confirm the ingredient from a pack or
the DRAP register, then write to the brief.

## How to write one

Copy `docs/article-template.html` into `content/medicines/<slug>.html`, fill the front matter,
and follow the structure of an existing page — `coldrex-tablet-uses-in-urdu.html` is the
reference implementation. Rules that are not negotiable:

- **Urdu body copy**, written in Urdu, with an English summary paragraph. Not machine translation.
- **No dosages.** Point to the pack and the prescriber.
- **One extractable `answer`** of 40–60 words, plus `answer_ur`. This is what wins the snippet
  and what AI assistants quote.
- **`verified: false` until a pharmacist signs it off.** The build enforces the consequences.
- **4–6 FAQs** answering what people actually ask, not what is easy to answer.

---

### 1. `provas-n-tablet-uses-in-urdu` — highest priority

- **Keyword:** provas n tablet uses in urdu · **Volume:** 2,800 · **Competitor:** position 6
- **Why first:** largest volume in the entire set and the competitor ranks poorly on it.
  Their page returns 236 visits from 2,800 searches — a top-3 page should roughly double that.
- **To confirm:** active ingredient(s), strength, whether the "-N" suffix denotes a
  combination or a reformulation of a base "Provas" product.
- **Cover:** what it treats · how it works, in one plain paragraph · who must avoid it ·
  interactions · side effects · when to see a doctor instead.

### 2. `hydrozole` — done. See `content/medicines/hydrozole-cream-uses-in-urdu.html`.

### 3. `flexin-tablet-uses-in-urdu`

- **Keyword volume:** 900 · **Competitor:** position 9 — weakest position in the set
- **To confirm:** whether this is an NSAID, a muscle relaxant, or a combination. This
  determines the entire safety section, so it cannot be inferred.
- **Cover:** if NSAID — stomach and kidney warnings, and the interaction with blood pressure
  medicines, are the core of the page. Pain-relief pages also need an explicit "this masks
  pain, it does not treat the cause" section.

### 4. `focin-ultra-sachet-uses-in-urdu`

- **Keyword volume:** 700 · **Competitor:** position 4
- **To confirm:** ingredient and whether it is a single-dose sachet.
- **Cover:** if it is a urinary antibiotic, the page should be built around UTI symptoms,
  why a single dose can be enough, why the full treatment still matters, and when a UTI
  needs urgent care (fever, back pain, blood).

### 5. `cytopan-tablet-uses-in-urdu`

- **Keyword volume:** 1,000 · **Competitor:** position 2
- **To confirm:** ingredient. The name is not diagnostic of a class.
- **Cover:** standard structure. Competitor holds position 2, so this needs to be clearly
  better rather than merely equivalent — lean on the Urdu quality and the FAQ depth.

### 6. `cellgee-tablet-uses-in-urdu`

- **Keyword volume:** 600 · **Competitor:** position 4
- **To confirm:** ingredient; check whether it is a supplement rather than a drug, which
  changes the framing entirely.
- **Cover:** if it is a supplement, be explicit about what the evidence does and does not
  support. That honesty is a differentiator in a niche full of overclaiming.

### 7. `brotin-tablet-uses-in-urdu`

- **Keyword volume:** 1,000 · **Competitor:** position 2
- **To confirm:** ingredient — likely a mucolytic, but not confirmed.
- **Cover:** if mucolytic — how it thins mucus, why fluid intake matters alongside it, why
  it is not a cough suppressant, and why the two must not be combined casually.

---

## After these, the expansion path

The competitor stopped at 21 pages. The `* uses in urdu` pattern is a template with hundreds of
instances and almost no competition — every common Pakistani brand has the same query shape
and mostly the same weak SERP. Once the core six are live and holding position:

1. Track which of the six reach page one, and how long it takes. That is your ranking velocity.
2. Expand into adjacent query shapes on brands you have already covered: `<brand> side effects
   in urdu`, `<brand> price in pakistan`, `<brand> tablet kis kam aati hai`.
3. Build hub pages per condition (fever, cough, fungal skin infection) that link the brand
   pages together. Topical authority is what turns a set of pages into a site.
4. Only then widen to new brands — and keep the verification gate. It is the thing that will
   let this site hold rankings where the competitor's collapsed by 61%.
