import { useCallback, useEffect, useRef, useState } from 'react'
import { accuracy, comboMult } from './scoring'
import { sfx } from './sound'

export type Result = { wpm: number; acc: number; seconds: number; completed: boolean; timedOut: boolean; points: number; chars: number }

// Typing engine: window keydown, backspace-able; finishes when the text length is reached (or time runs out).
export function useTyping(text: string, opts: { timeLimit?: number; onDone: (r: Result) => void; active?: boolean }) {
  const [typed, setTyped] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [points, setPoints] = useState(0)
  const [runKey, setRunKey] = useState(0)
  const r = useRef({ typed: '', total: 0, correct: 0, combo: 0, points: 0, start: 0, done: false })
  const optsRef = useRef(opts); optsRef.current = opts

  const reset = useCallback(() => {
    r.current = { typed: '', total: 0, correct: 0, combo: 0, points: 0, start: 0, done: false }
    setTyped(''); setElapsed(0); setPoints(0); setRunKey(k => k + 1)
  }, [])
  useEffect(reset, [text, reset])

  const finish = useCallback((timedOut: boolean) => {
    const s = r.current
    if (s.done) return
    s.done = true
    const secs = Math.max(0.5, (performance.now() - s.start) / 1000)
    const matched = [...s.typed].filter((c, i) => c === text[i]).length
    const acc = accuracy(matched, s.total)
    const wpm = Math.round(matched / 5 / (secs / 60))
    optsRef.current.onDone({ wpm, acc, seconds: secs, completed: s.typed.length >= text.length, timedOut, points: s.points, chars: text.length })
  }, [text])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = r.current
      if (s.done || optsRef.current.active === false) return
      if (e.metaKey || e.ctrlKey) return
      if (e.key === 'Tab') { e.preventDefault(); reset(); return }
      if (e.key === 'Backspace') {
        e.preventDefault()
        if (!s.typed.length) return
        s.typed = e.altKey ? s.typed.replace(/\S*\s*$/, '') : s.typed.slice(0, -1)
        setTyped(s.typed); return
      }
      if (e.key.length !== 1) return
      e.preventDefault()
      if (!s.start) s.start = performance.now()
      if (s.typed.length >= text.length) return
      const ok = e.key === text[s.typed.length]
      s.total++
      if (ok) { s.correct++; s.combo++; s.points += comboMult(s.combo); e.key === ' ' ? sfx.space() : sfx.tick() }
      else { s.combo = 0; sfx.err() }
      s.typed += e.key
      setTyped(s.typed); setPoints(s.points)
      if (s.typed.length >= text.length) finish(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [text, finish, reset])

  useEffect(() => {
    const id = setInterval(() => {
      const s = r.current
      if (!s.start || s.done) return
      const e = (performance.now() - s.start) / 1000
      setElapsed(e)
      const lim = optsRef.current.timeLimit
      if (lim && e >= lim) finish(true)
    }, 100)
    return () => clearInterval(id)
  }, [finish, runKey])

  const matched = [...typed].filter((c, i) => c === text[i]).length
  const wpm = elapsed > 1 ? Math.round(matched / 5 / (elapsed / 60)) : 0
  return { typed, elapsed, points, wpm, matched, acc: accuracy(r.current.correct, r.current.total), reset }
}
