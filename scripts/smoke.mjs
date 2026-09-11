/**
 * End-to-end check that every pillar is genuinely playable, that a profile
 * survives a reload, and that Core Updates fire.
 *
 *   npm run build && npm run preview   # in one terminal
 *   npm run smoke                      # in another
 */
import { chromium } from 'playwright'

const BASE = process.env.BASE_URL ?? 'http://localhost:4173'
// Set CHROMIUM_PATH when the machine already has a Chromium that Playwright
// did not download itself (CI images, sandboxes, Nix, a system browser).
const EXECUTABLE = process.env.CHROMIUM_PATH
const IDS = ['keyword', 'technical', 'security', 'onpage', 'content', 'offpage', 'geo', 'social', 'omni', 'parasite']

const errors = []
let failed = 0
const check = (name, pass, detail = '') => {
  if (!pass) failed++
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`)
}

const browser = await chromium.launch(EXECUTABLE ? { executablePath: EXECUTABLE } : {})
const page = await browser.newPage({ viewport: { width: 1280, height: 950 } })
page.on('pageerror', (e) => errors.push(e.message))
await page.goto(BASE, { waitUntil: 'networkidle' })

// --- a username creates a profile, and gating starts closed ---------------
await page.fill('#username', 'smoketest')
await page.getByRole('button', { name: 'Start building' }).click()
await page.waitForSelector('[data-pillar="keyword"]')
check('username becomes a domain', (await page.textContent('header .truncate')).includes('smoketest.com'))
check('keyword research is open from the start', await page.locator('[data-pillar="keyword"]').isEnabled())
check('technical SEO is gated behind it', await page.locator('[data-pillar="technical"]').isDisabled())

// --- a profile survives a reload -----------------------------------------
await page.reload({ waitUntil: 'networkidle' })
await page.waitForSelector('[data-pillar="keyword"]')
check('the save survives a reload', (await page.textContent('header .truncate')).includes('smoketest'))

// --- every pillar opens, plays and scores --------------------------------
await page.evaluate((ids) => {
  const s = JSON.parse(localStorage.getItem('seo-estate:save:v1'))
  for (const id of ids) s.scores[id] = 60
  s.effort = 9999
  localStorage.setItem('seo-estate:save:v1', JSON.stringify(s))
}, IDS)
await page.reload({ waitUntil: 'networkidle' })

for (const id of IDS) {
  await page.waitForSelector(`[data-pillar="${id}"]`)
  await page.click(`[data-pillar="${id}"]`)
  await page.waitForSelector('text=THE LESSON')

  if (await page.locator('[data-card]').count()) {
    const cards = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.dataset.card))
    for (const c of cards) {
      await page.click(`[data-card="${c}"]`)
      await page.locator('[data-drop]').first().click()
    }
    await page.getByRole('button', { name: 'Check my work' }).click()
    await page.getByRole('button', { name: /Build it/ }).click()
  } else if (await page.locator('[data-option]').count()) {
    await page.locator('[data-option]').first().click()
    await page.getByRole('button', { name: 'Commit this plan' }).click()
    await page.getByRole('button', { name: /Build it/ }).click()
  } else {
    for (let guard = 0; guard < 12; guard++) {
      await page.locator('[data-choice]').first().click()
      await page.waitForTimeout(120)
      const fin = page.getByRole('button', { name: 'Finish', exact: true })
      if (await fin.count()) { await fin.click(); break }
      await page.getByRole('button', { name: 'Next', exact: true }).click()
      await page.waitForTimeout(120)
    }
  }
  const scored = await page.locator('.text-5xl').textContent().catch(() => null)
  check(`${id} plays to a score`, scored !== null, scored ? `${scored}/100` : 'no result screen')
  await page.getByRole('button', { name: 'Back to the house' }).click()
  await page.waitForSelector(`[data-pillar="${id}"]`)
}

// --- shortcuts come due at the Core Update -------------------------------
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('seo-estate:save:v1'))
  s.risks.toxicLinks = 3
  s.scores.offpage = 60
  localStorage.setItem('seo-estate:save:v1', JSON.stringify(s))
})
await page.reload({ waitUntil: 'networkidle' })
await page.getByRole('button', { name: /End quarter/ }).first().click()
await page.waitForSelector('text=Algorithm update')
const diagnosis = await page.locator('text=/spam link/').count()
check('a Core Update fires and names the spam links', diagnosis > 0)
await page.getByRole('button', { name: 'Continue building' }).click()
check('off-page was actually docked', Number(await page.locator('[data-pillar="offpage"] .text-lg').textContent()) < 60)

// --- mobile ---------------------------------------------------------------
await page.setViewportSize({ width: 390, height: 844 })
await page.waitForTimeout(300)
const scrollW = await page.evaluate(() => document.documentElement.scrollWidth)
check('no horizontal overflow at 390px', scrollW <= 391, `${scrollW}px`)

check('no uncaught page errors', errors.length === 0, errors.join(' | '))
await browser.close()
console.log(failed ? `\n${failed} check(s) failed` : '\nAll smoke checks passed')
process.exit(failed ? 1 : 0)
