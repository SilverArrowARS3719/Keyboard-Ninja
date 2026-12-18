import type { G } from '../App'
import { ACHIEVEMENTS } from '../game/achievements'
import KatanaPath from '../components/KatanaPath'

export default function Stats({ g }: { g: G }) {
  const s = g.save, t = s.totals, h = s.history
  const max = Math.max(60, ...h)
  const pts = h.map((w, i) => `${h.length > 1 ? (i / (h.length - 1)) * 300 : 150},${100 - (w / max) * 95}`).join(' ')
  const won = !!s.cleared[600]
  return (
    <main className="screen shop">
      <header className="bar"><button className="btn small" onClick={() => g.go({ name: 'home' })}>← Home</button><h2>Stats & Honors</h2><span /></header>
      {won && <div className="card"><h2 className="win">You are the Shadow Emperor</h2><p>All 600 levels cleared. The scrolls are complete.</p></div>}
      <div className="hud"><span>{Object.keys(s.cleared).length}<small>/600 levels</small></span><span>{t.bestWpm}<small> best wpm</small></span><span>{t.bossWins}<small>/30 bosses</small></span><span>{t.chars}<small> chars</small></span><span>{Math.round(t.seconds / 60)}<small> min</small></span></div>
      <h3>Recent WPM</h3>
      {h.length ? <svg viewBox="0 0 300 100" className="chart"><polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={pts} /></svg> : <p className="sub">Clear a level to see your progress.</p>}
      <h3>Honors ({s.achievements.length}/{ACHIEVEMENTS.length})</h3>
      <div className="grid">{ACHIEVEMENTS.map(a => { const on = s.achievements.includes(a.id); return <div key={a.id} className={`item ${on ? 'on' : 'locked'}`}><b>{on ? '🏆' : '🔒'} {a.name}</b><small>{a.desc}</small></div> })}</div>
      <KatanaPath g={g} />
      <button className="btn small danger" onClick={() => confirm('Erase ALL progress?') && g.reset()}>Reset progress</button>
    </main>
  )
}
