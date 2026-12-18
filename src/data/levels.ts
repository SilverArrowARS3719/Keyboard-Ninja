import type { Level, Scroll } from './types'
import { SCROLL_NAMES } from './names'
import { COMMON, CONTR, HARD, MID } from './words'

export const SCROLLS: Scroll[] = SCROLL_NAMES.map(([name, boss]) => ({ name, boss }))

// Deterministic PRNG so level N always has the same paragraph.
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

// Monkeytype-style: random words, not themed. Complexity grows with the scroll number.
export function makeText(id: number): string {
  const sc = Math.ceil(id / 20), boss = id % 20 === 0
  const r = rng(((id * 7919 + 104729) % 2147483646) + 1)
  const pick = (a: string[]) => a[Math.floor(r() * a.length)]
  const n = boss ? 50 : 28 + Math.floor(r() * 5)
  const out: string[] = []
  let cap = sc >= 5, since = 0
  for (let i = 0; i < n; i++) {
    const x = r()
    let w = sc >= 16 && x < (sc - 15) * 0.02 ? pick(HARD) : x < 0.1 + sc * 0.008 ? pick(MID) : pick(COMMON)
    if (sc >= 11 && r() < 0.06) w = pick(CONTR)
    if (sc >= 11 && r() < 0.05) w = String(Math.floor(r() * (r() < 0.5 ? 100 : 9999)) + 1)
    if (cap) { w = w[0].toUpperCase() + w.slice(1); cap = false }
    since++
    if (i === n - 1) w += '.'
    else if (sc >= 5 && since >= 5 + Math.floor(r() * 6)) {
      const y = r()
      w += sc >= 17 && y < 0.15 ? '?' : sc >= 17 && y < 0.25 ? '!' : '.'
      cap = true; since = 0
    } else if (sc >= 5 && r() < 0.12) w += sc >= 17 && r() < 0.2 ? (r() < 0.5 ? ';' : ':') : ','
    out.push(w)
  }
  return out.join(' ')
}
export const LEVELS: Level[] = Array.from({ length: 600 }, (_, i) => ({
  id: i + 1, scroll: Math.floor(i / 20) + 1, index: (i % 20) + 1, text: makeText(i + 1), isBoss: i % 20 === 19,
}))
export const TOTAL = 600
