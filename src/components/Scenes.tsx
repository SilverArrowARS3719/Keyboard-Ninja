import type { ReactNode } from 'react'

/* Landscape scene engine. Each scene is a stack of depth layers: far layers fade into the horizon haze,
   near layers go to silhouette, so every place gets atmospheric perspective plus glowing light sources. */
export const VW = 1600
export const VH = 900

const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
export const mix = (a: string, b: string, t: number) => {
  const A = rgb(a), B = rgb(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

type Kind = 'mtn' | 'hill' | 'forest' | 'flat' | 'water' | 'dune' | 'bamboo' | 'waves' | 'clouds' | 'terrace' | 'none'
type It = [name: string, x: number, scale?: number, dy?: number]
type Layer = { k: Kind; y: number; a?: number; s?: number; t?: number; it?: It[]; snow?: boolean }
type Def = {
  sky: [string, string, string]; fg: string; glow?: string; orb?: [x: number, y: number, r: number, c: string]
  stars?: number; L: Layer[]; fog?: number[]; under?: (n: number) => ReactNode; over?: (n: number) => ReactNode; rays?: boolean
}
type Ctx = { c: string; g: string; n: number; t: number }

/* ---------- terrain ---------- */
function terrain(l: Layer) {
  const r = rng(l.s ?? 7), a = l.a ?? 60
  const f = [0.0018 + r() * 0.002, 0.006 + r() * 0.006, 0.016 + r() * 0.012], p = [r() * 6, r() * 6, r() * 6]
  return (x: number) => {
    if (l.k === 'flat' || l.k === 'water' || l.k === 'none' || l.k === 'bamboo') return l.y
    if (l.k === 'mtn') {
      const v = (1 - Math.abs(Math.sin(x * f[0] + p[0]))) ** 1.7 * 0.68 + (1 - Math.abs(Math.sin(x * f[1] + p[1]))) ** 2.2 * 0.27 + Math.sin(x * f[2] + p[2]) * 0.04
      return l.y - a * v
    }
    if (l.k === 'waves') return l.y - a * (Math.abs(Math.sin(x * 0.0065 + p[0])) ** 0.55 * 0.75 + Math.sin(x * 0.021 + p[1]) * 0.12)
    return l.y - a * (Math.sin(x * f[0] + p[0]) * 0.55 + Math.sin(x * f[1] + p[1]) * 0.3 + 0.5)
  }
}
const pathOf = (fn: (x: number) => number) => {
  let d = `M-20 ${VH} L-20 ${fn(-20).toFixed(1)}`
  for (let x = 0; x <= VW + 20; x += 10) d += ` L${x} ${fn(x).toFixed(1)}`
  return d + ` L${VW + 20} ${VH}Z`
}

/* ---------- items (baseline at y=0, ~100-250 units tall at scale 1) ---------- */
const G = ({ x = 0, y = 0, r = 24, c, o = 0.7, n }: { x?: number; y?: number; r?: number; c: string; o?: number; n: number }) =>
  <circle cx={x} cy={y} r={r} fill={c} opacity={o} filter={`url(#bl${n})`} />
const roof = (w: number, y: number, h = 16, lift = 14) => `M${-w / 2 - 20} ${y} Q${-w / 2 + 6} ${y - 2} ${-w / 2 + 12} ${y - h - lift} L${w / 2 - 12} ${y - h - lift} Q${w / 2 - 6} ${y - 2} ${w / 2 + 20} ${y} L${w / 2 + 4} ${y + 6} L${-w / 2 - 4} ${y + 6}Z`
const RED = '#9a2418', GOLD = '#d9a441'

const ITEMS: Record<string, (k: Ctx) => ReactNode> = {
  pagoda: ({ c, g, n }) => <g>{[0, 1, 2, 3, 4].map(i => { const w = 112 - i * 17, y = -i * 46; return <g key={i}><rect x={-w / 2 + 14} y={y - 32} width={w - 28} height={32} fill={c} /><rect x={-5} y={y - 26} width={10} height={16} fill={g} opacity=".9" /><path d={roof(w, y - 30)} fill={c} /></g> })}<rect x="-2" y="-268" width="4" height="40" fill={c} />{[0, 1, 2, 3].map(i => <G key={i} n={n} x={0} y={-18 - i * 46} r={12} c={g} o={0.45} />)}</g>,
  gate: ({ c, g, n, t }) => { const red = mix(RED, c, 1 - t * 0.6); return <g>
    <rect x="-118" y="-170" width="236" height="170" fill={g} opacity=".08" />
    <rect x="-132" y="-206" width="24" height="206" fill={red} /><rect x="108" y="-206" width="24" height="206" fill={red} />
    <rect x="-150" y="-160" width="300" height="16" fill={red} /><rect x="-8" y="-206" width="16" height="46" fill={red} />
    <path d={roof(320, -206, 18, 20)} fill={c} /><path d={roof(200, -248, 14, 16)} fill={c} /><rect x="-60" y="-246" width="120" height="40" fill={red} />
    {[-78, 78].map(x => <g key={x}><G n={n} x={x} y={-96} r={30} c={g} o={0.8} /><rect x={x - 12} y={-118} width="24" height="38" rx="10" fill="#c8321e" /><rect x={x - 8} y={-110} width="16" height="22" rx="6" fill={g} /></g>)}
    {[0, 1, 2, 3, 4].map(i => <rect key={i} x={-150 - i * 24} y={i * 14} width={300 + i * 48} height="10" fill={mix(c, '#888888', 0.2)} />)}</g> },
  torii: ({ c, t }) => { const red = mix('#d23a1e', c, 1 - t * 0.75); return <g fill={red}><rect x="-62" y="-150" width="14" height="150" /><rect x="48" y="-150" width="14" height="150" /><path d="M-96 -160 Q0 -138 96 -160 L102 -180 Q0 -158 -102 -180Z" fill={mix('#1a0d0d', c, 0.4)} /><rect x="-72" y="-128" width="144" height="11" /><rect x="-6" y="-150" width="12" height="22" /></g> },
  temple: ({ c, g, n }) => <g><rect x="-200" y="-16" width="400" height="16" fill={c} /><rect x="-150" y="-110" width="300" height="94" fill={c} />{[-110, -55, 0, 55, 110].map(x => <rect key={x} x={x - 4} y="-104" width="8" height="88" fill={mix(c, '#000000', 0.25)} />)}<rect x="-30" y="-90" width="60" height="74" fill={g} opacity=".55" /><G n={n} x={0} y={-50} r={50} c={g} o={0.35} /><path d={roof(360, -110, 26, 26)} fill={c} /><path d={roof(170, -170, 18, 18)} fill={c} /><rect x="-60" y="-168" width="120" height="30" fill={c} /></g>,
  hall: ({ c, g, n }) => <g><rect x="-280" y="-22" width="560" height="22" fill={c} /><rect x="-230" y="-150" width="460" height="128" fill={c} />{[-200, -140, -80, -20, 40, 100, 160].map(x => <rect key={x} x={x} y="-150" width="10" height="128" fill={GOLD} opacity=".55" />)}<rect x="-50" y="-120" width="100" height="98" fill={g} opacity=".5" /><G n={n} x={0} y={-70} r={70} c={g} o={0.35} /><path d={roof(520, -150, 30, 34)} fill={c} /><path d={roof(520, -150, 30, 34)} fill="none" stroke={GOLD} strokeWidth="3" opacity=".7" /><path d={roof(260, -230, 22, 24)} fill={c} /><rect x="-100" y="-228" width="200" height="40" fill={c} /><circle cy="-206" r="12" fill={GOLD} opacity=".8" /></g>,
  palace: ({ c, g, n }) => <g>{[-230, 230].map(x => <g key={x} transform={`translate(${x} 0) scale(.6)`}><rect x="-120" y="-120" width="240" height="120" fill={c} /><path d={roof(260, -120, 24, 26)} fill={c} /><path d={roof(260, -120, 24, 26)} fill="none" stroke={GOLD} strokeWidth="4" opacity=".7" /><rect x="-20" y="-90" width="40" height="60" fill={g} opacity=".6" /></g>)}{ITEMS.hall({ c, g, n, t: 1 })}</g>,
  castle: ({ c, g, n }) => <g><path d="M-150 0 L-120 -70 L120 -70 L150 0Z" fill={mix(c, '#666666', 0.15)} />{[0, 1, 2, 3].map(i => { const w = 200 - i * 40, y = -70 - i * 50; return <g key={i}><rect x={-w / 2 + 10} y={y - 40} width={w - 20} height={40} fill={c} />{[-1, 0, 1].map(j => <rect key={j} x={j * w * 0.25 - 5} y={y - 30} width="10" height="14" fill={g} opacity=".85" />)}<path d={roof(w, y - 40, 12, 16)} fill={c} /></g> })}<G n={n} x={0} y={-150} r={60} c={g} o={0.3} /></g>,
  keep: ({ c, g, n }) => <g><path d="M-200 0 L-170 -120 L170 -120 L200 0Z" fill={c} />{[-140, -60, 30, 110].map((x, i) => { const h = 200 + (i % 2) * 90; return <g key={x}><rect x={x} y={-h} width="44" height={h - 110} fill={c} /><path d={`M${x - 8} ${-h} L${x + 22} ${-h - 90} L${x + 52} ${-h}Z`} fill={c} /><rect x={x + 16} y={-h + 30} width="12" height="22" fill={g} /><G n={n} x={x + 22} y={-h + 40} r={18} c={g} o={0.6} /></g> })}<path d="M-40 -120 L0 -260 L40 -120Z" fill={c} /></g>,
  house: ({ c, g, n }) => <g><rect x="-44" y="-56" width="88" height="56" fill={c} /><path d={roof(96, -56, 14, 14)} fill={c} /><rect x="-26" y="-42" width="18" height="20" fill={g} opacity=".9" /><rect x="8" y="-42" width="18" height="20" fill={g} opacity=".9" /><G n={n} x={0} y={-32} r={22} c={g} o={0.35} /></g>,
  teahouse: ({ c, g, n }) => <g><rect x="-140" y="-14" width="280" height="14" fill={c} /><rect x="-120" y="-84" width="240" height="70" fill={c} /><rect x="-100" y="-74" width="200" height="56" fill={g} opacity=".75" />{[-60, -20, 20, 60].map(x => <rect key={x} x={x} y="-74" width="3" height="56" fill={c} />)}<rect x="-100" y="-48" width="200" height="3" fill={c} /><G n={n} x={0} y={-46} r={80} c={g} o={0.3} /><path d={roof(280, -84, 22, 22)} fill={c} />{[-150, 150].map(x => <g key={x}><G n={n} x={x} y={-70} r={18} c={g} o={0.8} /><rect x={x - 9} y={-84} width="18" height="26" rx="8" fill="#c8321e" /></g>)}</g>,
  lantern: ({ c, g, n }) => <g><rect x="-3" y="-90" width="6" height="90" fill={c} /><rect x="-3" y="-92" width="26" height="5" fill={c} /><G n={n} x={20} y={-66} r={26} c={g} o={0.8} /><rect x="10" y="-82" width="20" height="30" rx="9" fill="#d8402a" /><rect x="14" y="-76" width="12" height="18" rx="5" fill={g} /></g>,
  toro: ({ c, g, n }) => <g fill={c}><rect x="-22" y="-14" width="44" height="14" /><rect x="-8" y="-60" width="16" height="46" /><rect x="-20" y="-70" width="40" height="10" /><rect x="-16" y="-96" width="32" height="26" /><rect x="-9" y="-90" width="18" height="16" fill={g} /><G n={n} x={0} y={-82} r={22} c={g} o={0.7} /><path d="M-30 -96 L0 -118 L30 -96Z" /></g>,
  pine: ({ c }) => <g fill={c}><rect x="-4" y="-30" width="8" height="30" />{[0, 1, 2, 3].map(i => <path key={i} d={`M${-46 + i * 9} ${-22 - i * 34} L${-10} ${-40 - i * 34} L0 ${-70 - i * 34} L10 ${-40 - i * 34} L${46 - i * 9} ${-22 - i * 34}Z`} />)}</g>,
  snowpine: ({ c, t }) => <g>{ITEMS.pine({ c, g: '', n: 0, t })}{[0, 1, 2, 3].map(i => <path key={i} d={`M${-26 + i * 5} ${-44 - i * 34} L0 ${-70 - i * 34} L${26 - i * 5} ${-44 - i * 34} Q0 ${-50 - i * 34} ${-26 + i * 5} ${-44 - i * 34}Z`} fill={mix('#ffffff', c, 0.25 + (1 - t) * 0.3)} />)}</g>,
  tree: ({ c }) => <g fill={c}><path d="M-8 0 L-5 -70 Q-30 -100 -50 -104 M5 -66 Q20 -96 46 -108" stroke={c} strokeWidth="12" strokeLinecap="round" /><circle cx="0" cy="-130" r="56" /><circle cx="-56" cy="-104" r="42" /><circle cx="56" cy="-108" r="46" /><circle cx="-20" cy="-170" r="36" /><circle cx="28" cy="-164" r="38" /></g>,
  cherry: ({ c, t }) => { const p = mix('#f4a3c4', c, (1 - t) * 0.55); return <g><path d="M-8 0 L-5 -70 Q-30 -100 -54 -104 M5 -66 Q20 -96 50 -110 M-3 -40 L-30 -60" stroke={c} strokeWidth="12" fill="none" strokeLinecap="round" /><g fill={p}><circle cx="0" cy="-132" r="56" /><circle cx="-60" cy="-106" r="40" /><circle cx="60" cy="-112" r="44" /><circle cx="-22" cy="-174" r="36" /><circle cx="30" cy="-168" r="38" /></g><g fill={mix('#ffd6e6', p, 0.4)} opacity=".7"><circle cx="-14" cy="-160" r="18" /><circle cx="40" cy="-140" r="16" /><circle cx="-60" cy="-120" r="14" /></g></g> },
  maple: ({ c, t }) => { const p = mix('#d8401e', c, (1 - t) * 0.5); return <g><path d="M-8 0 L-5 -70 Q-30 -100 -54 -104 M5 -66 Q20 -96 50 -110" stroke={c} strokeWidth="12" fill="none" strokeLinecap="round" /><g fill={p}><circle cx="0" cy="-132" r="58" /><circle cx="-60" cy="-106" r="42" /><circle cx="60" cy="-112" r="46" /><circle cx="-22" cy="-176" r="38" /><circle cx="30" cy="-170" r="40" /></g><g fill={mix('#ff9a3a', p, 0.5)} opacity=".6"><circle cx="-10" cy="-160" r="18" /><circle cx="44" cy="-136" r="16" /></g></g> },
  willow: ({ c }) => <g stroke={c} fill="none" strokeLinecap="round"><path d="M0 0 L0 -140" strokeWidth="14" /><path d="M0 -140 Q-60 -170 -90 -120 M0 -140 Q60 -170 90 -120 M0 -140 Q-20 -180 -40 -150" strokeWidth="6" />{Array.from({ length: 14 }, (_, i) => <path key={i} className="sway" d={`M${-90 + i * 13} ${-130 - (i % 3) * 10} q4 50 -2 ${100 + (i % 4) * 20}`} strokeWidth="3" />)}</g>,
  deadtree: ({ c }) => <g stroke={c} fill="none" strokeLinecap="round"><path d="M0 0 L4 -120 L-30 -180 M4 -120 L40 -170 L60 -190 M-10 -80 L-50 -110 M20 -150 L10 -200" strokeWidth="10" /><path d="M-30 -180 L-44 -196 M40 -170 L30 -200 M-50 -110 L-70 -112" strokeWidth="5" /></g>,
  boat: ({ c, g, n }) => <g><path d="M-80 0 L80 0 L60 22 L-60 22Z" fill={c} /><path d="M-40 0 L-40 -30 L40 -30 L40 0" fill={c} /><rect x="-2" y="-110" width="4" height="80" fill={c} /><G n={n} x={50} y={-20} r={16} c={g} o={0.8} /><rect x="44" y="-30" width="12" height="16" rx="5" fill={g} /></g>,
  ship: ({ c, g, n }) => <g><path d="M-220 -20 L220 -40 L180 40 L-170 40Z" fill={c} /><path d="M-220 -20 L-250 -60 L-180 -30Z" fill={c} />{[-110, 0, 110].map((x, i) => <g key={x}><rect x={x - 3} y={-300 + i * 30} width="6" height={280 - i * 30} fill={c} /><path d={`M${x + 6} ${-290 + i * 30} Q${x + 110} ${-200 + i * 30} ${x + 100} ${-40} L${x + 6} -40Z`} fill={mix(c, '#c9b48a', 0.18)} />{[0, 1, 2, 3, 4].map(j => <line key={j} x1={x + 6} y1={-260 + i * 30 + j * 46} x2={x + 104} y2={-240 + i * 30 + j * 46} stroke={c} strokeWidth="3" />)}</g>)}{[-160, 60].map(x => <g key={x}><G n={n} x={x} y={-10} r={18} c={g} o={0.8} /><rect x={x - 6} y={-18} width="12" height="14" fill={g} /></g>)}</g>,
  pier: ({ c }) => <g fill={c}><rect x="-260" y="-24" width="520" height="12" />{[-240, -160, -80, 0, 80, 160, 240].map(x => <rect key={x} x={x - 5} y="-24" width="10" height="60" />)}</g>,
  lighthouse: ({ c, g, n }) => <g><path d="M-30 0 L-20 -220 L20 -220 L30 0Z" fill={c} /><rect x="-26" y="-250" width="52" height="30" fill={g} /><G n={n} x={0} y={-236} r={50} c={g} o={0.8} /><path d="M0 -236 L-520 -300 L-520 -170Z" fill={g} opacity=".09" /><path d="M-34 -250 L0 -284 L34 -250Z" fill={c} /></g>,
  bridge: ({ c, t }) => { const red = mix('#b8301e', c, 1 - t * 0.6); return <g><path d="M-320 0 Q0 -200 320 0 L320 22 Q0 -170 -320 22Z" fill={red} /><path d="M-300 -24 Q0 -220 300 -24" stroke={red} strokeWidth="8" fill="none" />{Array.from({ length: 13 }, (_, i) => { const x = -280 + i * 46.6, y = -24 - 196 * (1 - (x / 300) ** 2) * 0.98; return <rect key={i} x={x - 4} y={y} width="8" height={Math.max(14, 40 - Math.abs(x) / 20)} fill={red} /> })}</g> },
  dome: ({ c, g, n }) => <g><rect x="-120" y="-90" width="240" height="90" fill={c} /><path d="M-120 -90 A120 120 0 0 1 120 -90Z" fill={c} /><path d="M-14 -206 L14 -206 L22 -96 L-22 -96Z" fill={g} opacity=".75" /><G n={n} x={0} y={-150} r={40} c={g} o={0.35} /><line x1="0" y1="-150" x2="120" y2="-290" stroke={c} strokeWidth="16" strokeLinecap="round" /><rect x="-90" y="-60" width="16" height="24" fill={g} opacity=".8" /><rect x="74" y="-60" width="16" height="24" fill={g} opacity=".8" /></g>,
  stall: ({ c, g, n }) => <g><G n={n} x={0} y={-30} r={60} c={g} o={0.35} /><rect x="-70" y="-50" width="140" height="50" fill={c} /><rect x="-60" y="-44" width="120" height="16" fill={g} opacity=".6" /><path d="M-86 -50 L-66 -112 L66 -112 L86 -50Z" fill={mix('#7a2ad8', c, 0.5)} />{[-50, -10, 30].map(x => <rect key={x} x={x} y="-112" width="18" height="62" fill={mix('#e8d8ff', c, 0.6)} opacity=".35" />)}{[-56, 56].map(x => <g key={x}><G n={n} x={x} y={-120} r={14} c={g} o={0.8} /><rect x={x - 7} y={-128} width="14" height="18" rx="6" fill="#d8402a" /></g>)}</g>,
  treehouse: ({ c, g, n }) => <g><path d="M-40 0 L-30 -300 L30 -300 L40 0Z" fill={c} /><g fill={c}><ellipse cx="0" cy="-360" rx="170" ry="110" /><ellipse cx="-120" cy="-300" rx="90" ry="60" /><ellipse cx="120" cy="-310" rx="90" ry="60" /></g><rect x="-80" y="-226" width="160" height="70" fill={mix(c, '#3a2412', 0.25)} /><path d="M-96 -226 L0 -282 L96 -226Z" fill={c} /><rect x="-50" y="-210" width="26" height="30" fill={g} /><rect x="24" y="-210" width="26" height="30" fill={g} /><G n={n} x={0} y={-196} r={70} c={g} o={0.4} /><rect x="-100" y="-158" width="200" height="8" fill={c} /></g>,
  crane: () => <g className="glide" fill="#f4f1e8"><path d="M0 0 Q-34 -34 -86 -20 Q-44 -8 -14 8Z" /><path d="M0 0 Q34 -36 90 -24 Q46 -8 14 8Z" /><ellipse rx="22" ry="7" /><path d="M18 -2 L52 -8 L18 4Z" /><circle cx="50" cy="-8" r="4" fill="#c8321e" /><path d="M-20 2 L-56 8" stroke="#f4f1e8" strokeWidth="3" /></g>,
  camel: ({ c }) => <g fill={c}><ellipse cx="0" cy="-50" rx="40" ry="18" /><circle cx="-12" cy="-66" r="14" /><circle cx="14" cy="-66" r="14" /><path d="M34 -56 L54 -96 L68 -92 L48 -48Z" /><ellipse cx="66" cy="-96" rx="12" ry="7" />{[-30, -14, 14, 30].map(x => <rect key={x} x={x - 3} y="-40" width="6" height="40" />)}<path d="M-4 -78 L-4 -120 M-4 -120 L10 -104" stroke={c} strokeWidth="5" /></g>,
  tent: ({ c, g, n }) => <g><path d="M-90 0 L0 -110 L90 0Z" fill={c} /><path d="M-20 0 L0 -60 L20 0Z" fill={g} opacity=".8" /><G n={n} x={0} y={-24} r={30} c={g} o={0.45} /></g>,
  forge: ({ c, g, n }) => <g><rect x="-170" y="-150" width="340" height="150" fill={c} /><path d="M-190 -150 L0 -230 L190 -150Z" fill={c} /><rect x="-130" y="-330" width="44" height="190" fill={c} /><path d="M-70 0 L-70 -70 Q0 -140 70 -70 L70 0Z" fill="#ff6a1e" /><path d="M-46 0 L-46 -60 Q0 -110 46 -60 L46 0Z" fill="#ffd27a" /><G n={n} x={0} y={-50} r={140} c="#ff6a1e" o={0.55} /><g fill={mix(c, '#5a4a4a', 0.4)} opacity=".55">{[0, 1, 2, 3].map(i => <circle key={i} className="smoke" style={{ animationDelay: `${i * -1.5}s` }} cx={-108 + i * 10} cy={-360 - i * 40} r={30 + i * 12} filter={`url(#bl${n})`} />)}</g></g>,
  fox: ({ c }) => <g fill={mix(c, '#9a9a9a', 0.3)}><rect x="-26" y="-14" width="52" height="14" /><path d="M-18 -14 L-14 -70 L-26 -100 L-10 -86 L10 -86 L26 -100 L14 -70 L18 -14Z" /><path d="M-14 -60 L14 -60 L10 -46 L-10 -46Z" fill="#c8321e" /><path d="M18 -20 Q46 -40 34 -80" stroke={mix(c, '#9a9a9a', 0.3)} strokeWidth="12" fill="none" /></g>,
  spire: ({ c }) => <path d="M-70 0 L-60 -180 L-40 -260 L-20 -380 L10 -420 L30 -330 L50 -250 L64 -120 L80 0Z" fill={c} />,
  waterfall: ({ n }) => <g><rect x="-60" y="-560" width="120" height="560" fill="#e6f6ff" opacity=".8" />{[-40, -14, 12, 38].map((x, i) => <rect key={x} className="drip" style={{ animationDelay: `${i * -0.35}s` }} x={x} y="-560" width="6" height="560" fill="#fff" />)}<G n={n} x={0} y={-10} r={120} c="#ffffff" o={0.55} /></g>,
  dragon: ({ c, t }) => { const d = mix('#1f8a6c', c, 1 - t * 0.7); return <g><path d="M-420 60 C-300 -160 -160 120 -40 -40 S200 -200 320 -60" stroke={d} strokeWidth="46" fill="none" strokeLinecap="round" /><path d="M-420 60 C-300 -160 -160 120 -40 -40 S200 -200 320 -60" stroke={mix(d, '#d9a441', 0.5)} strokeWidth="6" strokeDasharray="4 22" fill="none" /><ellipse cx="350" cy="-70" rx="56" ry="32" fill={d} /><path d="M330 -96 L340 -150 L360 -100Z M370 -96 L392 -140 L390 -94Z" fill={GOLD} /><circle cx="370" cy="-80" r="7" fill="#ffd27a" /><path d="M398 -60 Q460 -40 470 0 M394 -72 Q470 -90 500 -60" stroke={GOLD} strokeWidth="4" fill="none" /></g> },
  tentacle: ({ c }) => <path d="M-50 0 C-60 -160 60 -220 20 -360 C10 -420 60 -440 70 -400 C40 -380 50 -300 70 -220 C100 -120 40 -60 50 0Z" fill={c} />,
  island: ({ c, g, n }) => <g><path d="M-240 0 L240 0 L180 70 L100 140 L30 260 L-30 200 L-110 140 L-190 60Z" fill={mix(c, '#4a4040', 0.15)} /><g transform="scale(.9)">{ITEMS.castle({ c, g, n, t: 1 })}</g>{[-200, 200].map(x => <line key={x} x1={x} y1={20} x2={x * 2.4} y2={-700} stroke={c} strokeWidth="5" strokeDasharray="10 6" />)}</g>,
  bolt: ({ n }) => <g className="flash"><G n={n} x={0} y={180} r={120} c="#dfe6ff" o={0.4} /><path d="M0 0 L40 0 L14 120 L52 120 L-30 360 L-2 190 L-36 190Z" fill="#f7f9ff" /></g>,
  crystal: ({ n }) => <g><G n={n} x={0} y={-40} r={60} c="#5ad4ff" o={0.45} />{[[-30, 70, -14], [0, 120, 0], [30, 80, 14], [56, 50, 22]].map(([x, h, r], i) => <path key={i} transform={`rotate(${r} ${x} 0)`} d={`M${x - 12} 0 L${x - 10} ${-h + 20} L${x} ${-h} L${x + 10} ${-h + 20} L${x + 12} 0Z`} fill={i % 2 ? '#8ae4ff' : '#4ab4ef'} opacity=".9" />)}</g>,
  banner: ({ c }) => <g><rect x="-3" y="-240" width="6" height="240" fill={c} /><path className="sway" d="M3 -236 L70 -236 L70 -80 L36 -96 L3 -80Z" fill={mix('#b8241a', c, 0.25)} /><circle cx="36" cy="-170" r="18" fill={GOLD} opacity=".85" /></g>,
  stairs: ({ c }) => <g fill={mix(c, '#9a9a9a', 0.18)}>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={-40 - i * 10} y={-i * 22} width={80 + i * 20} height="12" />)}</g>,
  rabbit: () => <g fill="#f2eee4"><ellipse cx="0" cy="-16" rx="16" ry="14" /><circle cx="12" cy="-32" r="9" /><ellipse cx="8" cy="-52" rx="4" ry="14" /><ellipse cx="16" cy="-50" rx="4" ry="14" /></g>,
  ninja: () => <g fill="#050304">
    <path d="M-6 -150 L22 -196 L30 -190 L4 -146Z" fill="#2a2a30" /><path d="M21 -198 L56 -256" stroke="#c9d2de" strokeWidth="4" />
    <path d="M-16 -150 Q-20 -176 0 -182 Q20 -176 16 -150Z" /><path d="M-18 -140 Q0 -132 18 -140 L28 -80 Q34 -40 50 0 L22 0 L6 -54 L-8 0 L-36 0 Q-24 -40 -26 -80Z" />
    <path d="M-20 -128 Q-70 -110 -110 -134 Q-80 -116 -60 -104 Q-36 -110 -20 -116Z" fill="#a8241a" className="sway" />
    <path d="M18 -128 L40 -96 L36 -60" stroke="#050304" strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M-18 -126 L-34 -90 L-26 -62" stroke="#050304" strokeWidth="11" fill="none" strokeLinecap="round" />
    <rect x="-12" y="-170" width="24" height="5" fill="#ffd27a" opacity=".9" />
  </g>,
  roofline: ({ c }) => <g fill={c}><rect x="-300" y="-40" width="600" height="40" /><path d="M-340 -40 Q-300 -44 -290 -70 L290 -70 Q300 -44 340 -40Z" /></g>,
  rock: ({ c }) => <path d="M-90 0 L-70 -60 L-20 -90 L40 -70 L90 0Z" fill={c} />,
}

