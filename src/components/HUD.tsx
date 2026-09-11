import type { Derived, GameState } from '../types'
import { QUARTER_EFFORT } from '../game/engine'

interface Props {
  state: GameState
  derived: Derived
}

function Stat({
  label,
  value,
  sub,
  accent,
}: {
  label: string
  value: string
  sub?: string
  accent?: string
}) {
  return (
    <div className="rounded-xl border border-edge bg-panel px-3.5 py-3">
      <div className="text-[11px] uppercase tracking-wide text-muted">{label}</div>
      <div className={`text-2xl font-bold tabular-nums mt-0.5 ${accent ?? 'text-cream'}`}>{value}</div>
      {sub && <div className="text-[11px] text-muted mt-0.5">{sub}</div>}
    </div>
  )
}

/** One factor of the visibility formula, drawn as a bar. */
function Factor({ label, value, max, hint }: { label: string; value: number; max: number; hint: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const weak = pct < 40
  return (
    <div className="flex-1 min-w-28">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold">{label}</span>
        <span className={`text-xs tabular-nums font-bold ${weak ? 'text-bad' : 'text-good'}`}>
          {max === 1 ? `×${value.toFixed(2)}` : Math.round(value)}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-panel-2 mt-1.5 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${weak ? 'bg-bad' : 'bg-good'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-[10.5px] text-muted mt-1 leading-tight">{hint}</div>
    </div>
  )
}

export default function HUD({ state, derived }: Props) {
  const d = derived
  const bottleneck =
    d.foundation < 0.45
      ? 'Your foundation is the bottleneck. Everything else is being multiplied by a small number.'
      : d.trust < 0.45
        ? 'Nobody vouches for you yet. Craft and foundation are being throttled by trust.'
        : d.craft < 40
          ? 'The house is sound but empty. There is nothing here worth ranking yet.'
          : 'Balanced build. Keep every factor moving and Core Updates will reward you.'

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat
          label="Authority"
          value={`${Math.round(d.authority)}`}
          sub={d.borrowed > 1 ? `incl. ${Math.round(d.borrowed)} rented` : 'all of it owned'}
          accent="text-brand"
        />
        <Stat label="Monthly visitors" value={d.traffic.toLocaleString()} sub="rank → traffic is superlinear" />
        <Stat
          label="AI citation rate"
          value={`${Math.round(d.aiCitation)}%`}
          sub="how often engines quote you"
          accent="text-ai"
        />
        <Stat label="SERP Street" value={d.rank > 10 ? 'unranked' : `#${d.rank}`} sub="your position on the block" />
      </div>

      {/* The formula, made legible. This is the whole pedagogy on screen. */}
      <div className="rounded-xl border border-edge bg-panel p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="text-sm font-semibold">Why you rank what you rank</h3>
          <span className="text-[11px] text-muted font-mono">craft × foundation × trust</span>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-4 items-start">
          <Factor label="Craft" value={d.craft} max={100} hint="keywords · on-page · content" />
          <span className="text-muted text-lg pt-4 hidden sm:block">×</span>
          <Factor label="Foundation" value={d.foundation} max={1} hint="technical · security" />
          <span className="text-muted text-lg pt-4 hidden sm:block">×</span>
          <Factor label="Trust" value={d.trust} max={1} hint="off-page · social · omni" />
          <span className="text-muted text-lg pt-4 hidden sm:block">=</span>
          <div className="min-w-28">
            <div className="text-xs font-semibold">Owned visibility</div>
            <div className="text-2xl font-bold text-brand tabular-nums">{Math.round(d.organic)}</div>
            <div className="text-[10.5px] text-muted leading-tight mt-0.5">
              multiply, don't add
            </div>
          </div>
        </div>
        <p className="text-xs text-cream/75 mt-3.5 leading-relaxed border-t border-edge pt-3">
          {bottleneck}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-edge bg-panel px-4 py-3 text-sm">
        <span>
          <span className="text-muted">Quarter </span>
          <span className="font-bold">{state.quarter}</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="text-muted">Effort left</span>
          <span className="font-bold tabular-nums text-brand">{state.effort}</span>
          <span className="w-24 h-1.5 rounded-full bg-panel-2 overflow-hidden inline-block">
            <span
              className="block h-full bg-brand transition-all duration-500"
              style={{ width: `${(state.effort / QUARTER_EFFORT) * 100}%` }}
            />
          </span>
        </span>
        {state.risks.toxicLinks > 0 && (
          <span className="text-bad font-semibold">⚠ {state.risks.toxicLinks} toxic link(s) pending</span>
        )}
        {state.risks.borrowedEquity > 1 && (
          <span className="text-brand font-semibold">
            ↗ {Math.round(state.risks.borrowedEquity)} rented equity (decaying)
          </span>
        )}
      </div>
    </div>
  )
}
