import { useCallback, useEffect, useState } from 'react'

export type LevelRec = { stars: number; wpm: number; acc: number; score: number }
export type Save = {
  cleared: Record<number, LevelRec>
  shuriken: number
  owned: string[]
  equipped: { theme: string; caret: string; avatar: string; bg: string }
  muted: boolean
  history: number[]
  totals: { levels: number; chars: number; seconds: number; bestWpm: number; bossWins: number; fails: number }
  practiceBest: Record<string, number>
  achievements: string[]
}
const KEY = 'keyboard-ninja-v1'
const fresh = (): Save => ({
  cleared: {}, shuriken: 0, owned: ['theme-ink', 'caret-line', 'avatar-red', 'bg-petal'],
  equipped: { theme: 'theme-ink', caret: 'caret-line', avatar: 'avatar-red', bg: 'bg-petal' },
  muted: false, history: [],
  totals: { levels: 0, chars: 0, seconds: 0, bestWpm: 0, bossWins: 0, fails: 0 },
  practiceBest: {}, achievements: [],
})
const load = (): Save => {
  try { const p = JSON.parse(localStorage.getItem(KEY) || '{}'); return { ...fresh(), ...p, equipped: { ...fresh().equipped, ...p.equipped }, owned: [...new Set([...fresh().owned, ...(p.owned ?? [])])] } } catch { return fresh() }
}
export function useSave() {
  const [save, setSave] = useState<Save>(load)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(save)) }, [save])
  const update = useCallback((fn: (s: Save) => Save) => setSave(fn), [])
  const reset = useCallback(() => setSave(fresh()), [])
  return { save, update, reset }
}
export const isUnlocked = (s: Save, id: number) => id === 1 || !!s.cleared[id - 1]
export const scrollsCleared = (s: Save) => { let n = 0; while (n < 30 && s.cleared[(n + 1) * 20]) n++; return n }
export const highestUnlocked = (s: Save) => { let id = 1; while (s.cleared[id] && id < 600) id++; return id }
