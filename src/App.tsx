import { useEffect, useMemo, useReducer, useState } from 'react'
import type { GameState, Pillar } from './types'
import { PILLARS } from './game/pillars'
import { QUARTER_EFFORT, newGame, reducer } from './game/engine'
import { derive } from './game/scoring'
import * as storage from './game/storage'
import Onboarding from './components/Onboarding'
import House from './components/House'
import HUD from './components/HUD'
import PillarMap from './components/PillarMap'
import MiniGame from './components/MiniGame'
import CoreUpdateModal from './components/CoreUpdateModal'
import HowToPlay from './components/HowToPlay'
import SerpStreet from './components/SerpStreet'
import { btnGhost, btnPrimary } from './components/games/shared'

export default function App() {
  const [booted, setBooted] = useState(false)
  const [saved, setSaved] = useState<GameState | null>(null)

  useEffect(() => {
    setSaved(storage.load())
    setBooted(true)
  }, [])

  if (!booted) return null
  if (!saved) return <Onboarding onStart={(u) => setSaved(newGame(u))} />
  return <Game initial={saved} onReset={() => setSaved(null)} />
}

function Game({ initial, onReset }: { initial: GameState; onReset: () => void }) {
  const [state, dispatch] = useReducer(reducer, initial)
  const [open, setOpen] = useState<Pillar | null>(null)
  // Shows itself to a new player and gets out of the way once they have built
  // something. The header button brings it back.
  const [showHelp, setShowHelp] = useState(initial.completed.length === 0)
  const [confirmingReset, setConfirmingReset] = useState(false)

  useEffect(() => storage.save(state), [state])

  const derived = useMemo(() => derive(state), [state])
  const cheapest = Math.min(...PILLARS.map((p) => p.cost))
  const outOfEffort = state.effort < cheapest
  const damaged = state.history.at(-1)?.verdict === 'punished' && !state.pendingUpdate

  const hardReset = () => {
    if (!confirmingReset) {
      setConfirmingReset(true)
      return
    }
    storage.clear()
    onReset()
  }

  return (
    <div className="min-h-dvh">
      <header className="border-b border-edge bg-panel/60 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3 flex-wrap">
          <span className="text-xl">🏠</span>
          <div className="flex-1 min-w-0">
            <div className="font-bold leading-tight">SEO Estate</div>
            <div className="text-[11px] text-muted truncate">
              {state.username} · {state.siteName}
            </div>
          </div>
          <button
            onClick={() => setShowHelp((v) => !v)}
            className="text-[11px] text-muted hover:text-cream px-2 py-1"
          >
            How to play
          </button>
          <button
            onClick={hardReset}
            onBlur={() => setConfirmingReset(false)}
            className={`text-[11px] px-2 py-1 ${
              confirmingReset ? 'text-bad font-semibold' : 'text-muted hover:text-bad'
            }`}
          >
            {confirmingReset ? 'Click again to erase everything' : 'Bulldoze & restart'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5 space-y-5">
        {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}

        <div className="rounded-2xl border border-edge bg-panel overflow-hidden">
          <House scores={state.scores} derived={derived} damaged={damaged} />
        </div>

        <HUD state={state} derived={derived} />

        {outOfEffort && (
          <div className="rounded-xl border border-brand/45 bg-brand/8 p-4 flex flex-wrap items-center gap-4 animate-[var(--animate-rise)]">
            <div className="flex-1 min-w-52">
              <div className="font-semibold text-sm">Quarter {state.quarter} is spent</div>
              <p className="text-xs text-cream/75 mt-1 leading-relaxed">
                You cannot do everything in one quarter — that constraint is the point. Close the
                books and see what the next {QUARTER_EFFORT} effort buys you.
              </p>
            </div>
            <button className={btnPrimary} onClick={() => dispatch({ type: 'endQuarter' })}>
              End quarter →
            </button>
          </div>
        )}

        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-bold">The build</h2>
          {!outOfEffort && (
            <button className={btnGhost} onClick={() => dispatch({ type: 'endQuarter' })}>
              End quarter early
            </button>
          )}
        </div>

        <PillarMap state={state} onOpen={setOpen} />

        <SerpStreet derived={derived} siteName={state.siteName} />

        {state.history.length > 0 && (
          <div className="rounded-xl border border-edge bg-panel p-4">
            <h3 className="text-sm font-semibold mb-2.5">Algorithm history</h3>
            <div className="space-y-2">
              {[...state.history].reverse().map((h, i) => (
                <div key={i} className="flex items-start gap-3 text-xs">
                  <span className="text-muted tabular-nums shrink-0 w-6">Q{h.quarter}</span>
                  <span
                    className={`font-bold shrink-0 w-20 ${
                      h.verdict === 'punished'
                        ? 'text-bad'
                        : h.verdict === 'rewarded'
                          ? 'text-good'
                          : 'text-muted'
                    }`}
                  >
                    {h.delta >= 0 ? '+' : ''}
                    {h.delta}
                  </span>
                  <span className="text-cream/75 leading-snug">
                    <span className="font-semibold">{h.name}.</span> {h.diagnosis}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <footer className="text-center text-[11px] text-muted py-6 leading-relaxed">
          Every mechanic here maps to something real. If a lesson in this game contradicts what you
          see in the wild, trust the wild — and then go fix the game.
        </footer>
      </main>

      {open && (
        <MiniGame
          pillar={open}
          currentScore={state.scores[open.id]}
          onCancel={() => setOpen(null)}
          onDone={(r) => {
            dispatch({
              type: 'complete',
              pillar: open.id,
              score: r.score,
              toxic: r.toxic,
              borrowed: r.borrowed,
            })
            setOpen(null)
          }}
        />
      )}

      {state.pendingUpdate && (
        <CoreUpdateModal
          record={state.pendingUpdate}
          onClose={() => dispatch({ type: 'dismissUpdate' })}
        />
      )}
    </div>
  )
}
