import type { G } from '../App'
import { Ninja, Shuriken } from '../components/Art'
import { ITEMS, type Item } from '../game/shop'

export default function Shop({ g }: { g: G }) {
  const s = g.save
  const act = (it: Item) => g.update(x => {
    if (!x.owned.includes(it.id)) {
      if (x.shuriken < it.price) return x
      x = { ...x, shuriken: x.shuriken - it.price, owned: [...x.owned, it.id] }
    }
    return { ...x, equipped: { ...x.equipped, [it.kind]: it.id } }
  })
  const group = (kind: Item['kind'], title: string) => (
    <section>
      <h3>{title}</h3>
      <div className="grid">
        {ITEMS.filter(i => i.kind === kind).map(it => {
          const owned = s.owned.includes(it.id), on = s.equipped[kind] === it.id
          return (
            <div key={it.id} className={`item ${on ? 'on' : ''}`}>
              {kind === 'avatar' ? <Ninja color={it.color!} style={it.style} size={56} /> : kind === 'theme' ? <i className="swatch" style={{ background: it.color }} /> : kind === 'bg' ? <i className={`swatch bgsw ${it.id}`} /> : <span className={`typing ${it.id}`}><span className="c cur">a</span></span>}
              <b>{it.name}</b>
              <button className="btn small" disabled={!owned && s.shuriken < it.price} onClick={() => act(it)}>
                {on ? 'Equipped' : owned ? 'Equip' : <><Shuriken size={12} /> {it.price}</>}
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )
  return (
    <main className="screen shop">
      <header className="bar"><button className="btn small" onClick={() => g.go({ name: 'home' })}>← Home</button><h2>Shuriken Shop</h2><span className="gold"><Shuriken size={14} /> {s.shuriken}</span></header>
      {group('theme', 'Themes')}{group('bg', 'Backdrops')}{group('caret', 'Caret styles')}{group('avatar', 'Headbands')}
    </main>
  )
}
