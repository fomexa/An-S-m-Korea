import type { Derived, GameState, PillarScores } from '../types'

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))

export const EMPTY_SCORES: PillarScores = {
  keyword: 0,
  technical: 0,
  security: 0,
  onpage: 0,
  content: 0,
  offpage: 0,
  geo: 0,
  social: 0,
  omni: 0,
  parasite: 0,
}

/**
 * The whole pedagogy lives in this function.
 *
 * Visibility is MULTIPLICATIVE, not additive. Brilliant content on a broken
 * foundation is still invisible, because you multiply by a number near zero.
 * A player who dumps every quarter into Content while Technical sits at 10
 * will watch their traffic refuse to move, and that is the lesson — no tooltip
 * required.
 */
export function derive(state: GameState): Derived {
  const s = state.scores

  // Can the site be crawled, served and trusted at a machine level at all?
  // Floored at 0.12 so a neglected site is crippled, not mathematically dead.
  const foundation = clamp(0.12 + 0.88 * ((s.technical * 0.65 + s.security * 0.35) / 100), 0, 1)

  // Do you have something worth ranking: the right targets, structured, and useful?
  const craft = s.keyword * 0.3 + s.onpage * 0.3 + s.content * 0.4

  // Does the wider web vouch for you? Starts at 0.25 — a brand-new site is
  // not at zero trust, but it is a long way from full credit.
  const trust = clamp(0.25 + 0.75 * ((s.offpage * 0.5 + s.social * 0.25 + s.omni * 0.25) / 100), 0, 1)

  const organic = craft * foundation * trust
  const borrowed = state.risks.borrowedEquity

  const authority = clamp(organic + borrowed, 0, 100)

  // AI engines need to reach you (foundation) and believe you (trust) before
  // any amount of GEO formatting earns a citation.
  const aiCitation = clamp((s.geo / 100) * (0.4 + 0.6 * foundation) * (0.5 + 0.5 * trust) * 100, 0, 100)

  // Rank -> traffic is famously superlinear: position 1 takes a huge share.
  const traffic = Math.round(Math.pow(authority / 10, 2.2) * 9 + aiCitation * 3)

  // Where your house sits on SERP Street against ten established neighbours.
  const rank = clamp(Math.ceil(11 - (authority / 100) * 10), 1, 11)

  return { foundation, craft, trust, organic, borrowed, authority, aiCitation, traffic, rank }
}

/** How badly is this site propped up by things that can be taken away? */
export function shortcutDebt(state: GameState): number {
  const d = derive(state)
  const relianceOnRented = d.authority > 0 ? d.borrowed / d.authority : 0
  return (
    state.risks.toxicLinks * 11 +
    relianceOnRented * 45 +
    Math.max(0, 45 - state.scores.security) * 0.35 +
    Math.max(0, 45 - state.scores.content) * 0.35
  )
}
