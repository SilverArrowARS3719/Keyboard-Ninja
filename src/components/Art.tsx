import type { AvatarStyle } from '../game/shop'

export function Shuriken({ size = 20, spin = false }: { size?: number; spin?: boolean }) {
  return (
    <svg className={spin ? 'spin' : ''} width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ flex: 'none' }}>
      <path fill="currentColor" d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" />
      <circle cx="12" cy="12" r="2.4" fill="var(--bg)" />
    </svg>
  )
}

export function Ninja({ color, size = 64, style = 'classic' }: { color: string; size?: number; style?: AvatarStyle }) {
  const eyes = (y = 33, c = '#111') => <><circle cx="24" cy={y} r="2.6" fill={c} /><circle cx="40" cy={y} r="2.6" fill={c} /></>
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden style={{ flex: 'none' }}>
      {style === 'kunoichi' && <path d="M46 20 Q64 24 58 52 Q52 36 44 30Z" fill="#15151a" />}
      {style === 'samurai' && <><path d="M8 30 Q32 -2 56 30 L56 22 Q32 -8 8 22Z" fill={color} /><path d="M32 -2 L26 14 L38 14Z" fill={color} /></>}
      <circle cx="32" cy="34" r="22" fill={style === 'shadow' ? '#0d0b14' : '#15151a'} stroke={style === 'shadow' ? color : '#333'} strokeWidth="2" />
      {style === 'classic' && <><rect x="12" y="26" width="40" height="12" rx="3" fill="#e8dcc0" /><rect x="10" y="20" width="44" height="7" rx="3" fill={color} /><path d="M54 22l8-6-2 9z" fill={color} />{eyes()}</>}
      {style === 'masked' && <><rect x="11" y="28" width="42" height="26" rx="10" fill={color} opacity=".9" /><rect x="14" y="27" width="36" height="9" rx="3" fill="#e8dcc0" />{eyes(31.5)}</>}
      {style === 'kunoichi' && <><rect x="12" y="26" width="40" height="11" rx="3" fill="#e8dcc0" /><path d="M10 20 Q32 12 54 20 L54 26 L10 26Z" fill={color} /><rect x="14" y="40" width="36" height="14" rx="7" fill={color} opacity=".85" />{eyes(31.5)}<path d="M20 28 L28 30 M44 28 L36 30" stroke="#111" strokeWidth="1.6" /></>}
      {style === 'oni' && <><path d="M14 18 L20 4 L26 18Z M50 18 L44 4 L38 18Z" fill="#e8dcc0" /><circle cx="32" cy="36" r="19" fill={color} /><path d="M18 30 Q24 24 30 31 M46 30 Q40 24 34 31" stroke="#111" strokeWidth="3" fill="none" /><circle cx="24" cy="34" r="2.6" fill="#ffd27a" /><circle cx="40" cy="34" r="2.6" fill="#ffd27a" /><path d="M20 46 Q32 54 44 46 L42 42 L38 47 L32 43 L26 47 L22 42Z" fill="#fff" /></>}
      {style === 'samurai' && <><rect x="12" y="30" width="40" height="22" rx="8" fill="#2a2a32" /><rect x="12" y="26" width="40" height="8" fill={color} />{eyes(30, '#ffd27a')}</>}
      {style === 'shadow' && <><path d="M14 30 Q32 20 50 30 L50 38 Q32 30 14 38Z" fill="#000" /><ellipse cx="24" cy="34" rx="4" ry="2.4" fill={color} /><ellipse cx="40" cy="34" rx="4" ry="2.4" fill={color} /></>}
    </svg>
  )
}

