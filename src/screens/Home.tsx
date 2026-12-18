import type { G } from '../App'
import { Katana, Ninja, Shuriken } from '../components/Art'
import { HomeScene } from '../components/Scenes'
import { avatarOf } from '../game/shop'
import { highestUnlocked, scrollsCleared } from '../game/store'
import { rankFor } from '../game/scoring'
import { SCROLLS } from '../data/levels'

export default function Home({ g }: { g: G }) {
  const s = g.save, av = avatarOf(s.equipped.avatar)
  const next = highestUnlocked(s), done = Object.keys(s.cleared).length, sc = scrollsCleared(s)
  const cur = SCROLLS[Math.ceil(next / 20) - 1]
  return (
    <main className="homewrap">
      <HomeScene />
      <section className="homepanel">
        <div className="brand">
          <span className="kanji">忍</span>
          <div><h1 className="logo">Keyboard Ninja</h1><p className="tag">Type true. Strike fast. Master the thirty scrolls.</p></div>
        </div>
        <div className="profile">
          <Ninja color={av.color!} style={av.style} size={68} />
          <div>
            <b>{sc >= 30 ? 'Master Keyboarder' : rankFor(sc)}</b>
            <small>{done}/600 levels · {sc}/30 scrolls</small>
            <div className="prog"><i style={{ width: `${(done / 600) * 100}%` }} /></div>
          </div>
          <span className="coins"><Shuriken size={15} /> {s.shuriken}</span>
        </div>
        <button className="cta" onClick={() => g.go({ name: 'level', id: next })}>
          <span>{done ? 'Continue' : 'Begin training'}</span><small>Level {next} · {cur.name}</small>
        </button>
        <nav className="menu">
          <button onClick={() => g.go({ name: 'map', scroll: Math.ceil(next / 20) })}><b>Scroll Map</b><small>{cur.name}</small></button>
          <button onClick={() => g.go({ name: 'world' })}><b>World</b><small>All 30 scrolls</small></button>
          <button onClick={() => g.go({ name: 'practice' })}><b>Practice</b><small>15 · 30 · 60s</small></button>
          <button onClick={() => g.go({ name: 'shop' })}><b>Shop</b><small>Themes & ninjas</small></button>
          <button className="wide" onClick={() => g.go({ name: 'stats' })}><b>Stats, Honors & the Legendary Katana</b><small>{sc}/30 scrolls toward the blade</small></button>
        </nav>
        {sc >= 30 && <div className="heldkatana"><Katana width={420} /></div>}
      </section>
    </main>
  )
}
