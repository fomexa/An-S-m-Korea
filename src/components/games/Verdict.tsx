import { useState } from 'react'
import type { VerdictChoice, VerdictSpec } from '../../types'
import type { MiniGameResult } from './shared'
import { btnPrimary } from './shared'

interface Props {
  spec: VerdictSpec
  onFinish: (r: MiniGameResult) => void
}

const toneClass = {
  good: 'text-good',
  bad: 'text-bad',
  neutral: 'text-muted',
} as const

export default function Verdict({ spec, onFinish }: Props) {
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<string | null>(null)
  const [earned, setEarned] = useState(0)
  const [toxic, setToxic] = useState(0)
  const [borrowed, setBorrowed] = useState(0)

  const item = spec.items[index]
  const choices: VerdictChoice[] = item.choices ?? spec.choices
  const best = choices.find((c) => c.id === item.bestChoiceId)
  const maxTotal = spec.items.reduce((s, it) => {
    const cs = it.choices ?? spec.choices
    return s + Math.max(1, cs.find((c) => c.id === it.bestChoiceId)?.value ?? 0)
  }, 0)

  const pick = (c: VerdictChoice) => {
    if (chosen) return
    setChosen(c.id)
    const right = c.id === item.bestChoiceId
    if (right) setEarned((e) => e + c.value)
    // A borrowed ranking is real whether or not it was the wise call.
    if (c.borrowed) setBorrowed((b) => b + c.borrowed!)
    // Toxicity only accrues when the call was wrong — a good link is not poison.
    if (!right && c.toxic) setToxic((t) => t + c.toxic!)
  }

  const next = () => {
    if (index + 1 < spec.items.length) {
      setIndex(index + 1)
      setChosen(null)
    } else {
      onFinish({
        score: Math.max(0, Math.round((earned / maxTotal) * 100)),
        toxic,
        borrowed,
      })
    }
  }

  const wasRight = chosen === item.bestChoiceId

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {spec.items.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < index ? 'bg-brand' : i === index ? 'bg-brand/50' : 'bg-edge'
            }`}
          />
        ))}
        <span className="text-xs text-muted tabular-nums ml-1">
          {index + 1}/{spec.items.length}
        </span>
      </div>

      <div className="rounded-xl border border-edge bg-panel p-4 animate-[var(--animate-rise)]">
        <h3 className="font-semibold text-base leading-snug">{item.title}</h3>
        <p className="text-sm text-cream/80 mt-2 leading-relaxed">{item.body}</p>
        {item.stats && (
          <div className="grid gap-2 sm:grid-cols-3 mt-3.5">
            {item.stats.map((s) => (
              <div key={s.label} className="rounded-lg bg-panel-2 border border-edge px-3 py-2">
                <div className="text-[11px] uppercase tracking-wide text-muted">{s.label}</div>
                <div className={`text-sm font-semibold mt-0.5 ${toneClass[s.tone ?? 'neutral']}`}>
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        {choices.map((c) => {
          const isChoice = chosen === c.id
          const isBest = c.id === item.bestChoiceId
          return (
            <button
              key={c.id}
              type="button"
              data-choice={c.id}
              onClick={() => pick(c)}
              disabled={!!chosen}
              className={`w-full text-left rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
                !chosen
                  ? 'border-edge bg-panel hover:border-brand/60 hover:bg-panel-2'
                  : isBest
                    ? 'border-good/55 bg-good/10'
                    : isChoice
                      ? 'border-bad/55 bg-bad/10'
                      : 'border-edge bg-panel opacity-45'
              }`}
            >
              <span className="flex items-start gap-2.5">
                {chosen && (
                  <span className={`font-bold ${isBest ? 'text-good' : isChoice ? 'text-bad' : 'text-muted'}`}>
                    {isBest ? '✓' : isChoice ? '✕' : '·'}
                  </span>
                )}
                <span className="flex-1">{c.label}</span>
              </span>
            </button>
          )
        })}
      </div>

      {chosen && (
        <div
          className={`rounded-xl border p-4 animate-[var(--animate-rise)] ${
            wasRight ? 'border-good/40 bg-good/8' : 'border-bad/40 bg-bad/8'
          }`}
        >
          <div className={`text-xs font-bold mb-1.5 ${wasRight ? 'text-good' : 'text-bad'}`}>
            {wasRight ? `GOOD CALL · +${best?.value ?? 0}` : 'THAT ONE COSTS YOU'}
          </div>
          <p className="text-sm text-cream/90 leading-relaxed">{item.why}</p>
          {!wasRight && choices.find((c) => c.id === chosen)?.toxic ? (
            <p className="text-xs text-bad mt-2.5 font-medium">
              ⚠ Added to your risk ledger. This comes due at the next Core Update.
            </p>
          ) : null}
          {choices.find((c) => c.id === chosen)?.borrowed ? (
            <p className="text-xs text-brand mt-2 font-medium">
              ↗ You gained borrowed equity. It decays every quarter — you do not own it.
            </p>
          ) : null}
          <button className={`${btnPrimary} mt-3.5`} onClick={next}>
            {index + 1 < spec.items.length ? 'Next' : 'Finish'}
          </button>
        </div>
      )}
    </div>
  )
}
