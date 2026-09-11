export interface MiniGameResult {
  /** Normalised 0-100. Feeds straight into the pillar score. */
  score: number
  toxic: number
  borrowed: number
}

export const btn =
  'rounded-lg px-4 py-2.5 font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
export const btnPrimary = `${btn} bg-brand text-ink hover:bg-brand-deep hover:text-cream`
export const btnGhost = `${btn} border border-edge text-cream hover:bg-panel-2`
