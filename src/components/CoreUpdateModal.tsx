import type { CoreUpdateRecord } from '../types'
import { btnPrimary } from './games/shared'

const TONE = {
  rewarded: { ring: 'border-good/50', text: 'text-good', title: 'You gained ground' },
  survived: { ring: 'border-brand/50', text: 'text-brand', title: 'You held your position' },
  punished: { ring: 'border-bad/50', text: 'text-bad', title: 'The bill came due' },
} as const

export default function CoreUpdateModal({
  record,
  onClose,
}: {
  record: CoreUpdateRecord
  onClose: () => void
}) {
  const tone = TONE[record.verdict]
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/85 p-4 backdrop-blur-sm">
      <div
        className={`w-full max-w-lg rounded-2xl border-2 ${tone.ring} bg-panel p-6 animate-[var(--animate-pop)]`}
      >
        <div className="text-[11px] uppercase tracking-widest text-muted">
          Quarter {record.quarter} · Algorithm update
        </div>
        <h2 className="text-2xl font-bold mt-1">{record.name}</h2>
        <div className={`text-lg font-bold mt-3 ${tone.text}`}>
          {tone.title} · {record.delta >= 0 ? '+' : ''}
          {record.delta} authority
        </div>
        <p className="text-sm text-cream/85 mt-3 leading-relaxed">{record.diagnosis}</p>
        <p className="text-xs text-muted mt-4 leading-relaxed border-t border-edge pt-3">
          Core Updates do not roll dice. They audit the house you actually built — which is why
          shortcuts feel free for exactly as long as it takes for one to arrive.
        </p>
        <button className={`${btnPrimary} mt-5 w-full`} onClick={onClose}>
          Continue building
        </button>
      </div>
    </div>
  )
}
