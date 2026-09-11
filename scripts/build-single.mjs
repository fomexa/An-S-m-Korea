/**
 * Packs the built app into one self-contained HTML file — no separate CSS or
 * JS requests — so it can be opened straight off disk, emailed, or dropped on
 * any static host.
 *
 *   npm run build && npm run build:single   # -> dist/seo-estate.html
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const ASSETS = 'dist/assets'
const pick = (ext) => {
  const f = readdirSync(ASSETS).find((n) => n.endsWith(ext))
  if (!f) throw new Error(`No ${ext} found in ${ASSETS}. Run "npm run build" first.`)
  return readFileSync(join(ASSETS, f), 'utf8')
}

const css = pick('.css')
const js = pick('.js')

// Inlining is only safe while neither file can close its own tag early.
if (js.includes('</script')) throw new Error('Bundle contains a closing script tag')
if (css.includes('</style')) throw new Error('Stylesheet contains a closing style tag')

const out = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>SEO Estate</title>
<style>
${css}
</style>
</head>
<body>
<div id="root"></div>
<script type="module">
${js}
</script>
</body>
</html>
`

writeFileSync('dist/seo-estate.html', out)
console.log(`dist/seo-estate.html — ${(out.length / 1024).toFixed(0)} KB, no external requests`)
