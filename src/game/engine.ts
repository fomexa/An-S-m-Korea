import type {
  CoreUpdateRecord,
  GameState,
  Pillar,
  PillarId,
  PillarScores,
} from '../types'
import { EMPTY_SCORES, derive, shortcutDebt } from './scoring'
import { PILLARS, PILLAR_BY_ID } from './pillars'

export const QUARTER_EFFORT = 85

/** Rent runs out. Borrowed rankings fade even when nothing goes wrong. */
const BORROWED_DECAY = 0.72

export function newGame(username: string): GameState {
  const clean = username.trim().slice(0, 24) || 'anon'
  return {
    username: clean,
    siteName: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, '')}.com`,
    createdAt: Date.now(),
    quarter: 1,
    effort: QUARTER_EFFORT,
    scores: { ...EMPTY_SCORES },
    risks: { toxicLinks: 0, borrowedEquity: 0 },
    completed: [],
    history: [],
    pendingUpdate: null,
  }
}

export function lockReason(pillar: Pillar, scores: PillarScores): string | null {
  const missing = pillar.requires.filter((r) => scores[r.pillar] < r.min)
  if (missing.length === 0) return null
  return missing
    .map((r) => `${PILLAR_BY_ID[r.pillar].name} at ${r.min}+ (now ${Math.round(scores[r.pillar])})`)
    .join(' · ')
}

export function isUnlocked(pillar: Pillar, scores: PillarScores): boolean {
  return lockReason(pillar, scores) === null
}

const UPDATE_NAMES = [
  'Lantern Update',
  'Helpful Content Refresh',
  'Link Spam Sweep',
  'Site Reputation Enforcement',
  'Trust Signals Update',
  'Answer Quality Update',
]

/**
 * Fires every second quarter. It does not roll dice — it audits the house you
 * actually built. Shortcuts you took two quarters ago come due here.
 */
export function rollCoreUpdate(state: GameState): { next: GameState; record: CoreUpdateRecord } {
  const before = derive(state).authority
  const debt = shortcutDebt(state)
  const d = derive(state)

  const scores: PillarScores = { ...state.scores }
  const risks = { ...state.risks }
  const reasons: string[] = []

  let verdict: CoreUpdateRecord['verdict'] = 'survived'

  if (debt > 28) {
    verdict = 'punished'
    if (risks.toxicLinks > 0) {
      const hit = Math.min(scores.offpage, risks.toxicLinks * 9)
      scores.offpage -= hit
      reasons.push(
        `${risks.toxicLinks} spam link${risks.toxicLinks > 1 ? 's' : ''} in your profile were devalued — off-page fell ${Math.round(hit)} points`,
      )
      risks.toxicLinks = 0
    }
    if (d.borrowed > 4 && d.borrowed / Math.max(d.authority, 1) > 0.35) {
      reasons.push(
        `${Math.round((d.borrowed / Math.max(d.authority, 1)) * 100)}% of your visibility was rented. The host reclaimed most of it overnight`,
      )
      risks.borrowedEquity *= 0.2
    }
    if (scores.content < 45) {
      const hit = Math.min(scores.content, 8)
      scores.content -= hit
      reasons.push('Thin pages were reassessed as unhelpful and lost visibility')
    }
    if (scores.security < 45) {
      reasons.push('Weak security left spam indexed on your own domain, dragging sitewide trust down')
      scores.technical = Math.max(0, scores.technical - 5)
    }
  } else if (debt < 14 && d.foundation > 0.62 && state.completed.length >= 3) {
    verdict = 'rewarded'
    for (const p of PILLARS) {
      if (scores[p.id] > 0 && p.id !== 'parasite') {
        scores[p.id] = Math.min(100, scores[p.id] + 4)
      }
    }
    reasons.push('Nothing here was propped up. A well-founded site gained where weaker competitors lost')
  } else {
    reasons.push('No structural damage, but nothing compounded either — the site held its position')
  }

  risks.borrowedEquity *= BORROWED_DECAY

  const next: GameState = { ...state, scores, risks }
  const after = derive(next).authority

  const record: CoreUpdateRecord = {
    quarter: state.quarter,
    name: UPDATE_NAMES[state.history.length % UPDATE_NAMES.length],
    verdict,
    delta: Math.round((after - before) * 10) / 10,
    diagnosis: reasons.join('. ') + '.',
  }

  return { next: { ...next, history: [...next.history, record], pendingUpdate: record }, record }
}

export type Action =
  | { type: 'complete'; pillar: PillarId; score: number; toxic: number; borrowed: number }
  | { type: 'endQuarter' }
  | { type: 'dismissUpdate' }

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'complete': {
      const pillar = PILLAR_BY_ID[action.pillar]
      // Replaying a pillar keeps your best result — practice improves the house,
      // a worse run never demolishes it.
      const scores: PillarScores = {
        ...state.scores,
        [action.pillar]: Math.max(state.scores[action.pillar], action.score),
      }
      return {
        ...state,
        scores,
        effort: Math.max(0, state.effort - pillar.cost),
        risks: {
          toxicLinks: state.risks.toxicLinks + action.toxic,
          borrowedEquity: Math.min(35, state.risks.borrowedEquity + action.borrowed),
        },
        completed: state.completed.includes(action.pillar)
          ? state.completed
          : [...state.completed, action.pillar],
      }
    }
    case 'endQuarter': {
      const advanced: GameState = {
        ...state,
        quarter: state.quarter + 1,
        effort: QUARTER_EFFORT,
      }
      if (advanced.quarter % 2 === 0) return rollCoreUpdate(advanced).next
      return { ...advanced, risks: { ...advanced.risks, borrowedEquity: advanced.risks.borrowedEquity * BORROWED_DECAY } }
    }
    case 'dismissUpdate':
      return { ...state, pendingUpdate: null }
  }
}
