export const PASS_ACC = 90
export const accuracy = (correctKeys: number, totalKeys: number) =>
  totalKeys ? Math.round((correctKeys / totalKeys) * 1000) / 10 : 100
export const passed = (acc: number, completed: boolean) => completed && acc >= PASS_ACC
export const starsFor = (wpm: number) => (wpm >= 70 ? 3 : wpm >= 50 ? 2 : 1)
export const comboMult = (combo: number) => Math.min(3, 1 + Math.floor(combo / 25))
export const wpmBonus = (wpm: number, chars: number) => Math.floor(wpm * (chars / 50))
// Boss gets 0.5s per char (~24 WPM floor)
export const bossTime = (chars: number) => Math.ceil(chars * 0.5)
export const RANKS = ['Novice', 'Genin', 'Chunin', 'Jonin', 'Shadow Master']
export const rankFor = (scrollsCleared: number) =>
  scrollsCleared >= 30 ? RANKS[4] : RANKS[Math.min(3, Math.floor(scrollsCleared / 8))]
