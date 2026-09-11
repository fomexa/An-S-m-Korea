import type { GameState } from '../types'
import { EMPTY_SCORES } from './scoring'

const KEY = 'seo-estate:save:v1'

/**
 * The entire persistence layer. Everything the player owns lives here, so
 * swapping localStorage for a real backend later means rewriting this file
 * and nothing else.
 */
export function load(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as GameState
    if (!parsed?.username) return null
    // Guard against a save written by an older build missing newer pillars.
    return { ...parsed, scores: { ...EMPTY_SCORES, ...parsed.scores } }
  } catch {
    return null
  }
}

export function save(state: GameState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // A full or blocked store must never break the game.
  }
}

export function clear(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* no-op */
  }
}
