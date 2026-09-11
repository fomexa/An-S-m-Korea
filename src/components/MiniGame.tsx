import { useState } from 'react'
import type { Pillar } from '../types'
import Sorter from './games/Sorter'
import Triage from './games/Triage'
import Verdict from './games/Verdict'
import type { MiniGameResult } from './games/shared'
import { btnGhost, btnPrimary } from './games/shared'

interface Props {
  pillar: Pillar
  currentScore: number
  onDone: (r: MiniGameResult) => void
  onCancel: () => void
}

export default function MiniGame({ pillar, currentScore, onDone, onCancel }: Props) {
  const [result, setResult] = useState<MiniGameResult | null>(null)

  const improved = result ? Math.max(currentScore, result.score) - currentScore : 0

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-ink/92 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10">
        <div className="rounded-2xl border border-edge bg-panel/95 p-5 sm:p-7 animate-[var(--animate-rise)]">
          <div className="flex items-start gap-4">
            <span className="text-3xl leading-none">{pillar.icon}</span>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold leading-tight">{pillar.room}</h2>
              <div className="text-sm text-muted">{pillar.name}</div>
            </div>
            <button
              onClick={onCancel}
              className="text-muted hover:text-cream text-2xl leading-none px-1"
              aria-label="Leave without building"
            >
              ×
            </button>
          </div>

          <div className="rounded-xl border border-brand/25 bg-brand/6 p-3.5 mt-4">
            <div className="text-[11px] uppercase tracking-wide text-brand font-semibold mb-1">
              The lesson
            </div>
            <p className="text-sm text-cream/90 leading-relaxed">{pillar.lesson}</p>
          </div>

          <div className="mt-5">
            {!result ? (
              pillar.game.kind === 'sorter' ? (
                <Sorter spec={pillar.game} onFinish={setResult} />
              ) : pillar.game.kind === 'triage' ? (
                <Triage spec={pillar.game} onFinish={setResult} />
              ) : (
                <Verdict spec={pillar.game} onFinish={setResult} />
              )
            ) : (
              <div className="text-center py-4 animate-[var(--animate-pop)]">
                <div className="text-[11px] uppercase tracking-widest text-muted">Room built</div>
                <div className="text-5xl font-bold text-brand tabular-nums mt-1">{result.score}</div>
                <div className="text-sm text-muted mt-1">out of 100</div>

                <p className="text-sm text-cream/80 mt-4 max-w-md mx-auto leading-relaxed">
                  {improved > 0
                    ? `${pillar.name} rose ${Math.round(improved)} points. `
                    : `Your previous run scored higher, so the room keeps its best state. `}
                  {result.score < 60
                    ? 'You can replay this room later to improve it — it costs effort, but the house keeps your best result.'
                    : 'Solid. Remember this feeds the formula multiplicatively.'}
                </p>

                {result.toxic > 0 && (
                  <p className="text-xs text-bad mt-3 font-medium">
                    ⚠ {result.toxic} toxic link(s) added to your risk ledger.
                  </p>
                )}
                {result.borrowed > 0 && (
                  <p className="text-xs text-brand mt-2 font-medium">
                    ↗ {result.borrowed} borrowed equity gained. It decays every quarter.
                  </p>
                )}

                <div className="flex flex-wrap gap-3 justify-center mt-6">
                  <button className={btnPrimary} onClick={() => onDone(result)}>
                    Back to the house
                  </button>
                  <button className={btnGhost} onClick={() => setResult(null)}>
                    Review the answers
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
