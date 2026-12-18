import { useState } from 'react'
import type { G } from '../App'
import { LEVELS, SCROLLS, TOTAL } from '../data/levels'
import { Petals, Shuriken } from '../components/Art'
import { Particles, PARTICLE, Scene } from '../components/Scenes'
import TypingArea from '../components/TypingArea'
import { useTyping, type Result } from '../game/useTyping'
import { bossTime, PASS_ACC, passed, starsFor, wpmBonus } from '../game/scoring'
import { ACHIEVEMENTS } from '../game/achievements'
import { sfx } from '../game/sound'
import { isUnlocked, type Save } from '../game/store'

type Out = Result & { pass: boolean; stars: number; award: number; newAch: string[] }

export function applyClear(s: Save, id: number, r: Result, isBoss: boolean) {
  const pass = passed(r.acc, r.completed && !r.timedOut)
  const stars = starsFor(r.wpm)
  const score = r.points + wpmBonus(r.wpm, r.chars)
  const prev = s.cleared[id]
  let award = 0
  let next: Save = { ...s, totals: { ...s.totals, seconds: s.totals.seconds + r.seconds, chars: s.totals.chars + r.chars } }
  if (!pass) { next.totals.fails++; return { next, pass, stars, award } }
  award = Math.max(0, score - (prev?.score ?? 0))
  next = {
    ...next, shuriken: s.shuriken + award,
    cleared: { ...s.cleared, [id]: { stars: Math.max(stars, prev?.stars ?? 0), wpm: Math.max(r.wpm, prev?.wpm ?? 0), acc: Math.max(r.acc, prev?.acc ?? 0), score: Math.max(score, prev?.score ?? 0) } },
    history: [...s.history, r.wpm].slice(-50),
    totals: { ...next.totals, levels: s.totals.levels + 1, bestWpm: Math.max(s.totals.bestWpm, r.wpm), bossWins: s.totals.bossWins + (isBoss && !prev ? 1 : 0) },
  }
  return { next, pass, stars, award }
}

export default function LevelScreen({ g, id }: { g: G; id: number }) {
  const lvl = LEVELS[id - 1]
  const [out, setOut] = useState<Out | null>(null)
  const unlocked = isUnlocked(g.save, id)
  const scroll = SCROLLS[lvl.scroll - 1]
  const limit = lvl.isBoss ? bossTime(lvl.text.length) : undefined

  const onDone = (r: Result) => {
    const { next, pass, stars, award } = applyClear(g.save, id, r, lvl.isBoss)
    const have = new Set(next.achievements)
    const newAch = pass ? ACHIEVEMENTS.filter(a => !have.has(a.id) && a.test(next)).map(a => a.id) : []
    next.achievements = [...next.achievements, ...newAch]
    g.update(() => next)
    pass ? (lvl.isBoss ? sfx.gong() : sfx.slash()) : sfx.fail()
    setOut({ ...r, pass, stars, award, newAch })
  }
  const t = useTyping(lvl.text, { timeLimit: limit, onDone, active: !out && unlocked })
  const retry = () => { setOut(null); t.reset() }
  const go = (nid: number) => { setOut(null); g.go({ name: 'level', id: nid }) }
  const hp = Math.max(0, 100 - (t.matched / lvl.text.length) * 100)

  if (!unlocked) return <main className="screen"><p>Locked.</p><button className="btn" onClick={() => g.go({ name: 'map' })}>Back</button></main>
  const shown = limit ? Math.max(0, Math.ceil(limit - t.elapsed)) : Math.floor(t.elapsed)
  return (
    <main className="screen level">
      <div className="bgscene blur"><Scene n={lvl.scroll} still /><Particles kind={PARTICLE[lvl.scroll]} /></div>
      <header className="bar">
        <button className="btn small ghost" onClick={() => g.go({ name: 'map', scroll: lvl.scroll })}>← {scroll.name}</button>
        <h2>Level {lvl.id} <small>· scroll {lvl.scroll} · {lvl.index}/20</small></h2>
        <button className="btn small ghost" aria-label="Toggle sound" onClick={() => g.update(s => ({ ...s, muted: !s.muted }))}>{g.save.muted ? '🔇' : '🔊'}</button>
      </header>
      <section className="arena">
        {lvl.isBoss && (
          <div className="bossbar"><span>鬼 {scroll.boss}</span><div className="hp"><i style={{ width: `${hp}%` }} /></div></div>
        )}
        <div className="live">
          <span className="big">{shown}<small>{limit ? 's left' : 's'}</small></span>
          <span>{t.wpm}<small>wpm</small></span>
          <span>{t.acc}<small>% acc</small></span>
          <span><Shuriken size={16} /> {t.points}</span>
        </div>
        <TypingArea text={lvl.text} typed={t.typed} caret={g.save.equipped.caret} />
        <div className="under">
          <button className="restart" onClick={() => t.reset()} aria-label="Restart level" title="Restart (Tab)">↻</button>
          <p className="hint"><kbd>tab</kbd> restart · backspace fixes typos · {PASS_ACC}% accuracy to pass</p>
        </div>
      </section>
      {out && (
        <div className="overlay">
          {out.pass && <Petals />}
          <div className="card">
            <h2 className={out.pass ? 'win' : 'lose'}>{out.pass ? (lvl.isBoss ? 'Boss Defeated' : 'Level Cleared') : out.timedOut ? 'Out of time' : 'Too many mistakes'}</h2>
            {out.pass && <div className="stars">{'★'.repeat(out.stars)}<span>{'★'.repeat(3 - out.stars)}</span></div>}
            <div className="resgrid"><div><b>{out.wpm}</b><small>wpm</small></div><div><b>{out.acc}%</b><small>accuracy</small></div><div><b>{out.seconds.toFixed(1)}s</b><small>time</small></div></div>
            {out.pass && <p className="gold"><Shuriken size={14} /> +{out.award}</p>}
            {out.newAch.map(a => <p key={a} className="gold">🏆 {ACHIEVEMENTS.find(x => x.id === a)!.name}</p>)}
            {!out.pass && <p className="sub">Finish the text with at least {PASS_ACC}% accuracy.</p>}
            <div className="row">
              <button className="btn" onClick={retry}>↻ Retry</button>
              {out.pass && id < TOTAL && <button className="btn primary" onClick={() => go(id + 1)}>Next Level →</button>}
              {out.pass && id === TOTAL && <button className="btn primary" onClick={() => g.go({ name: 'stats' })}>Claim the Legendary Katana</button>}
              <button className="btn" onClick={() => g.go({ name: 'map', scroll: lvl.scroll })}>Map</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
