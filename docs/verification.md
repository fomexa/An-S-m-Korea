# Pre-launch verification checklist

This site publishes YMYL (Your Money or Your Life) medical content. Google holds it to a
higher standard than any other category, and more importantly, a wrong active ingredient on a
drug page can hurt someone. Work through this list before you point a domain at `dist/`.

## 1. Confirm every active ingredient

Each medicine page declares its active ingredient in the `drug` block of its front matter.
Those values were written from standard pharmacology knowledge of these brands — **they have
not been checked against a physical pack or a regulator's record.** Brand names are reused
across markets, and formulations change.

Check each one against, in order of preference:
1. The patient information leaflet inside a pack bought locally
2. The DRAP (Drug Regulatory Authority of Pakistan) registration record for the product
3. The manufacturer's own product page

| Page | Declared active ingredient | Checked | By | Date |
|---|---|:--:|---|---|
| `coldrex-tablet-uses-in-urdu` | Paracetamol + phenylephrine + caffeine | ☐ | | |
| `claritek-tablet-uses-in-urdu` | Clarithromycin | ☐ | | |
| `daktarin-oral-gel-uses-in-urdu` | Miconazole | ☐ | | |
| `hydrozole-cream-uses-in-urdu` | Clotrimazole + hydrocortisone | ☐ | | |
| `gtn-cream-uses-in-urdu` | Glyceryl trinitrate | ☐ | | |
| `enflor-sachet-uses-in-urdu` | Saccharomyces boulardii | ☐ | | |

If a check fails, set `"verified": false` in that page's front matter and rebuild. The page
will immediately go `noindex`, drop out of the sitemap, `llms.txt`, the section listing and
all related-article blocks, and gain a visible banner. That gate is enforced by `build.py`,
not by anyone remembering.

## 2. Replace every placeholder

The trust pages ship as templates with `[square bracket]` fields. A visibly templated legal
page is worse for E-E-A-T than no page. Find them all:

```bash
grep -rn '\[' content/pages/ | grep -v 'href' 
```

Also replace the placeholder reviewer in `site.config.json` — `people.reviewer-pharmacist`
carries `"placeholder": true` until you put a real, named, credentialled person there. A
named reviewer with a verifiable registration number is the single highest-value E-E-A-T
signal available on a YMYL site, and a fake one is fraud.

## 3. Set the real domain

`site.config.json` → `base_url`. Everything canonical, OG, sitemap and schema derives from it.

```bash
grep -rn 'sehatcompass.example' . --include=*.json --include=*.md
```

## 4. Legal review

Have a lawyer in your jurisdiction read `privacy-policy`, `terms` and `medical-disclaimer`.
The privacy policy as written is accurate **only** for the site as delivered — static, no
scripts, no cookies. Adding analytics or advertising makes it false.

## 5. Post-deploy checks

- [ ] `curl -sI https://<domain>/robots.txt` returns 200
- [ ] `sitemap_index.xml` lists both child sitemaps and both resolve
- [ ] Rich Results Test passes on one medicine page and one skincare page
- [ ] An Urdu page renders RTL correctly on a real Android phone, not just a desktop browser
- [ ] Search Console property verified, sitemap submitted
- [ ] Lighthouse ≥ 95 on mobile for a medicine page
