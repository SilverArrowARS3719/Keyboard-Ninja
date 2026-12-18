import { useLayoutEffect, useRef, useState } from 'react'

// Monkeytype-style: three lines visible, the text scrolls up a line once the caret reaches line 3.
export default function TypingArea({ text, typed, caret, lines = 3 }: { text: string; typed: string; caret: string; lines?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [shift, setShift] = useState(0)
  useLayoutEffect(() => {
    const el = box.current
    const cur = el?.querySelector<HTMLElement>('.cur') ?? el?.lastElementChild as HTMLElement | null
    if (!el || !cur) return
    const lh = parseFloat(getComputedStyle(el).lineHeight)
    setShift(Math.max(0, Math.floor(cur.offsetTop / lh) - 1) * lh)
  }, [typed.length, text])
  return (
    <div className="typewin" style={{ ['--lines' as string]: lines }}>
      <div ref={box} className={`typing ${caret}`} style={{ transform: `translateY(${-shift}px)` }}>
        {[...text].map((c, i) => {
          let cls = 'c'
          if (i < typed.length) cls += typed[i] === c ? ' ok' : ' bad'
          if (i === typed.length) cls += ' cur'
          return <span key={i} className={cls}>{c === ' ' && i < typed.length && typed[i] !== c ? '·' : c}</span>
        })}
      </div>
    </div>
  )
}
