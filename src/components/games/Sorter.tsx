import { useState } from 'react'
import type { SorterSpec } from '../../types'
import type { MiniGameResult } from './shared'
import { btnGhost, btnPrimary } from './shared'

interface Props {
  spec: SorterSpec
  onFinish: (r: MiniGameResult) => void
}

export default function Sorter({ spec, onFinish }: Props) {
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [held, setHeld] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)

  const tray = spec.cards.filter((c) => !placed[c.id])
  const allPlaced = tray.length === 0

  const place = (bucketId: string) => {
    if (!held || checked) return
    setPlaced((p) => ({ ...p, [held]: bucketId }))
    setHeld(null)
  }

  const takeBack = (cardId: string) => {
    if (checked) return
    setPlaced((p) => {
      const next = { ...p }
      delete next[cardId]
      return next
    })
  }

  const correctCount = spec.cards.filter((c) => placed[c.id] === c.correctBucket).length

  const finish = () =>
    onFinish({ score: Math.round((correctCount / spec.cards.length) * 100), toxic: 0, borrowed: 0 })

  return (
    <div className="space-y-5">
      {!checked && (
        <p className="text-sm text-muted">
          {held
            ? 'Now pick the bucket it belongs in.'
            : 'Tap a card to pick it up, then tap the bucket it belongs in.'}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {spec.buckets.map((b) => {
          const inBucket = spec.cards.filter((c) => placed[c.id] === b.id)
          return (
            <div
              key={b.id}
              data-bucket={b.id}
              onClick={() => place(b.id)}
              className={`text-left rounded-xl border p-3 min-h-32 transition-colors ${
                held && !checked
                  ? 'border-brand/70 bg-brand/5 cursor-pointer hover:bg-brand/12'
                  : 'border-edge bg-panel cursor-default'
              }`}
            >
              <div className="font-semibold text-sm">{b.label}</div>
              <div className="text-xs text-muted mt-0.5 leading-snug">{b.blurb}</div>
              <div className="mt-2.5 space-y-1.5">
                {inBucket.map((c) => {
                  const right = c.correctBucket === b.id
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        takeBack(c.id)
                      }}
                      className={`block w-full text-left text-xs rounded-md px-2 py-1.5 animate-[var(--animate-pop)] ${
                        checked
                          ? right
                            ? 'bg-good/18 text-good border border-good/40'
                            : 'bg-bad/18 text-bad border border-bad/40'
                          : 'bg-panel-2 border border-edge'
                      }`}
                    >
                      {checked && (right ? '✓ ' : '✕ ')}
                      {c.label}
                    </button>
                  )
                })}
              </div>
              {held && !checked && (
                <button
                  type="button"
                  data-drop={b.id}
                  onClick={(e) => {
                    e.stopPropagation()
                    place(b.id)
                  }}
                  className="mt-2 w-full rounded-md border border-dashed border-brand/60 py-1.5 text-[11px] font-semibold text-brand hover:bg-brand/12"
                >
                  Drop here
                </button>
              )}
            </div>
          )
        })}
      </div>

      {!checked && (
        <div className="rounded-xl border border-edge bg-panel p-3">
          <div className="text-xs uppercase tracking-wide text-muted mb-2">
            Cards left · {tray.length}
          </div>
          <div className="flex flex-wrap gap-2">
            {tray.map((c) => (
              <button
                key={c.id}
                type="button"
                data-card={c.id}
                onClick={() => setHeld(held === c.id ? null : c.id)}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition-all ${
                  held === c.id
                    ? 'border-brand bg-brand/15 scale-[1.03]'
                    : 'border-edge bg-panel-2 hover:border-brand/50'
                }`}
              >
                <div>{c.label}</div>
                {c.hint && <div className="text-[11px] text-muted mt-0.5">{c.hint}</div>}
              </button>
            ))}
          </div>
        </div>
      )}

      {checked && (
        <div className="space-y-2.5">
          {spec.cards.map((c) => {
            const right = placed[c.id] === c.correctBucket
            return (
              <div
                key={c.id}
                className={`rounded-xl border p-3 animate-[var(--animate-rise)] ${
                  right ? 'border-good/35 bg-good/8' : 'border-bad/35 bg-bad/8'
                }`}
              >
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className={`text-xs font-bold ${right ? 'text-good' : 'text-bad'}`}>
                    {right ? 'CORRECT' : 'MISSED'}
                  </span>
                  <span className="font-semibold text-sm">{c.label}</span>
                  {!right && (
                    <span className="text-xs text-muted">
                      → {spec.buckets.find((b) => b.id === c.correctBucket)?.label}
                    </span>
                  )}
                </div>
                <p className="text-sm text-cream/85 mt-1.5 leading-relaxed">{c.why}</p>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex items-center gap-3">
        {!checked ? (
          <button className={btnPrimary} disabled={!allPlaced} onClick={() => setChecked(true)}>
            {allPlaced ? 'Check my work' : `Place all ${spec.cards.length} cards`}
          </button>
        ) : (
          <>
            <button className={btnPrimary} onClick={finish}>
              Build it · {correctCount}/{spec.cards.length}
            </button>
            <span className="text-sm text-muted">
              Scored {Math.round((correctCount / spec.cards.length) * 100)}/100
            </span>
          </>
        )}
        {!checked && held && (
          <button className={btnGhost} onClick={() => setHeld(null)}>
            Put it back
          </button>
        )}
      </div>
    </div>
  )
}
