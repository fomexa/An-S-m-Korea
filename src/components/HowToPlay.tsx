const STEPS = [
  {
    n: '1',
    title: 'Pick a room and build it',
    body: 'Every card below is one part of a real website. Click one to play its challenge — sorting cards, spending a budget, or judging offers one at a time. There are no trick questions; every answer is explained after you choose.',
  },
  {
    n: '2',
    title: 'You cannot do everything at once',
    body: 'Each build costs Effort, and a quarter only has 85 of it — about three rooms. That constraint is deliberate: choosing what NOT to do this quarter is most of the job. When you run low, press End quarter for a fresh budget.',
  },
  {
    n: '3',
    title: 'Watch the three numbers multiply',
    body: 'Craft × Foundation × Trust. They multiply, so if any one of them is near zero, your whole site is near invisible no matter how good the other two are. The panel above always names your current weakest link.',
  },
  {
    n: '4',
    title: 'Every second quarter, your work gets audited',
    body: 'A Core Update checks what you actually built. Solid work compounds. Shortcuts — spam links, thin pages, rankings rented from someone else — get taken back, sometimes months after they felt free.',
  },
]

export default function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <section className="rounded-2xl border border-brand/30 bg-brand/6 p-5 animate-[var(--animate-rise)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">How to play</h2>
          <p className="text-sm text-muted mt-1">
            You are building a website the way you would build a house. Roughly 30 minutes end to end.
          </p>
        </div>
        <button
          onClick={onClose}
          className="shrink-0 rounded-lg border border-edge px-3 py-1.5 text-xs font-semibold hover:bg-panel-2"
        >
          Got it
        </button>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2 mt-4">
        {STEPS.map((s) => (
          <li key={s.n} className="flex gap-3">
            <span className="shrink-0 size-6 rounded-full bg-brand text-ink grid place-items-center text-xs font-bold">
              {s.n}
            </span>
            <div>
              <div className="font-semibold text-sm">{s.title}</div>
              <p className="text-xs text-cream/75 mt-1 leading-relaxed">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="text-xs text-muted mt-4 leading-relaxed border-t border-brand/20 pt-3">
        Rooms unlock in order — a greyed-out card tells you exactly what to build first. Replaying a
        room keeps your best result, so experimenting never costs you progress. Everything saves in
        this browser automatically.
      </p>
    </section>
  )
}
