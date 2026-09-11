import { useState } from 'react'
import { btnPrimary } from './games/shared'

const STAGES = [
  ['🗺️', 'Survey the land', 'Keyword research'],
  ['🧱', 'Pour the foundation', 'Technical SEO'],
  ['🔒', 'Fit the locks', 'Security'],
  ['🚪', 'Sign every door', 'On-page'],
  ['🛋️', 'Furnish the rooms', 'Content'],
  ['🏘️', 'Meet the neighbours', 'Off-page'],
  ['📡', 'Raise the antenna', 'GEO'],
  ['🎉', 'Throw the housewarming', 'Social'],
  ['🏢', 'Open branch offices', 'Omni-channel'],
  ['🏨', 'Consider renting a tower', 'Parasite SEO'],
]

export default function Onboarding({ onStart }: { onStart: (username: string) => void }) {
  const [name, setName] = useState('')
  const ok = name.trim().length >= 2

  return (
    <div className="min-h-dvh grid place-items-center px-4 py-10">
      <div className="w-full max-w-2xl animate-[var(--animate-rise)]">
        <div className="text-center">
          <div className="text-5xl mb-3">🏠</div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">SEO Estate</h1>
          <p className="text-muted mt-2.5 text-base leading-relaxed max-w-lg mx-auto">
            Building a website is building a house. Survey the land before you buy it, pour a
            foundation nobody will ever see, and only then start choosing furniture.
          </p>
          <p className="text-sm text-cream/70 mt-3 max-w-lg mx-auto leading-relaxed">
            Ten SEO pillars, ten construction stages. Your decisions compound — and every few
            quarters an algorithm update audits what you actually built.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-7">
          {STAGES.map(([icon, title, pillar], i) => (
            <div
              key={title}
              className="rounded-xl border border-edge bg-panel px-3 py-3 text-center animate-[var(--animate-rise)]"
              style={{ animationDelay: `${i * 45}ms` }}
            >
              <div className="text-xl">{icon}</div>
              <div className="text-[11px] font-semibold mt-1.5 leading-tight">{title}</div>
              <div className="text-[10px] text-muted mt-0.5">{pillar}</div>
            </div>
          ))}
        </div>

        <form
          className="mt-8 rounded-2xl border border-edge bg-panel p-5"
          onSubmit={(e) => {
            e.preventDefault()
            if (ok) onStart(name)
          }}
        >
          <label htmlFor="username" className="block text-sm font-semibold">
            Claim your plot
          </label>
          <p className="text-xs text-muted mt-1">
            Your username becomes your character and your domain. Progress saves in this browser.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-3">
            <input
              id="username"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              placeholder="e.g. minhpn"
              autoComplete="off"
              className="flex-1 rounded-lg border border-edge bg-panel-2 px-4 py-2.5 text-cream outline-none focus:border-brand"
            />
            <button type="submit" className={btnPrimary} disabled={!ok}>
              Start building
            </button>
          </div>
          {ok && (
            <p className="text-xs text-muted mt-2.5">
              You will be building{' '}
              <span className="text-brand font-semibold">
                {name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')}.com
              </span>
            </p>
          )}
        </form>
      </div>
    </div>
  )
}