/* ---------- layer renderer ---------- */
function LayerG({ l, i, cnt, d, n }: { l: Layer; i: number; cnt: number; d: Def; n: number }) {
  const t = l.t ?? 0.22 + 0.78 * (cnt > 1 ? i / (cnt - 1) : 1)
  const c = mix(d.sky[2], d.fg, t), g = d.glow ?? '#ffc56a'
  const fn = terrain(l), r = rng((l.s ?? 7) * 31 + 5), path = pathOf(fn)
  const ctx: Ctx = { c, g, n, t }
  let body: ReactNode = null
  if (l.k === 'water') {
    body = <g><rect x="0" y={l.y} width={VW} height={VH - l.y} fill={c} />
      {d.orb && <g opacity=".55">{Array.from({ length: 14 }, (_, j) => <rect key={j} className="shimmer" style={{ animationDelay: `${j * -0.3}s` }} x={d.orb![0] - 60 + r() * 30 - j * 2} y={l.y + 10 + j * 22} width={120 - j * 4 + r() * 40} height="3" fill={d.orb![3]} rx="2" />)}</g>}
      {Array.from({ length: 26 }, (_, j) => <rect key={j} x={r() * VW} y={l.y + 6 + r() * (VH - l.y)} width={30 + r() * 90} height="2" fill={mix(c, d.sky[2], 0.5)} opacity=".5" />)}</g>
  } else if (l.k === 'bamboo') {
    const sc = 0.5 + t * 0.9
    body = <g>{Array.from({ length: Math.round(22 + (1 - t) * 18) }, (_, j) => {
      const x = r() * VW, w = (8 + r() * 8) * sc, top = l.y - (200 + r() * 500) * sc
      return <g key={j} className="sway" style={{ animationDelay: `${-r() * 4}s` }}>
        <rect x={x} y={top} width={w} height={VH - top} fill={c} />
        {Array.from({ length: 8 }, (_, k) => <rect key={k} x={x - 1} y={top + 60 * sc + k * 70 * sc} width={w + 2} height={3 * sc} fill={mix(c, '#000000', 0.25)} />)}
        {[0, 1, 2, 3].map(k => <path key={k} d={`M${x + w / 2} ${top + 30 * sc + k * 40 * sc} q${(k % 2 ? 1 : -1) * 40 * sc} ${-14 * sc} ${(k % 2 ? 1 : -1) * 70 * sc} ${6 * sc} q${(k % 2 ? -1 : 1) * 34 * sc} ${4 * sc} ${(k % 2 ? -1 : 1) * 70 * sc} ${-6 * sc}z`} fill={c} />)}
      </g>
    })}</g>
  } else if (l.k === 'clouds') {
    body = <g fill={c}>{Array.from({ length: 22 }, (_, j) => <circle key={j} cx={j * 78 + r() * 30} cy={l.y + r() * 30} r={50 + r() * 70} />)}<rect x="0" y={l.y + 20} width={VW} height={VH} /></g>
  } else if (l.k === 'terrace') {
    body = <g>{Array.from({ length: 6 }, (_, j) => { const y = l.y + j * 70, f2 = terrain({ ...l, y, s: (l.s ?? 1) + j }); return <g key={j}><path d={pathOf(f2)} fill={mix(c, j % 2 ? '#7a8a2a' : '#a8a040', 0.18)} /><path d={pathOf(x => f2(x) + 8).split(' L' + (VW + 20))[0]} fill="none" stroke={mix(d.sky[2], '#ffffff', 0.3)} strokeWidth="3" opacity=".5" /></g> })}</g>
  } else if (l.k !== 'none') {
    body = <path d={path} fill={c} />
  }
  return (
    <g>
      {body}
      {l.snow && <><clipPath id={`cl${n}_${i}`}><path d={path} /></clipPath><rect clipPath={`url(#cl${n}_${i})`} x="0" y={l.y - (l.a ?? 60) * 1.2} width={VW} height={(l.a ?? 60) * 0.62} fill={mix('#ffffff', c, 0.15)} /></>}
      {l.k === 'forest' && <g fill={c}>{(() => { const out: ReactNode[] = []; for (let x = -20; x < VW + 20; x += 7 + r() * 12) { const h = (40 + r() * 70) * (0.5 + t * 0.8), w = h * 0.26, b = fn(x) + 6; out.push(<path key={x} d={`M${x - w} ${b} L${x} ${b - h} L${x + w} ${b}Z`} />) } return out })()}</g>}
      {l.k === 'waves' && <path d={path.split(` L${VW + 20} ${VH}`)[0]} fill="none" stroke={mix(c, '#cfe4f0', 0.55)} strokeWidth="3" opacity=".6" />}
      {l.it?.map(([name, x, s = 1, dy = 0], j) => (
        <g key={j} transform={`translate(${x} ${(l.k === 'none' ? l.y : fn(x)) + dy + 4}) scale(${s})`}>{ITEMS[name]?.(ctx)}</g>
      ))}
    </g>
  )
}

