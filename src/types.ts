/** The ten SEO pillars, in the order a real site should be built. */
export type PillarId =
  | 'keyword'
  | 'technical'
  | 'security'
  | 'onpage'
  | 'content'
  | 'offpage'
  | 'geo'
  | 'social'
  | 'omni'
  | 'parasite'

/** Each pillar's mini-game runs on one of three shared interaction engines. */
export type EngineKind = 'sorter' | 'triage' | 'verdict'

export interface PillarScores {
  keyword: number
  technical: number
  security: number
  onpage: number
  content: number
  offpage: number
  geo: number
  social: number
  omni: number
  parasite: number
}

/** ---- Engine: Sorter — drop cards into the bucket they belong in. ---- */
export interface SorterCard {
  id: string
  label: string
  hint?: string
  correctBucket: string
  why: string
}
export interface SorterBucket {
  id: string
  label: string
  blurb: string
}
export interface SorterSpec {
  kind: 'sorter'
  buckets: SorterBucket[]
  cards: SorterCard[]
}

/** ---- Engine: Triage — spend a limited budget on the fixes that matter. ---- */
export interface TriageOption {
  id: string
  label: string
  detail: string
  cost: number
  /** Points awarded if chosen. Negative = a trap that looks productive. */
  value: number
  why: string
}
export interface TriageSpec {
  kind: 'triage'
  budget: number
  budgetLabel: string
  options: TriageOption[]
}

/** ---- Engine: Verdict — judge offers one at a time, live with the result. ---- */
export interface VerdictChoice {
  id: string
  label: string
  value: number
  /** Side effects that come due later, at the next Core Update. */
  toxic?: number
  borrowed?: number
}
export interface VerdictItem {
  id: string
  title: string
  body: string
  stats?: { label: string; value: string; tone?: 'good' | 'bad' | 'neutral' }[]
  bestChoiceId: string
  why: string
  /** Overrides the shared choice set — used where every item has its own options. */
  choices?: VerdictChoice[]
}
export interface VerdictSpec {
  kind: 'verdict'
  choices: VerdictChoice[]
  items: VerdictItem[]
}

export type GameSpec = SorterSpec | TriageSpec | VerdictSpec

export interface Pillar {
  id: PillarId
  /** SEO name, e.g. "Technical SEO". */
  name: string
  /** House metaphor name, e.g. "Foundation & Plumbing". */
  room: string
  icon: string
  tagline: string
  /** The one sentence a player should walk away with. */
  lesson: string
  /** Pillars that must reach `requires.min` before this unlocks. */
  requires: { pillar: PillarId; min: number }[]
  cost: number
  game: GameSpec
}

export interface RiskLedger {
  /** Spam links accepted. They pay now and bite at the next Core Update. */
  toxicLinks: number
  /** Ranking equity rented from someone else's domain. Decays every quarter. */
  borrowedEquity: number
}

export interface CoreUpdateRecord {
  quarter: number
  name: string
  verdict: 'rewarded' | 'survived' | 'punished'
  delta: number
  diagnosis: string
}

export interface GameState {
  username: string
  siteName: string
  createdAt: number
  quarter: number
  effort: number
  scores: PillarScores
  risks: RiskLedger
  completed: PillarId[]
  history: CoreUpdateRecord[]
  /** Pending Core Update to show the player, if any. */
  pendingUpdate: CoreUpdateRecord | null
}

export interface Derived {
  foundation: number
  craft: number
  trust: number
  organic: number
  borrowed: number
  authority: number
  aiCitation: number
  traffic: number
  rank: number
}
