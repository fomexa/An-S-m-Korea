# Build and deploy

## Build

```bash
python3 build.py --check
```

No dependencies — Python 3 standard library only. Output goes to `dist/`, which is a complete
static site. `--check` runs the validations (title and description lengths, duplicate metadata,
JSON-LD parse, missing `<h1>`, medicine pages missing a `drug` block) and exits non-zero on error.

## Preview locally

```bash
python3 -m http.server -d dist 8000
```

Then open `http://localhost:8000`. Note that the local server does not rewrite
`/path/` to `/path/index.html` in exactly the way every host does — check your host's
behaviour before assuming a working preview means a working deploy.

## Deploy

`dist/` is plain static files, so any static host works.

| Host | Command / setting |
|---|---|
| Netlify | Build `python3 build.py`, publish directory `dist` |
| Vercel | Build `python3 build.py`, output directory `dist` |
| Cloudflare Pages | Build `python3 build.py`, output `dist` |
| GitHub Pages | Build in Actions, upload `dist` as the Pages artifact |
| Any VPS | `rsync -av --delete dist/ user@host:/var/www/site/` |

### Host configuration that matters

- **Clean URLs.** Pages are emitted as `path/index.html`, so `/medicines/coldrex-.../`
  resolves without configuration on every host in the table above.
- **404.** Point the host's not-found handler at `/404.html`.
- **HTTPS and www.** Pick one canonical hostname and 301 everything else to it. Canonical
  tags come from `base_url` in `site.config.json` — they must match the hostname you serve.
- **Compression.** Enable gzip or brotli. The pages are small, but Urdu text is multi-byte
  and compresses very well.
- **Cache headers.** `assets/style.css` can be cached long; HTML should revalidate.

## Performance notes

The site ships **no JavaScript and no web fonts** by design. Urdu renders through the system
font stack in `assets/style.css`, which is ordered for the Nastaliq and Naskh faces most likely
to be present on Pakistani Android devices.

That is a deliberate trade: a hosted Nastaliq webfont is 200–400 KB and would be the single
heaviest thing on the page. Since a large share of this audience is on mid-range Android over
mobile data, system fonts win on the metric that actually affects rankings and bounce rate.
If you later decide a consistent Nastaliq rendering matters more than the weight, subset the
font to the Urdu range and `preload` it — do not drop in the full file.

## Adding a page

1. Copy `docs/article-template.html` to `content/<section>/<slug>.html`
2. Fill the front matter — `verified: false` until a pharmacist signs the page off
3. `python3 build.py --check`

The URL is derived from the path: `content/medicines/foo.html` → `/medicines/foo/`.

## The verification gate

`build.py` treats `"verified": false` as a hard gate. Such a page is written to `dist/` but is
served `noindex`, is excluded from both sitemaps, from `llms.txt`, from its section listing and
from every related-article block, and carries a visible banner. This is enforced in code so
that an unreviewed drug page cannot reach a reader through an editorial oversight.

See `docs/verification.md` for the full pre-launch checklist.