// Each fog band sits just in front of the last layer whose horizon is above it.
const fogLayer = (d: Def, y: number) => Math.max(0, d.L.reduce((m, l, i) => (l.k !== 'none' && l.y <= y + 60 ? i : m), -1))
const fogBand = (n: number, y: number, j: number) => <rect key={j} className="drift" x="-200" y={y - 80} width={VW + 400} height="160" fill={`url(#fg${n})`} />

/* ---------- the 31 scenes (0 = home) ---------- */
const DEFS: Record<number, Def> = {
  0: { sky: ['#06040a', '#24070d', '#5e1218'], fg: '#030102', glow: '#ffb85a', orb: [1220, 300, 150, '#d8402a'], stars: 120, rays: true, fog: [610],
    L: [{ k: 'mtn', y: 560, a: 230, s: 31 }, { k: 'mtn', y: 650, a: 150, s: 17, it: [['pagoda', 300, 0.9], ['pagoda', 1380, 0.7]] }, { k: 'forest', y: 760, a: 50, s: 5, it: [['pagoda', 120, 1.6], ['lantern', 560, 1], ['lantern', 1500, 1.1]] }, { k: 'flat', y: 830, it: [['roofline', 1220, 1.3], ['ninja', 1230, 1.15, -88]] }] },
  1: { sky: ['#1c1430', '#7a3b52', '#f2a36b'], fg: '#0f080c', orb: [1250, 250, 80, '#ffe9c4'], stars: 30, rays: true, fog: [560, 690],
    L: [{ k: 'mtn', y: 520, a: 200, s: 4 }, { k: 'mtn', y: 600, a: 120, s: 9, it: [['pagoda', 1040, 1.15]] }, { k: 'forest', y: 700, a: 40, s: 3, it: [['torii', 420, 0.8]] }, { k: 'flat', y: 820, it: [['pine', 90, 2.2], ['gate', 800, 1.9], ['pine', 1510, 2.4], ['toro', 420, 1.2], ['toro', 1180, 1.2]] }] },
  2: { sky: ['#0c1d15', '#2d5a42', '#a8d0a0'], fg: '#040a06', orb: [1120, 200, 70, '#f4ffe0'], rays: true, fog: [520, 700, 840],
    L: [{ k: 'bamboo', y: 700, t: 0.3, s: 2 }, { k: 'bamboo', y: 800, t: 0.55, s: 3 }, { k: 'hill', y: 840, a: 30, s: 4, it: [['toro', 760, 1.3]] }, { k: 'bamboo', y: 900, t: 0.95, s: 5 }] },
  3: { sky: ['#5c6f7d', '#a9b8c0', '#e6eae8'], fg: '#16222a', fog: [480, 600, 760],
    L: [{ k: 'mtn', y: 470, a: 220, s: 5 }, { k: 'mtn', y: 560, a: 170, s: 8 }, { k: 'mtn', y: 640, a: 110, s: 12, it: [['pagoda', 1300, 0.55]] }, { k: 'water', y: 660, it: [['boat', 640, 1.3, 30]] }, { k: 'forest', y: 860, a: 50, s: 2, it: [['willow', 180, 1.6], ['pine', 1450, 2]] }] },
  4: { sky: ['#2a1838', '#b65f86', '#f8c8c8'], fg: '#2a0f22', orb: [380, 300, 110, '#fff0e0'], rays: true, fog: [600],
    L: [{ k: 'mtn', y: 540, a: 140, s: 3 }, { k: 'hill', y: 640, a: 60, s: 6, it: [['cherry', 300, 0.6], ['cherry', 520, 0.7], ['pagoda', 1180, 0.7], ['cherry', 1420, 0.6]] }, { k: 'hill', y: 760, a: 70, s: 9, it: [['cherry', 120, 1.2], ['cherry', 760, 1.1], ['torii', 1000, 0.9]] }, { k: 'hill', y: 880, a: 40, s: 11, it: [['cherry', 1400, 1.9], ['cherry', 60, 1.6]] }] },
  5: { sky: ['#07060d', '#1c0e22', '#3b1426'], fg: '#050206', glow: '#ffb050', stars: 30, fog: [700],
    L: [{ k: 'none', y: 560, it: [['house', 140, 1.6], ['house', 340, 1.8], ['house', 1280, 1.8], ['house', 1480, 1.6]] }, { k: 'none', y: 720, it: [['house', 60, 2.6], ['stall', 600, 1.2], ['stall', 1000, 1.2], ['house', 1540, 2.6]] }, { k: 'flat', y: 860, it: [['lantern', 300, 1.6], ['lantern', 1300, 1.6]] }],
    over: n => <LanternStrings n={n} rows={[[200, 1400, 180, 360], [100, 1500, 300, 480], [0, 1600, 420, 600]]} /> },
  6: { sky: ['#3d4650', '#7d8890', '#c8cfd2'], fg: '#12181c', glow: '#ffcf80', fog: [430, 560, 720],
    L: [{ k: 'mtn', y: 430, a: 260, s: 7 }, { k: 'mtn', y: 540, a: 170, s: 2 }, { k: 'mtn', y: 620, a: 80, s: 14, it: [['temple', 800, 1.15]] }, { k: 'forest', y: 760, a: 40, s: 6, it: [['stairs', 800, 1.4, 20]] }, { k: 'flat', y: 880, it: [['pine', 120, 2.6], ['toro', 600, 1.3], ['toro', 1000, 1.3], ['pine', 1500, 2.6]] }] },
  7: { sky: ['#3b5d8a', '#e8a75d', '#ffe2a3'], fg: '#2a3214', orb: [1200, 330, 90, '#fff2c0'], rays: true, fog: [470],
    L: [{ k: 'mtn', y: 470, a: 140, s: 11 }, { k: 'hill', y: 540, a: 40, s: 4, it: [['house', 400, 0.7], ['tree', 1450, 0.5]] }, { k: 'terrace', y: 600, a: 30, s: 3 }, { k: 'flat', y: 870, it: [['house', 160, 1.4], ['tree', 1480, 1.3]] }] },
  8: { sky: ['#5d7fa5', '#b7cde3', '#eef4fa'], fg: '#22364a', fog: [520, 680],
    L: [{ k: 'mtn', y: 470, a: 300, s: 21, snow: true }, { k: 'mtn', y: 580, a: 200, s: 4, snow: true }, { k: 'hill', y: 700, a: 40, s: 14, it: [['snowpine', 300, 0.9], ['snowpine', 1300, 1], ['house', 820, 0.9]] }, { k: 'flat', y: 870, it: [['snowpine', 100, 2.4], ['snowpine', 1500, 2.6], ['snowpine', 1360, 1.8]] }] },
  9: { sky: ['#1a0d10', '#7a2a1e', '#f08a4a'], fg: '#100607', orb: [1260, 260, 70, '#ffe0b0'], rays: true, fog: [560],
    L: [{ k: 'mtn', y: 520, a: 150, s: 6 }, { k: 'forest', y: 620, a: 40, s: 2, it: [['torii', 800, 0.35], ['torii', 800, 0.45, 20]] }, { k: 'forest', y: 720, a: 30, s: 5, it: [['torii', 800, 0.6], ['torii', 800, 0.8, 40]] }, { k: 'flat', y: 870, it: [['torii', 800, 1.5], ['fox', 560, 1.6], ['fox', 1040, 1.6], ['toro', 340, 1.4], ['toro', 1260, 1.4], ['pine', 80, 2.4], ['pine', 1520, 2.4]] }] },
  10: { sky: ['#0b0607', '#2b0f0a', '#5a1c0c'], fg: '#050202', glow: '#ff8a3a', fog: [600],
    L: [{ k: 'mtn', y: 560, a: 260, s: 13 }, { k: 'mtn', y: 660, a: 120, s: 3 }, { k: 'flat', y: 820, it: [['forge', 800, 1.5], ['rock', 300, 1.6], ['deadtree', 1300, 1.6]] }] },
  11: { sky: ['#040814', '#0f1d38', '#2a3d60'], fg: '#02050a', orb: [420, 220, 60, '#f0f4ff'], stars: 140, fog: [520],
    L: [{ k: 'mtn', y: 520, a: 120, s: 8, it: [['castle', 1250, 0.5]] }, { k: 'water', y: 540, it: [['boat', 300, 1], ['ship', 900, 0.7, 10]] }, { k: 'none', y: 760, it: [['boat', 640, 1.6]] }, { k: 'flat', y: 860, it: [['pier', 300, 1.4], ['lighthouse', 1440, 1.6], ['house', 120, 1.6]] }] },
  12: { sky: ['#2a1420', '#b8573a', '#f3b66a'], fg: '#1a0d08', fog: [540],
    L: [{ k: 'mtn', y: 500, a: 120, s: 5 }, { k: 'hill', y: 600, a: 40, s: 8, it: [['maple', 300, 0.7], ['maple', 1300, 0.8]] }, { k: 'flat', y: 740, it: [['teahouse', 800, 1.6], ['maple', 300, 1.5], ['maple', 1380, 1.7]] }, { k: 'water', y: 780 }, { k: 'none', y: 900, it: [['toro', 200, 1.8], ['maple', 1540, 2.4]] }] },
  13: { sky: ['#4c79b4', '#9fc1e0', '#f2e3cf'], fg: '#1c232c', fog: [500, 700],
    L: [{ k: 'clouds', y: 640, t: 0.1, s: 2 }, { k: 'none', y: 760, t: 0.45, it: [['spire', 300, 1.2], ['spire', 1200, 1.4]] }, { k: 'clouds', y: 760, t: 0.15, s: 5 }, { k: 'none', y: 960, t: 0.9, it: [['spire', 80, 2], ['spire', 1520, 1.9], ['pagoda', 1500, 0.5, -820]] }, { k: 'none', y: 0, it: [['crane', 500, 1, 200], ['crane', 760, 0.8, 300], ['crane', 1000, 1.2, 160]] }] },
  14: { sky: ['#07080f', '#1f2333', '#4a4f66'], fg: '#080b08', fog: [620],
    L: [{ k: 'clouds', y: 120, t: 0.05, s: 3 }, { k: 'none', y: 220, it: [['bolt', 420, 1], ['bolt', 1200, 0.8]] }, { k: 'mtn', y: 600, a: 80, s: 3 }, { k: 'hill', y: 700, a: 30, s: 4, it: [['tree', 1150, 0.9]] }, { k: 'flat', y: 860, it: [['deadtree', 260, 1.6], ['rock', 1300, 1.4]] }],
    under: n => <g fill={mix('#1f2333', '#0a0b12', 0.4)}>{[200, 600, 1000, 1400].map((x, i) => <ellipse key={x} cx={x} cy={80 + (i % 2) * 40} rx="320" ry="90" filter={`url(#bl${n})`} />)}</g> },
  15: { sky: ['#050a22', '#16255a', '#3c4f8f'], fg: '#03061a', orb: [800, 300, 200, '#f6f0e0'], stars: 160, fog: [560],
    L: [{ k: 'mtn', y: 560, a: 100, s: 3 }, { k: 'water', y: 600 }, { k: 'none', y: 780, it: [['bridge', 800, 1.6], ['rabbit', 800, 1.4, -320]] }, { k: 'flat', y: 880, it: [['willow', 140, 2], ['willow', 1480, 2.1], ['toro', 1200, 1.4]] }] },
  16: { sky: ['#08061a', '#24164a', '#4a2f72'], fg: '#04020c', glow: '#b48aff', orb: [1300, 200, 60, '#e0d4ff'], stars: 80, fog: [560, 760],
    L: [{ k: 'mtn', y: 560, a: 160, s: 9 }, { k: 'mtn', y: 680, a: 220, s: 22, it: [['castle', 800, 1.6]] }, { k: 'flat', y: 860, it: [['deadtree', 200, 2], ['deadtree', 1400, 2.2], ['toro', 600, 1.2], ['toro', 1050, 1.2]] }],
    over: n => <g>{[300, 560, 1100, 1300].map((x, i) => <g key={x} className="float" style={{ animationDelay: `${i * -1.3}s` }}><G n={n} x={x} y={620 + (i % 2) * 80} r={26} c="#c8b4ff" o={0.7} /></g>)}</g> },
  17: { sky: ['#4a6fa0', '#f2a65a', '#ffe0a0'], fg: '#4a2a10', orb: [1150, 300, 120, '#fff4c8'], rays: true,
    L: [{ k: 'dune', y: 560, a: 80, s: 2 }, { k: 'dune', y: 650, a: 90, s: 5, it: [['camel', 600, 0.8], ['camel', 700, 0.8], ['camel', 800, 0.8], ['camel', 900, 0.8], ['camel', 1000, 0.8]] }, { k: 'dune', y: 760, a: 80, s: 8, it: [['tent', 300, 1.3]] }, { k: 'dune', y: 880, a: 60, s: 11, it: [['tent', 1350, 1.8], ['rock', 120, 1.5]] }] },
  18: { sky: ['#120604', '#3a0e06', '#7a2a0c'], fg: '#060201', glow: '#ff8a2a', fog: [520],
    L: [{ k: 'mtn', y: 560, a: 200, s: 4 }, { k: 'flat', y: 700, it: [['crystal', 260, 1.6], ['crystal', 1350, 1.8], ['rock', 760, 2]] }, { k: 'hill', y: 860, a: 40, s: 6, it: [['crystal', 1000, 1.2], ['rock', 120, 2.2]] }],
    under: n => <g><path d="M0 760 Q300 700 600 770 T1200 750 T1600 760 L1600 800 Q1200 830 900 790 T300 810 T0 800Z" fill="#ff6a1e" /><path d="M0 768 Q300 712 600 778 T1200 758 T1600 768" stroke="#ffd27a" strokeWidth="4" fill="none" /><G n={n} x={800} y={780} r={400} c="#ff5a1e" o={0.35} /></g>,
    over: () => <path d={`M0 0 L1600 0 L1600 120 ${Array.from({ length: 40 }, (_, j) => `L${1600 - j * 41} ${110 + ((j * 53) % 7) * 22}`).join(' ')} L0 120Z`} fill="#050201" /> },
  19: { sky: ['#05070c', '#18222e', '#3a4a5a'], fg: '#02050a', fog: [480],
    L: [{ k: 'clouds', y: 140, t: 0.05, s: 9 }, { k: 'none', y: 160, it: [['bolt', 1220, 1.1], ['bolt', 300, 0.7]] }, { k: 'waves', y: 560, a: 70, s: 4, it: [['tentacle', 260, 1], ['tentacle', 1380, 1.2]] }, { k: 'waves', y: 680, a: 110, s: 8, it: [['ship', 820, 1.2, 20]] }, { k: 'waves', y: 820, a: 120, s: 13, it: [['tentacle', 1500, 1.4, 60]] }] },
  20: { sky: ['#0e3b33', '#3f8f74', '#f2d79a'], fg: '#091c17', orb: [800, 260, 90, '#fff4d0'], rays: true, fog: [520, 640],
    L: [{ k: 'mtn', y: 500, a: 220, s: 5 }, { k: 'mtn', y: 600, a: 100, s: 8, it: [['palace', 800, 1.2]] }, { k: 'forest', y: 760, a: 30, s: 2, it: [['stairs', 800, 1.6, 20]] }, { k: 'flat', y: 880, it: [['pine', 120, 2.6], ['banner', 520, 1.2], ['banner', 1080, 1.2], ['pine', 1500, 2.6]] }] },
  21: { sky: ['#06122a', '#25557f', '#a2d4ea'], fg: '#0e2436', stars: 60, fog: [560],
    L: [{ k: 'mtn', y: 520, a: 260, s: 4, snow: true }, { k: 'mtn', y: 600, a: 120, s: 8, snow: true }, { k: 'water', y: 620 }, { k: 'flat', y: 880, it: [['snowpine', 100, 2.4], ['snowpine', 260, 1.8], ['house', 1300, 1.3], ['snowpine', 1500, 2.6]] }],
    under: () => <g opacity=".55">{[['#6affc0', 120], ['#8a7aff', 220], ['#4ae0d0', 300]].map(([c, y], i) => <path key={i} className="aurora" style={{ animationDelay: `${i * -3}s` }} d={`M-100 ${y} C300 ${(y as number) - 120} 700 ${(y as number) + 100} 1000 ${(y as number) - 40} S1500 ${(y as number) + 60} 1700 ${(y as number) - 60} L1700 ${(y as number) + 40} C1400 ${(y as number) + 120} 1000 ${(y as number) + 20} 700 ${(y as number) + 160} S200 ${(y as number) + 40} -100 ${(y as number) + 100}Z`} fill={c as string} opacity=".5" />)}</g> },
  22: { sky: ['#1c0508', '#7a1418', '#e8622f'], fg: '#0e0204', orb: [1200, 300, 80, '#ffd0a0'], rays: true, fog: [580, 720],
    L: [{ k: 'mtn', y: 540, a: 140, s: 13 }, { k: 'hill', y: 640, a: 40, s: 3, it: [['maple', 200, 0.7], ['maple', 420, 0.8], ['maple', 1100, 0.8], ['maple', 1400, 0.7]] }, { k: 'hill', y: 760, a: 40, s: 6, it: [['maple', 100, 1.2], ['torii', 800, 1], ['maple', 1300, 1.3], ['maple', 560, 1.1]] }, { k: 'flat', y: 900, it: [['maple', 0, 2.4], ['maple', 1600, 2.6]] }] },
  23: { sky: ['#2d5ea8', '#7fb0e6', '#eef6ff'], fg: '#283850', glow: '#ffd27a', orb: [300, 200, 70, '#fffbe8'], rays: true,
    L: [{ k: 'clouds', y: 620, t: 0.08, s: 3 }, { k: 'none', y: 430, t: 0.6, it: [['island', 900, 1.1]] }, { k: 'clouds', y: 760, t: 0.18, s: 6 }, { k: 'clouds', y: 860, t: 0.3, s: 9 }, { k: 'none', y: 0, it: [['crane', 400, 1, 380], ['crane', 1360, 0.8, 300]] }] },
  24: { sky: ['#123a34', '#3f7f6c', '#d4ecdc'], fg: '#06110d', fog: [600, 780],
    L: [{ k: 'none', y: 760, t: 0.45, it: [['waterfall', 800, 1.1]] }, { k: 'none', y: 900, t: 0.7, it: [['spire', 380, 2.2], ['spire', 1250, 2.4]] }, { k: 'none', y: 620, t: 0.6, it: [['dragon', 800, 1.1]] }, { k: 'none', y: 950, t: 1, it: [['spire', 60, 2.8], ['spire', 1560, 2.8], ['pine', 1500, 1.4, -1100]] }] },
  25: { sky: ['#0a0614', '#24113a', '#3e1a4e'], fg: '#05020a', glow: '#ff9a5a', stars: 40, fog: [700],
    L: [{ k: 'none', y: 580, it: [['house', 200, 1.8], ['house', 420, 1.6], ['house', 1200, 1.6], ['house', 1420, 1.8]] }, { k: 'none', y: 740, it: [['stall', 300, 1.4], ['stall', 640, 1.3], ['stall', 960, 1.3], ['stall', 1300, 1.4]] }, { k: 'flat', y: 880, it: [['lantern', 100, 1.8], ['lantern', 1480, 1.8]] }],
    over: n => <LanternStrings n={n} rows={[[0, 1600, 200, 360], [100, 1500, 360, 500]]} colors={['#d8402a', '#9b6bd8', '#f7b24a']} /> },
  26: { sky: ['#050305', '#2a070c', '#6a0f14'], fg: '#020101', glow: '#ff3a2a', orb: [800, 280, 170, '#c8321e'], stars: 50, fog: [620],
    L: [{ k: 'dune', y: 620, a: 60, s: 3 }, { k: 'mtn', y: 720, a: 160, s: 6, it: [['keep', 800, 1.4]] }, { k: 'flat', y: 880, it: [['rock', 200, 2.2], ['spire', 1440, 1.2], ['deadtree', 520, 1.4]] }] },
  27: { sky: ['#02030c', '#0d1440', '#2b2f7a'], fg: '#02030c', glow: '#ffd27a', stars: 320, fog: [700],
    L: [{ k: 'mtn', y: 680, a: 140, s: 4 }, { k: 'mtn', y: 760, a: 260, s: 18, it: [['dome', 820, 1.2]] }, { k: 'flat', y: 880, it: [['pine', 120, 2], ['pine', 1500, 2.2]] }],
    under: () => <path d="M-100 700 C300 400 900 200 1700 -60 L1700 140 C900 360 400 540 -100 860Z" fill="#9aa8ff" opacity=".1" /> },
  28: { sky: ['#04120a', '#0f3320', '#2a5a3a'], fg: '#020905', glow: '#ffd27a', fog: [600],
    L: [{ k: 'forest', y: 580, a: 60, s: 2 }, { k: 'none', y: 820, t: 0.6, it: [['treehouse', 300, 1.2], ['treehouse', 1250, 1.3]] }, { k: 'none', y: 900, t: 0.95, it: [['treehouse', 780, 1.6], ['pine', 40, 2.8], ['pine', 1560, 2.8]] }],
    over: () => <g stroke="#3a2a1a" strokeWidth="4" fill="none"><path d="M380 580 Q560 640 700 560" /><path d="M900 560 Q1060 620 1170 580" /></g> },
  29: { sky: ['#1a0608', '#8a2a1a', '#f0a85a'], fg: '#100304', glow: '#ffc66a', orb: [800, 230, 110, '#ffe8b0'], rays: true, fog: [560],
    L: [{ k: 'mtn', y: 540, a: 140, s: 7 }, { k: 'flat', y: 640, it: [['hall', 800, 1.3], ['pagoda', 260, 0.8], ['pagoda', 1340, 0.8]] }, { k: 'none', y: 900, it: [['stairs', 800, 1.8], ['banner', 300, 1.6], ['banner', 1260, 1.6], ['lantern', 560, 1.4], ['lantern', 1000, 1.4]] }] },
  30: { sky: ['#0a0a24', '#5a3a7a', '#f4c27a'], fg: '#0b0918', glow: '#ffd27a', stars: 120, rays: true, fog: [640, 780],
    L: [{ k: 'mtn', y: 700, a: 560, s: 3 }, { k: 'none', y: 230, it: [['torii', 820, 0.6]] }, { k: 'clouds', y: 700, t: 0.2, s: 6 }, { k: 'clouds', y: 820, t: 0.4, s: 8 }, { k: 'none', y: 900, t: 1, it: [['cherry', 120, 2], ['cherry', 1500, 2.2]] }],
    under: n => <G n={n} x={820} y={180} r={200} c="#ffd27a" o={0.45} /> },
}