export function Petals() {
  return (
    <div className="petals" aria-hidden>
      {Array.from({ length: 30 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * 0.12}s`, animationDuration: `${2.2 + (i % 5) * 0.4}s` }} />
      ))}
    </div>
  )
}

/* The Legendary Keyboard Katana. Six parts, one forged every 5 scrolls:
   0 blade, 1 hamon temper line, 2 tsuba guard, 3 silk-wrapped handle, 4 lacquered scabbard, 5 awakening glow. */
export function Katana({ parts = [true, true, true, true, true, true], width = 640 }: { parts?: boolean[]; width?: number }) {
  const p = (i: number) => (parts[i] ? {} : { opacity: 0.1, filter: 'grayscale(1) brightness(1.6)' })
  const spine = 'M318 118 Q640 98 948 66'
  return (
    <svg width={width} viewBox="0 0 1000 250" aria-label="Legendary Keyboard Katana" style={{ maxWidth: '100%', height: 'auto' }}>
      <defs>
        <linearGradient id="kSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d6573" /><stop offset=".35" stopColor="#e9eef6" /><stop offset=".55" stopColor="#b5bfcd" /><stop offset="1" stopColor="#f7faff" /></linearGradient>
        <linearGradient id="kGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0b8" /><stop offset=".5" stopColor="#d9a441" /><stop offset="1" stopColor="#7a5414" /></linearGradient>
        <linearGradient id="kLacq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a1216" /><stop offset=".3" stopColor="#140608" /><stop offset=".7" stopColor="#0a0304" /><stop offset="1" stopColor="#2a0c10" /></linearGradient>
        <pattern id="kIto" width="26" height="40" patternUnits="userSpaceOnUse"><rect width="26" height="40" fill="#efe6d4" /><path d="M0 0 L13 20 L0 40 M26 0 L13 20 L26 40" stroke="#8e1a1a" strokeWidth="11" /><path d="M0 0 L13 20 L0 40 M26 0 L13 20 L26 40" stroke="#b8262a" strokeWidth="5" /></pattern>
        <radialGradient id="kAura"><stop offset="0" stopColor="#ffcf6a" stopOpacity=".7" /><stop offset=".6" stopColor="#ff7a2a" stopOpacity=".15" /><stop offset="1" stopColor="#ff7a2a" stopOpacity="0" /></radialGradient>
        <filter id="kBlur"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <g style={p(5)}><ellipse cx="560" cy="120" rx="520" ry="130" fill="url(#kAura)" className="pulse" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <circle key={i} className="ember" style={{ animationDelay: `${i * -0.6}s` }} cx={380 + i * 75} cy={100 - (i % 3) * 10} r={2.5} fill="#ffd27a" />)}</g>
      <g style={p(4)}>
        <path d="M330 196 Q650 176 985 146 L990 166 Q652 198 332 218Z" fill="url(#kLacq)" />
        <path d="M335 199 Q650 180 980 150" stroke="#fff" strokeOpacity=".25" strokeWidth="2" fill="none" />
        <path d="M330 194 L352 192 L354 220 L332 222Z" fill="url(#kGold)" /><path d="M978 144 L994 142 L998 166 L984 168Z" fill="url(#kGold)" />
        <path d="M420 192 q-10 30 10 44 q30 10 40 -12" stroke="#b8262a" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
      <g style={p(0)}>
        <path d={`${spine} Q972 62 980 74 Q640 136 318 146Z`} fill="url(#kSteel)" />
        <path d={spine} stroke="#ffffff" strokeWidth="2" fill="none" opacity=".9" />
        <path d="M330 124 Q640 106 944 74" stroke="#7a8494" strokeWidth="1.5" fill="none" opacity=".7" />
        <path d="M300 112 L322 112 L322 150 L300 150Z" fill="url(#kGold)" />
      </g>
      <g style={p(1)}>
        <path d="M330 136 q18 -8 32 0 t32 -1 t32 0 t32 -2 t32 0 t32 -2 t32 -1 t32 -3 t32 -1 t32 -3 t32 -2 t32 -3 t32 -3 t32 -3 t30 -4 t30 -4 t30 -5 t20 -4" stroke="#ffffff" strokeWidth="7" fill="none" opacity=".5" filter="url(#kBlur)" />
        <path d="M330 136 q18 -8 32 0 t32 -1 t32 0 t32 -2 t32 0 t32 -2 t32 -1 t32 -3 t32 -1 t32 -3 t32 -2 t32 -3 t32 -3 t32 -3 t30 -4 t30 -4 t30 -5 t20 -4" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity=".9" />
      </g>
      <g style={p(2)}>
        <ellipse cx="286" cy="130" rx="15" ry="62" fill="#1a1614" stroke="url(#kGold)" strokeWidth="5" />
        <ellipse cx="286" cy="130" rx="8" ry="40" fill="none" stroke="#d9a441" strokeWidth="2" opacity=".7" />
        <path d="M286 98 l5 22 l18 10 l-18 10 l-5 22 l-5 -22 l-18 -10 l18 -10z" fill="url(#kGold)" />
        <rect x="294" y="104" width="6" height="52" rx="2" fill="url(#kGold)" />
      </g>
      <g style={p(3)}>
        <path d="M70 116 Q170 112 270 112 L270 150 Q170 150 72 152Z" fill="url(#kIto)" />
        <path d="M70 116 Q170 112 270 112 L270 150 Q170 150 72 152Z" fill="none" stroke="#3a0a0a" strokeWidth="2" />
        <path d="M248 110 L272 110 L272 152 L248 152Z" fill="url(#kGold)" />
        <path d="M46 114 Q40 134 46 154 L74 154 L74 114Z" fill="url(#kGold)" />
        <path d="M140 122 q14 -10 28 0 q-6 10 -14 6 q-8 4 -14 -6z" fill="url(#kGold)" />
      </g>
    </svg>
  )
}
