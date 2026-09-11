import type { Derived } from '../types'

const NEIGHBOURS = [
  'moz-clone.com',
  'bigagency.io',
  'seotips.net',
  'thetoolhub.co',
  'rankmaster.io',
  'contentco.com',
  'auditly.app',
  'linkbarn.net',
  'growthlab.io',
  'searchdesk.com',
]

/**
 * Your rank, drawn as a street. Position one is the corner lot everyone walks
 * past; position nine might as well be in another town.
 */
export default function SerpStreet({ derived, siteName }: { derived: Derived; siteName: string }) {
  const rank = derived.rank
  const slots = Array.from({ length: 10 }, (_, i) => i + 1)

  return (
    <div className="rounded-xl border border-edge bg-panel p-4">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h3 className="text-sm font-semibold">SERP Street</h3>
        <span className="text-[11px] text-muted">
          {rank > 10 ? 'You are not on this street yet' : `Your house is lot #${rank}`}
        </span>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {slots.map((pos) => {
          const mine = pos === rank
          const h = 30 + (11 - pos) * 3.4
          return (
            <div key={pos} className="flex flex-col items-center gap-1 shrink-0 w-[9%] min-w-14">
              <div
                className={`w-full rounded-t-md border-b-0 transition-all duration-700 ${
                  mine ? 'bg-brand border border-brand' : 'bg-panel-2 border border-edge'
                }`}
                style={{ height: `${h}px` }}
                title={mine ? siteName : NEIGHBOURS[pos - 1]}
              />
              <span
                className={`text-[10px] tabular-nums ${mine ? 'text-brand font-bold' : 'text-muted'}`}
              >
                #{pos}
              </span>
            </div>
          )
        })}
      </div>
      <p className="text-[11px] text-muted mt-2.5 leading-relaxed">
        Traffic is not evenly spread down this street. Moving from lot #6 to lot #3 roughly triples
        the people walking through your door — which is why the visitor count climbs far faster
        than the authority number does.
      </p>
    </div>
  )
}
