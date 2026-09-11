/**
 * Guards the pedagogy, not the code.
 *
 * The whole point of this game is that visibility multiplies rather than adds,
 * and that shortcuts pay now and bill later. If a tuning change ever breaks
 * either of those, the game still runs — it just stops teaching the truth.
 * This script fails loudly when that happens.
 *
 *   node --experimental-strip-types scripts/verify-model.ts
 */
import { derive, shortcutDebt } from '../src/game/scoring.ts'
import type { GameState, PillarScores } from '../src/types.ts'

const EMPTY: PillarScores = {
  keyword: 0, technical: 0, security: 0, onpage: 0, content: 0,
  offpage: 0, geo: 0, social: 0, omni: 0, parasite: 0,
}

const mk = (scores: Partial<PillarScores>, risks = { toxicLinks: 0, borrowedEquity: 0 }): GameState => ({
  username: 'test', siteName: 'test.com', createdAt: 0, quarter: 1, effort: 85,
  scores: { ...EMPTY, ...scores }, risks, completed: [], history: [], pendingUpdate: null,
})

// Mirrors the thresholds in engine.ts rollCoreUpdate.
const PUNISH_ABOVE = 28
const REWARD_BELOW = 14

const contentFirst = mk({ keyword: 85, onpage: 85, content: 95, technical: 10, security: 5, offpage: 20, social: 10, geo: 30 })
const balanced = mk({ keyword: 55, onpage: 55, content: 55, technical: 65, security: 60, offpage: 50, social: 45, omni: 40, geo: 45 })

const checks: [string, boolean, string][] = [
  [
    'a balanced site out-traffics a content-only site',
    derive(balanced).traffic > derive(contentFirst).traffic,
    `${derive(balanced).traffic} vs ${derive(contentFirst).traffic}`,
  ],
  [
    '...even though the content-only site has better craft',
    derive(contentFirst).craft > derive(balanced).craft,
    `craft ${derive(contentFirst).craft.toFixed(0)} vs ${derive(balanced).craft.toFixed(0)}`,
  ],
  [
    'one bad backlink is survivable',
    shortcutDebt(mk({ security: 60, content: 60 }, { toxicLinks: 1, borrowedEquity: 0 })) <= PUNISH_ABOVE,
    `debt ${shortcutDebt(mk({ security: 60, content: 60 }, { toxicLinks: 1, borrowedEquity: 0 })).toFixed(1)}`,
  ],
  [
    'three bad backlinks are a pattern and get punished',
    shortcutDebt(mk({ security: 60, content: 60 }, { toxicLinks: 3, borrowedEquity: 0 })) > PUNISH_ABOVE,
    `debt ${shortcutDebt(mk({ security: 60, content: 60 }, { toxicLinks: 3, borrowedEquity: 0 })).toFixed(1)}`,
  ],
  [
    'leaning on rented rankings is punished',
    shortcutDebt(mk({ keyword: 50, onpage: 50, content: 50, technical: 50, security: 50, offpage: 40 }, { toxicLinks: 0, borrowedEquity: 25 })) > PUNISH_ABOVE,
    `debt ${shortcutDebt(mk({ keyword: 50, onpage: 50, content: 50, technical: 50, security: 50, offpage: 40 }, { toxicLinks: 0, borrowedEquity: 25 })).toFixed(1)}`,
  ],
  [
    'a clean, well-founded site earns the reward branch',
    shortcutDebt(balanced) < REWARD_BELOW,
    `debt ${shortcutDebt(balanced).toFixed(1)}`,
  ],
  [
    'a perfect build reaches the top of SERP Street',
    derive(mk(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, 100])) as PillarScores)).rank === 1,
    `rank ${derive(mk(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, 100])) as PillarScores)).rank}`,
  ],
]

let failed = 0
for (const [name, pass, detail] of checks) {
  if (!pass) failed++
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  (${detail})`)
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll model checks passed')
process.exit(failed ? 1 : 0)
