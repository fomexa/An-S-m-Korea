import { useMemo, useState } from 'react'
import type { TriageSpec } from '../../types'
import type { MiniGameResult } from './shared'
import { btnPrimary } from './shared'

interface Props {
  spec: TriageSpec
  onFinish: (r: MiniGameResult) => void
}

/**
 * The best possible plan within budget, found by brute force. With eight or
 * fewer options that is 256 combinations — exact, and instant. Scoring against
 * the true optimum is what makes a trap actually cost you.
 */
function bestAchievable(spec: TriageSpec): number {
  let best = 0
  for (let mask = 0; mask < 1 << spec.options.length; mask++) {
    let cost = 0
    let value = 0
    for (let i = 0; i < spec.options.length; i++) {
      if (mask & (1 << i)) {
        cost += spec.options[i].cost
        value += spec.options[i].value
      }
    }
    if (cost <= spec.budget && value > best) best = value
  }
  return best
}

export default function Triage({ spec, onFinish }: Props) {
  const [picked, setPicked] = useState<string[]>([])
  const [committed, setCommitted] = useState(false)

  const optimum = useMemo(() => bestAchievable(spec), [spec])
  const spent = spec.options.filter((o) => picked.includes(o.id)).reduce((s, o) => s + o.cost, 0)
  const left = spec.budget - spent
  const earned = spec.options.filter((o) => picked.includes(o.id)).reduce((s, o) => s + o.value, 0)
  const score = Math.max(0, Math.round((earned / optimum) * 100))

  const toggle = (id: string, cost: number) => {
    if (committed) return
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : left >= cost ? [...p, id] : p))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-edge bg-panel px-4 py-3">
        <div className="text-sm">
          <span className="text-muted">Budget · </span>
          <span className="font-bold text-brand">{left}</span>
          <span className="text-muted"> of {spec.budget} {spec.budgetLabel} left</span>
        </div>
        <div className="flex-1 h-2 rounded-full bg-panel-2 overflow-hidden">
          <div
            className="h-full bg-brand transition-all duration-300"
            style={{ width: `${(spent / spec.budget) * 100}%` }}
          />
        </div>
      </div>

      {!committed && (
        <p className="text-sm text-muted">
          You cannot do all of it. Pick the work that actually moves the needle — some of these
          look productive and are not.
        </p>
      )}

      <div className="space-y-2.5">
        {spec.options.map((o) => {
          const on = picked.includes(o.id)
          const affordable = left >= o.cost || on
          const good = o.value > 0
          return (
            <div key={o.id}>
              <button
                type="button"
                data-option={o.id}
                onClick={() => toggle(o.id, o.cost)}
                disabled={committed || (!affordable && !on)}
                className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                  committed
                    ? on
                      ? good
                        ? 'border-good/45 bg-good/8'
                        : 'border-bad/45 bg-bad/8'
                      : 'border-edge bg-panel opacity-55'
                    : on
                      ? 'border-brand bg-brand/10'
                      : affordable
                        ? 'border-edge bg-panel hover:border-brand/55'
                        : 'border-edge bg-panel opacity-40 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 shrink-0 size-5 rounded-md border grid place-items-center text-[11px] font-bold ${
                      on ? 'border-brand bg-brand text-ink' : 'border-edge text-muted'
                    }`}
                  >
                    {on ? '✓' : ''}
                  </span>
                  <span className="flex-1">
                    <span className="font-semibold text-sm block">{o.label}</span>
                    <span className="text-xs text-muted block mt-0.5 leading-snug">{o.detail}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted tabular-nums">
                    {o.cost} {spec.budgetLabel.split(' ')[0]}
                    {committed && on && (
                      <span className={`block font-bold mt-0.5 ${good ? 'text-good' : 'text-bad'}`}>
                        {o.value > 0 ? '+' : ''}
                        {o.value}
                      </span>
                    )}
                  </span>
                </div>
              </button>
              {committed && (
                <p className="text-sm text-cream/85 leading-relaxed px-3.5 pt-2 pb-1 animate-[var(--animate-rise)]">
                  {o.why}
                </p>
              )}
            </div>
          )
        })}
      </div>

      {!committed ? (
        <button className={btnPrimary} disabled={picked.length === 0} onClick={() => setCommitted(true)}>
          Commit this plan
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button className={btnPrimary} onClick={() => onFinish({ score, toxic: 0, borrowed: 0 })}>
            Build it · {score}/100
          </button>
          <span className="text-sm text-muted">
            You banked {earned} of a possible {optimum} points within budget.
          </span>
        </div>
      )}
    </div>
  )
}
