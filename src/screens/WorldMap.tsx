import type { G } from '../App'
import { SCROLLS } from '../data/levels'
import { Scene } from '../components/Scenes'
import { highestUnlocked } from '../game/store'

export default function WorldMap({ g }: { g: G }) {
  const hi = highestUnlocked(g.save)
  const cur = Math.ceil(hi / 20)
  const rows = Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, c) => r * 5 + c + 1))
  return (
    <main className="screen world">
      <header className="bar"><button className="btn small" onClick={() => g.go({ name: 'home' })}>← Home</button><h2>The Ninja World</h2><span /></header>
      <p className="sub">Thirty scrolls. Follow the trail from the Dojo Gate to the Mount of Legends.</p>
      <div className="snake">
        {rows.map((row, r) => (
          <div key={r} className={`srow ${r % 2 ? 'rev' : ''}`}>
            {row.map(n => {
              const open = n === 1 || !!g.save.cleared[(n - 1) * 20]
              const done = Array.from({ length: 20 }, (_, i) => n * 20 - 19 + i).filter(id => g.save.cleared[id]).length
              return (
                <button key={n} disabled={!open} className={`wcard ${n === cur ? 'now' : ''} ${done === 20 ? 'done' : ''}`} onClick={() => g.go({ name: 'map', scroll: n })}>
                  <div className="thumb"><Scene n={n} still /></div>
                  <b>{n}. {SCROLLS[n - 1].name}</b>
                  <small>{open ? `${done}/20 cleared` : '🔒 locked'}</small>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </main>
  )
}
