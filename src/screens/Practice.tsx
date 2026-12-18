import { useMemo, useState } from 'react'
import type { G } from '../App'
import TypingArea from '../components/TypingArea'
import { COMMON } from '../data/words'
import { useTyping, type Result } from '../game/useTyping'

const gen = (n: number) => Array.from({ length: n }, () => COMMON[Math.floor(Math.random() * COMMON.length)]).join(' ')

export default function Practice({ g }: { g: G }) {
  const [dur, setDur] = useState(30)
  const [round, setRound] = useState(0)
  const [res, setRes] = useState<Result | null>(null)
  const text = useMemo(() => gen(dur * 3), [dur, round])
  const onDone = (r: Result) => {
    setRes(r)
    g.update(s => ({ ...s, practiceBest: { ...s.practiceBest, [dur]: Math.max(s.practiceBest[dur] ?? 0, r.wpm) }, history: [...s.history, r.wpm].slice(-50),
      totals: { ...s.totals, bestWpm: Math.max(s.totals.bestWpm, r.wpm), chars: s.totals.chars + Math.round(r.seconds * r.wpm * 5 / 60), seconds: s.totals.seconds + r.seconds } }))
  }
  const t = useTyping(text, { timeLimit: dur, onDone, active: !res })
  const again = (d = dur) => { setRes(null); setDur(d); setRound(r => r + 1) }
  return (
    <main className="screen level">
      <header className="bar">
        <button className="btn small" onClick={() => g.go({ name: 'home' })}>← Home</button>
        <h2>Free Practice</h2>
        <span />
      </header>
      <div className="row">
        {[15, 30, 60].map(d => <button key={d} className={`btn small ${d === dur ? 'primary' : ''}`} onClick={() => again(d)}>{d}s <small>best {g.save.practiceBest[d] ?? '–'}</small></button>)}
      </div>
      <div className="hud"><span>{Math.max(0, Math.ceil(dur - t.elapsed))} <small>sec</small></span><span>{t.wpm} <small>wpm</small></span><span>{t.acc}% <small>acc</small></span></div>
      <TypingArea text={text} typed={t.typed} caret={g.save.equipped.caret} />
      <p className="hint">Start typing to begin · Tab restarts</p>
      {res && (
        <div className="overlay"><div className="card">
          <h2 className="win">{res.wpm} WPM</h2>
          <p>{res.acc}% accuracy · best {g.save.practiceBest[dur] ?? res.wpm} wpm</p>
          <div className="row"><button className="btn primary" onClick={() => again()}>Again</button><button className="btn" onClick={() => g.go({ name: 'home' })}>Home</button></div>
        </div></div>
      )}
    </main>
  )
}
