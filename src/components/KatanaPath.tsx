import type { G } from '../App'
import { Katana } from './Art'
import { scrollsCleared } from '../game/store'

export const STAGES = [
  { at: 5, name: 'Tamahagane Blade', desc: 'The steel core is forged.' },
  { at: 10, name: 'Folded Edge', desc: 'The wavy hamon line appears.' },
  { at: 15, name: 'Golden Tsuba', desc: 'The guard that protects your hand.' },
  { at: 20, name: 'Silk Handle', desc: 'A grip wrapped in crimson silk.' },
  { at: 25, name: 'Black Saya', desc: 'The scabbard is lacquered.' },
  { at: 30, name: 'Legendary Awakening', desc: 'The blade glows. You are the Master Keyboarder.' },
]

export default function KatanaPath({ g }: { g: G }) {
  const n = scrollsCleared(g.save)
  const parts = STAGES.map(s => n >= s.at)
  const next = STAGES.find(s => n < s.at)
  return (
    <section className="katana">
      <h3>Path to the Legendary Katana</h3>
      <p className="sub">Defeat the boss of every scroll. Each 5 scrolls forges a new part of the blade.</p>
      <div className={`kview ${n >= 30 ? 'awake' : ''}`}><Katana parts={parts} width={760} /></div>
      {n >= 30 ? <h2 className="win">Master Keyboarder</h2> : <p className="sub">{n}/30 scrolls{next ? ` · next part: ${next.name} at scroll ${next.at}` : ''}</p>}
      <div className="kpath">
        {Array.from({ length: 30 }, (_, i) => {
          const stage = STAGES.find(s => s.at === i + 1)
          return <div key={i} className={`kdot ${i < n ? 'on' : ''} ${stage ? 'stage' : ''}`} title={`Scroll ${i + 1}`}></div>
        })}
      </div>
      <div className="stages">
        {STAGES.map((s, i) => <div key={i} className={`stage ${parts[i] ? 'on' : ''}`}><b>{parts[i] ? '✔' : '🔒'} {s.name}</b><small>Scroll {s.at} · {s.desc}</small></div>)}
      </div>
    </section>
  )
}
