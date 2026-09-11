import type { GameState, Pillar } from '../types'
import { PILLARS } from '../game/pillars'
import { isUnlocked, lockReason } from '../game/engine'

interface Props {
  state: GameState
  onOpen: (p: Pillar) => void
}

export default function PillarMap({ state, onOpen }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {PILLARS.map((p) => {
        const score = state.scores[p.id]
        const unlocked = isUnlocked(p, state.scores)
        const reason = lockReason(p, state.scores)
        const affordable = state.effort >= p.cost
        const playable = unlocked && affordable

        return (
          <button
            key={p.id}
            type="button"
            data-pillar={p.id}
            onClick={() => playable && onOpen(p)}
            disabled={!playable}
            className={`text-left rounded-xl border p-4 transition-all ${
              playable
                ? 'border-edge bg-panel hover:border-brand/60 hover:bg-panel-2 cursor-pointer'
                : 'border-edge/60 bg-panel/50 cursor-not-allowed'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className={`text-2xl leading-none ${unlocked ? '' : 'grayscale opacity-40'}`}>
                {unlocked ? p.icon : '🚧'}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm leading-tight">{p.room}</div>
                <div className="text-[11px] text-muted mt-0.5">{p.name}</div>
              </div>
              <div className="text-right shrink-0">
                <div
                  className={`text-lg font-bold tabular-nums ${
                    score >= 70 ? 'text-good' : score > 0 ? 'text-brand' : 'text-muted'
                  }`}
                >
                  {Math.round(score)}
                </div>
                <div className="text-[10px] text-muted">/ 100</div>
              </div>
            </div>

            <div className="h-1.5 rounded-full bg-panel-2 mt-3 overflow-hidden">
              <div
                className={`h-full transition-all duration-700 ${score >= 70 ? 'bg-good' : 'bg-brand'}`}
                style={{ width: `${score}%` }}
              />
            </div>

            <p className="text-xs text-cream/70 mt-2.5 leading-snug">{p.tagline}</p>

            <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
              {!unlocked ? (
                <span className="text-muted leading-snug">Needs {reason}</span>
              ) : !affordable ? (
                <span className="text-bad">Not enough effort this quarter ({p.cost} needed)</span>
              ) : (
                <>
                  <span className="font-semibold text-brand">
                    {score > 0 ? 'Improve this room' : 'Build this room'}
                  </span>
                  <span className="text-muted">{p.cost} effort</span>
                </>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}
