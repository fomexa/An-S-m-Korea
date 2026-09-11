import type { Derived, PillarScores } from '../types'

interface Props {
  scores: PillarScores
  derived: Derived
  damaged: boolean
}

/** Fades an element in proportionally once its pillar passes `from`. */
const at = (score: number, from: number, to = 100) =>
  Math.max(0, Math.min(1, (score - from) / (to - from)))

const ROOM_FILL = '#223044'

export default function House({ scores, derived, damaged }: Props) {
  const plot = at(scores.keyword, 5, 45)
  const slab = at(scores.technical, 5, 45)
  const shell = at(scores.technical, 30, 65)
  const lock = at(scores.security, 10, 55)
  const signage = at(scores.onpage, 10, 50)
  const furnish = at(scores.content, 10, 55)
  const neighbours = at(scores.offpage, 5, 60)
  const beam = at(scores.geo, 10, 55)
  const party = at(scores.social, 10, 50)
  const branches = at(scores.omni, 5, 50)
  const tower = at(scores.parasite, 5, 40)

  const visitors = Math.min(7, Math.round(derived.traffic / 130))

  return (
    <svg
      viewBox="0 62 900 393"
      className="w-full h-auto block"
      role="img"
      aria-label={`Your site as a house. Authority ${Math.round(derived.authority)} of 100, ${derived.traffic} visitors per month.`}
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14202e" />
          <stop offset="60%" stopColor="#1d3148" />
          <stop offset="100%" stopColor="#2b4560" />
        </linearGradient>
        <linearGradient id="roofG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8954a" />
          <stop offset="100%" stopColor="#b4652a" />
        </linearGradient>
        <linearGradient id="beamG" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#5dd3e8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#5dd3e8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f0a04b" stopOpacity="0.30" />
          <stop offset="55%" stopColor="#f0a04b" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#f0a04b" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="900" height="470" fill="url(#sky)" />

      {/* Stars */}
      {[
        [70, 108], [160, 96], [250, 128], [640, 112], [760, 90], [830, 120], [120, 150], [800, 168],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.4" fill="#cfe3f5" opacity={0.25 + (i % 3) * 0.2} />
      ))}

      {/* ---- Omni-channel: branch offices on other streets ---- */}
      <g opacity={branches}>
        {[
          { x: 20, h: 52 },
          { x: 72, h: 74 },
          { x: 124, h: 40 },
        ].map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={400 - b.h} width="38" height={b.h} rx="3" fill="#1f3044" stroke="#33475e" />
            {Array.from({ length: Math.floor(b.h / 18) }).map((_, r) => (
              <rect key={r} x={b.x + 7} y={400 - b.h + 9 + r * 18} width="24" height="8" rx="1.5" fill="#5dd3e8" opacity="0.32" />
            ))}
          </g>
        ))}
        <text x="82" y="418" textAnchor="middle" fill="#6e87a0" fontSize="11">branches</text>
      </g>

      {/* ---- Parasite: the landmark tower you rent a room in ---- */}
      <g opacity={tower}>
        <rect x="800" y="150" width="70" height="250" rx="4" fill="#1b2a3c" stroke="#38506b" />
        {Array.from({ length: 9 }).map((_, r) =>
          Array.from({ length: 3 }).map((_, c) => (
            <rect
              key={`${r}-${c}`}
              x={810 + c * 18}
              y={162 + r * 26}
              width="12"
              height="15"
              rx="1"
              fill={r === 2 ? '#f0a04b' : '#2f4a66'}
              opacity={r === 2 ? 0.95 : 0.3}
            />
          )),
        )}
        <rect x="806" y="214" width="58" height="22" fill="none" stroke="#f0a04b" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="835" y="145" textAnchor="middle" fill="#f0a04b" fontSize="11">rented</text>
        <text x="835" y="418" textAnchor="middle" fill="#6e87a0" fontSize="11">not yours</text>
      </g>

      {/* ---- Off-page: the neighbourhood that vouches for you ---- */}
      <g opacity={neighbours}>
        {[
          { x: 640, w: 62, h: 72 },
          { x: 712, w: 54, h: 56 },
        ].map((n, i) => (
          <g key={i}>
            <rect x={n.x} y={400 - n.h} width={n.w} height={n.h} fill="#1f3044" stroke="#33475e" />
            <polygon points={`${n.x - 6},${400 - n.h} ${n.x + n.w / 2},${400 - n.h - 22} ${n.x + n.w + 6},${400 - n.h}`} fill="#2c405a" />
            <rect x={n.x + 12} y={400 - n.h + 18} width="16" height="16" fill="#f0a04b" opacity="0.45" />
          </g>
        ))}
        {/* Rope bridges = links pointing at your house */}
        <path d="M604 316 Q 622 296 640 330" fill="none" stroke="#56c98a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M604 340 Q 660 322 712 352" fill="none" stroke="#56c98a" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
        <text x="690" y="418" textAnchor="middle" fill="#6e87a0" fontSize="11">neighbours</text>
      </g>

      {/* ---- Keyword research: the surveyed plot ---- */}
      <g opacity={0.25 + plot * 0.75}>
        <rect x="270" y="400" width="360" height="4" fill="#3b5068" />
        {[280, 340, 400, 460, 520, 580, 618].map((x) => (
          <g key={x}>
            <line x1={x} y1="392" x2={x} y2="404" stroke={plot > 0.5 ? '#56c98a' : '#5f7c9b'} strokeWidth="2" />
            <polygon points={`${x},${388} ${x + 9},${391} ${x},${394}`} fill={plot > 0.5 ? '#56c98a' : '#4d6a8a'} />
          </g>
        ))}
        <text x="450" y="440" textAnchor="middle" fill="#6e87a0" fontSize="12">
          {plot > 0.5 ? 'plot surveyed · intent mapped' : 'unsurveyed land'}
        </text>
      </g>

      {/* ---- Technical: foundation slab and plumbing ---- */}
      <g opacity={slab}>
        <rect x="288" y="386" width="324" height="16" rx="2" fill="#33455c" stroke="#47617f" />
        <path d="M300 394 H 600" stroke="#5dd3e8" strokeWidth="2.5" strokeDasharray="7 5" opacity={0.35 + slab * 0.55} />
        <circle cx="312" cy="394" r="3.5" fill="#5dd3e8" opacity={slab} />
        <circle cx="588" cy="394" r="3.5" fill="#5dd3e8" opacity={slab} />
      </g>

      {/* ---- The plan you are building towards ---- */}
      <g opacity={(1 - shell) * 0.32} stroke="#8fb6dc" strokeWidth="1.5" strokeDasharray="6 6" fill="none">
        <rect x="300" y="210" width="300" height="176" />
        <polyline points="286,210 450,138 614,210" />
        <line x1="300" y1="298" x2="600" y2="298" />
        <line x1="450" y1="210" x2="450" y2="386" />
        <text x="450" y="180" textAnchor="middle" fill="#8fb6dc" stroke="none" fontSize="12" opacity="0.9">
          the plan
        </text>
      </g>

      {/* ---- The house shell ---- */}
      <g opacity={shell}>
        {/* ground floor */}
        <rect x="300" y="298" width="300" height="88" fill={ROOM_FILL} stroke="#3a5470" />
        <rect x="300" y="298" width="300" height="88" fill="none" stroke="#55759b" strokeWidth="2" />
        {/* upper floor */}
        <g opacity={at(scores.technical, 55, 80)}>
          <rect x="300" y="210" width="300" height="88" fill={ROOM_FILL} stroke="#55759b" strokeWidth="2" />
        </g>
        {/* roof */}
        <polygon points="286,210 450,138 614,210" fill="url(#roofG)" opacity={at(scores.technical, 60, 85)} />
        {/* interior dividing wall */}
        <line x1="450" y1="210" x2="450" y2="386" stroke="#55759b" strokeWidth="2" opacity="0.6" />
        <line x1="300" y1="298" x2="600" y2="298" stroke="#55759b" strokeWidth="2" opacity="0.6" />
      </g>

      {/* ---- On-page: doorways and room signage ---- */}
      <g opacity={signage}>
        {[
          { x: 310, y: 232, label: 'H1' },
          { x: 460, y: 232, label: 'title' },
          { x: 310, y: 320, label: 'meta' },
          { x: 460, y: 320, label: 'links' },
        ].map((s) => (
          <g key={s.label}>
            <rect x={s.x} y={s.y} width="46" height="15" rx="3" fill="#f0a04b" opacity="0.85" />
            <text x={s.x + 23} y={s.y + 11} textAnchor="middle" fill="#1a1208" fontSize="9.5" fontWeight="700">
              {s.label}
            </text>
          </g>
        ))}
        {/* doorways cut between rooms */}
        <rect x="444" y="252" width="12" height="46" fill="#0e131a" opacity="0.85" />
        <rect x="444" y="340" width="12" height="46" fill="#0e131a" opacity="0.85" />
      </g>

      {/* ---- Content: furniture people actually use ---- */}
      <g opacity={furnish}>
        <rect x="318" y="352" width="52" height="26" rx="4" fill="#c9762c" />
        <rect x="326" y="344" width="36" height="10" rx="3" fill="#e8954a" />
        <rect x="386" y="360" width="30" height="18" rx="2" fill="#3d5570" />
        <rect x="470" y="350" width="60" height="28" rx="3" fill="#c9762c" opacity="0.85" />
        <rect x="546" y="356" width="34" height="22" rx="2" fill="#3a5470" />
        <rect x="318" y="266" width="56" height="24" rx="3" fill="#c9762c" opacity="0.8" />
        <rect x="474" y="262" width="44" height="28" rx="3" fill="#3a5470" />
        <circle cx="540" cy="278" r="11" fill="#e8954a" opacity="0.7" />
      </g>

      {/* ---- Security: the lock and the alarm ---- */}
      <g opacity={lock}>
        <rect x="432" y="336" width="36" height="50" rx="3" fill="#2c405a" stroke="#6d8fb4" strokeWidth="1.5" />
        <circle cx="460" cy="362" r="2.5" fill="#f0a04b" />
        <g transform="translate(438,296)">
          <rect x="0" y="6" width="18" height="14" rx="2.5" fill="#56c98a" />
          <path d="M3.5 6 V 3.5 a5.5 5.5 0 0 1 11 0 V 6" fill="none" stroke="#56c98a" strokeWidth="2.2" />
        </g>
        <circle cx="596" cy="306" r="4" fill="#56c98a" className="animate-[var(--animate-pulse-soft)]" />
      </g>

      {/* ---- GEO: the antenna beaming to the AI concierge ---- */}
      <g opacity={beam}>
        <line x1="450" y1="138" x2="450" y2="104" stroke="#5dd3e8" strokeWidth="2.5" />
        <circle cx="450" cy="100" r="5" fill="#5dd3e8" className="animate-[var(--animate-pulse-soft)]" />
        <polygon points="450,104 356,82 544,82" fill="url(#beamG)" />
        {['ChatGPT', 'Perplexity', 'AI Overview'].map((n, i) => (
          <text key={n} x={366 + i * 88} y={74} fill="#5dd3e8" fontSize="10.5" opacity={0.45 + beam * 0.55}>
            {n}
          </text>
        ))}
      </g>

      {/* ---- Social: the housewarming ---- */}
      <g opacity={party}>
        {[
          { x: 296, y: 186, c: '#e8685f' },
          { x: 318, y: 170, c: '#5dd3e8' },
          { x: 600, y: 180, c: '#f0a04b' },
          { x: 622, y: 166, c: '#56c98a' },
        ].map((b, i) => (
          <g key={i} className="animate-[var(--animate-drift)]" style={{ animationDelay: `${i * 0.7}s` }}>
            <ellipse cx={b.x} cy={b.y} rx="9" ry="11" fill={b.c} opacity="0.85" />
            <line x1={b.x} y1={b.y + 11} x2={b.x} y2={b.y + 26} stroke={b.c} strokeWidth="1" opacity="0.55" />
          </g>
        ))}
      </g>

      {/* ---- Damage from the last Core Update ---- */}
      {damaged && (
        <g className="animate-[var(--animate-shake)]" opacity="0.9">
          <polyline points="352,386 362,354 348,330 360,300" fill="none" stroke="#e8685f" strokeWidth="2.5" />
          <polyline points="534,386 524,356 540,330" fill="none" stroke="#e8685f" strokeWidth="2" />
          <polyline points="470,298 484,270 468,240" fill="none" stroke="#e8685f" strokeWidth="2" opacity="0.8" />
        </g>
      )}

      {/* ---- Visitors arriving ---- */}
      <g>
        {Array.from({ length: visitors }).map((_, i) => (
          <g key={i} transform={`translate(${196 + i * 26}, 372)`} opacity={0.55 + (i % 3) * 0.15}>
            <circle cx="0" cy="0" r="4" fill="#e9f0f8" opacity="0.75" />
            <line x1="0" y1="4" x2="0" y2="15" stroke="#e9f0f8" strokeWidth="2" opacity="0.6" />
            <line x1="0" y1="15" x2="-4" y2="22" stroke="#e9f0f8" strokeWidth="2" opacity="0.6" />
            <line x1="0" y1="15" x2="4" y2="22" stroke="#e9f0f8" strokeWidth="2" opacity="0.6" />
          </g>
        ))}
      </g>

      {/* Warm light spilling from a house that is working */}
      <ellipse cx="450" cy="280" rx="290" ry="215" fill="url(#glow)" opacity={derived.authority / 110} pointerEvents="none" />
    </svg>
  )
}
