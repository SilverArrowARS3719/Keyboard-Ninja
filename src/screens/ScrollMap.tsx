import { useState } from 'react'
import type { G } from '../App'
import { LEVELS, SCROLLS } from '../data/levels'
import { Particles, PARTICLE, Scene } from '../components/Scenes'
import { highestUnlocked, isUnlocked } from '../game/store'

// Board-game trail across the whole screen: 1-7 left→right, 8-14 back right→left, 15-20 climbing to the boss.
const LANES = [{ y: 80, from: 9, to: 91, n: 7 }, { y: 53, from: 91, to: 9, n: 7 }, { y: 26, from: 9, to: 84, n: 6 }]
const POS = LANES.flatMap(l => Array.from({ length: l.n }, (_, i) => ({ x: l.from + ((l.to - l.from) * i) / (l.n - 1), y: l.y + Math.sin(i * 1.9 + l.y) * 3.2 })))
POS[19] = { x: 88, y: 19 }
const TRAIL = POS.reduce((d, p, i) => {
  if (!i) return `M${p.x} ${p.y}`
  const q = POS[i - 1]
  if (Math.abs(p.y - q.y) > 12) { const side = p.x > 50 ? 6 : -6; return `${d} C${q.x + side} ${q.y} ${p.x + side} ${p.y} ${p.x} ${p.y}` }
  const m = (q.x + p.x) / 2
  return `${d} C${m} ${q.y} ${m} ${p.y} ${p.x} ${p.y}`
}, '')

export default function ScrollMap({ g, scroll }: { g: G; scroll?: number }) {
  const hi = highestUnlocked(g.save)
  const [sc, setSc] = useState(scroll ?? Math.ceil(hi / 20))
  const s = SCROLLS[sc - 1]
  const levels = LEVELS.filter(l => l.scroll === sc)
  const open = sc === 1 || !!g.save.cleared[(sc - 1) * 20]
  const done = levels.filter(l => g.save.cleared[l.id]).length
  return (
    <main className="fullmap">
      <Scene n={sc} />
      <Particles kind={PARTICLE[sc]} />
      <svg className="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d={TRAIL} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="16" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        <path d={TRAIL} fill="none" stroke="#e9dcc0" strokeOpacity=".55" strokeWidth="10" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        <path d={TRAIL} fill="none" stroke="#5a3a22" strokeOpacity=".7" strokeWidth="2" strokeDasharray="2 10" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      </svg>
      <header className="maphead">
        <button className="btn small" onClick={() => g.go({ name: 'home' })}>← Home</button>
        <div className="scrolltitle">
          <button className="arrow" disabled={sc <= 1} onClick={() => setSc(sc - 1)} aria-label="Previous scroll">‹</button>
          <div><small>Scroll {sc} of 30</small><h1>{s.name}</h1><p>{open ? `${done}/20 cleared · Boss: ${s.boss}` : 'Sealed — defeat the previous boss'}</p></div>
          <button className="arrow" disabled={sc >= 30} onClick={() => setSc(sc + 1)} aria-label="Next scroll">›</button>
        </div>
        <button className="btn small" onClick={() => g.go({ name: 'world' })}>World Map</button>
      </header>
      {!open && <div className="seal">封 Sealed</div>}
      {levels.map((l, i) => {
        const rec = g.save.cleared[l.id], ok = isUnlocked(g.save, l.id), p = POS[i]
        return (
          <button key={l.id} disabled={!ok} style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className={`node ${rec ? 'done' : ''} ${l.isBoss ? 'boss' : ''} ${l.id === hi ? 'now' : ''}`}
            onClick={() => g.go({ name: 'level', id: l.id })} aria-label={`Level ${l.id}`}>
            <b>{l.isBoss ? '鬼' : l.index}</b>
            <small>{rec ? '★'.repeat(rec.stars) : ok ? '' : '🔒'}</small>
            {l.isBoss && <em>{s.boss}</em>}
          </button>
        )
      })}
    </main>
  )
}