function LanternStrings({ n, rows, colors = ['#d8402a', '#f7a23a'] }: { n: number; rows: [number, number, number, number][]; colors?: string[] }) {
  return <g>{rows.map(([x1, x2, y, sag], ri) => {
    const pts = Array.from({ length: 11 }, (_, i) => { const tt = i / 10; return [x1 + (x2 - x1) * tt, y + Math.sin(tt * Math.PI) * (sag - y)] })
    return <g key={ri}><path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${2 * sag - y} ${x2} ${y}`} stroke="#140a0a" strokeWidth="2" fill="none" />
      {pts.slice(1, -1).map(([x, yy], i) => <g key={i} className="swing" style={{ animationDelay: `${i * -0.4}s`, transformOrigin: `${x}px ${yy}px` }}><G n={n} x={x} y={yy + 24} r={26} c="#ffb050" o={0.7} /><line x1={x} y1={yy} x2={x} y2={yy + 8} stroke="#140a0a" strokeWidth="2" /><rect x={x - 11} y={yy + 8} width="22" height="30" rx="10" fill={colors[i % colors.length]} /><rect x={x - 6} y={yy + 14} width="12" height="18" rx="5" fill="#ffd890" /></g>)}</g>
  })}</g>
}

function SceneBody({ n }: { n: number }) {
  const d = DEFS[n] ?? DEFS[1]
  const r = rng(n * 97 + 3)
  return (
    <>
      <defs>
        <linearGradient id={`sk${n}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={d.sky[0]} /><stop offset=".55" stopColor={d.sky[1]} /><stop offset="1" stopColor={d.sky[2]} /></linearGradient>
        <linearGradient id={`fg${n}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={d.sky[2]} stopOpacity="0" /><stop offset=".5" stopColor={d.sky[2]} stopOpacity=".55" /><stop offset="1" stopColor={d.sky[2]} stopOpacity="0" /></linearGradient>
        <radialGradient id={`or${n}`}><stop offset="0" stopColor={d.orb?.[3] ?? '#fff'} stopOpacity=".55" /><stop offset="1" stopColor={d.orb?.[3] ?? '#fff'} stopOpacity="0" /></radialGradient>
        <filter id={`bl${n}`} x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="12" /></filter>
      </defs>
      <rect width={VW} height={VH} fill={`url(#sk${n})`} />
      {d.stars && <g fill="#fff">{Array.from({ length: d.stars }, (_, i) => <circle key={i} className={i % 4 ? undefined : 'twinkle'} style={i % 4 ? undefined : { animationDelay: `${(i % 9) * 0.4}s` }} cx={r() * VW} cy={r() * r() * 560} r={r() * 1.6 + 0.3} opacity={0.4 + r() * 0.6} />)}</g>}
      {d.orb && <g><circle cx={d.orb[0]} cy={d.orb[1]} r={d.orb[2] * 3.2} fill={`url(#or${n})`} /><circle cx={d.orb[0]} cy={d.orb[1]} r={d.orb[2]} fill={d.orb[3]} />
        <g fill="#000" opacity=".04"><circle cx={d.orb[0] - d.orb[2] * 0.3} cy={d.orb[1] - d.orb[2] * 0.2} r={d.orb[2] * 0.22} /><circle cx={d.orb[0] + d.orb[2] * 0.35} cy={d.orb[1] + d.orb[2] * 0.25} r={d.orb[2] * 0.16} /><circle cx={d.orb[0] + d.orb[2] * 0.1} cy={d.orb[1] + d.orb[2] * 0.5} r={d.orb[2] * 0.1} /></g></g>}
      {d.rays && d.orb && <g opacity=".07" fill={d.orb[3]}>{[-0.5, -0.2, 0.15, 0.45].map((a, i) => <path key={i} d={`M${d.orb![0]} ${d.orb![1]} L${d.orb![0] + Math.sin(a) * 1400 - 70} ${d.orb![1] + Math.cos(a) * 1400} L${d.orb![0] + Math.sin(a) * 1400 + 70} ${d.orb![1] + Math.cos(a) * 1400}Z`} />)}</g>}
      {d.under?.(n)}
      {d.L.map((l, i) => <g key={i}><LayerG l={l} i={i} cnt={d.L.length} d={d} n={n} />{d.fog?.filter(y => fogLayer(d, y) === i).map((y, j) => fogBand(n, y, j))}</g>)}
      {d.over?.(n)}
    </>
  )
}

export const PARTICLE: Record<number, string> = {
  0: 'ember', 2: 'leaf', 3: 'rain', 4: 'petal', 7: 'firefly', 8: 'snow', 9: 'firefly', 10: 'ember', 12: 'leaf', 14: 'rain', 16: 'firefly', 18: 'ember', 19: 'rain',
  21: 'snow', 22: 'leaf', 25: 'firefly', 26: 'ember', 28: 'firefly', 30: 'petal',
}

export function Scene({ n, still = false }: { n: number; still?: boolean }) {
  return (
    <div className={`scenebox ${still ? 'still' : ''}`}>
      <svg className="scene" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" aria-hidden><SceneBody n={n} /></svg>
      <div className="grain" /><div className="vignette" />
    </div>
  )
}

export function Particles({ kind }: { kind?: string }) {
  if (!kind) return null
  return (
    <div className={`fx ${kind}`} aria-hidden>
      {Array.from({ length: kind === 'rain' ? 60 : 28 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-((i * 13) % 9)}s`, animationDuration: `${(kind === 'rain' ? 0.6 : 7) + (i % 5) * (kind === 'rain' ? 0.1 : 1.6)}s`, ['--s' as string]: `${0.6 + (i % 4) * 0.3}` }} />
      ))}
    </div>
  )
}

export const HomeScene = () => <Scene n={0} />
