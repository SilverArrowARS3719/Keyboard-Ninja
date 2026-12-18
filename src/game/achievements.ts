import type { Save } from './store'
import { scrollsCleared } from './store'
export type Ach = { id: string; name: string; desc: string; test: (s: Save) => boolean }
const n = (s: Save) => Object.keys(s.cleared).length
export const ACHIEVEMENTS: Ach[] = [
  { id: 'first', name: 'First Blood', desc: 'Clear your first level', test: s => n(s) >= 1 },
  { id: 'l20', name: 'Apprentice', desc: 'Clear 20 levels', test: s => n(s) >= 20 },
  { id: 'l100', name: 'Seasoned Blade', desc: 'Clear 100 levels', test: s => n(s) >= 100 },
  { id: 'l300', name: 'Half-Way Legend', desc: 'Clear 300 levels', test: s => n(s) >= 300 },
  { id: 'l600', name: 'Shadow Emperor', desc: 'Clear all 600 levels', test: s => n(s) >= 600 },
  { id: 'w40', name: 'Swift Hands', desc: 'Reach 40 WPM', test: s => s.totals.bestWpm >= 40 },
  { id: 'w70', name: 'Wind Step', desc: 'Reach 70 WPM', test: s => s.totals.bestWpm >= 70 },
  { id: 'w100', name: 'Lightning Fingers', desc: 'Reach 100 WPM', test: s => s.totals.bestWpm >= 100 },
  { id: 'boss1', name: 'Boss Slayer', desc: 'Defeat a boss', test: s => s.totals.bossWins >= 1 },
  { id: 'boss10', name: 'Demon Hunter', desc: 'Defeat 10 bosses', test: s => s.totals.bossWins >= 10 },
  { id: 'scroll1', name: 'Scroll Keeper', desc: 'Finish a full scroll', test: s => scrollsCleared(s) >= 1 },
  { id: 'scroll10', name: 'Jonin Path', desc: 'Finish 10 scrolls', test: s => scrollsCleared(s) >= 10 },
  { id: 'scroll30', name: 'Master of Scrolls', desc: 'Finish 30 scrolls', test: s => scrollsCleared(s) >= 30 },
  { id: 'stars', name: 'Three Stars', desc: 'Earn 3 stars on a level', test: s => Object.values(s.cleared).some(r => r.stars === 3) },
  { id: 'perfect', name: 'Flawless', desc: '100% accuracy on a level', test: s => Object.values(s.cleared).some(r => r.acc === 100) },
  { id: 'rich', name: 'Shuriken Hoard', desc: 'Hold 1000 shuriken', test: s => s.shuriken >= 1000 },
  { id: 'shop', name: 'Fashionable Ninja', desc: 'Buy something in the shop', test: s => s.owned.length > 3 },
  { id: 'chars', name: 'Ten Thousand Strokes', desc: 'Type 10,000 characters', test: s => s.totals.chars >= 10000 },
  { id: 'prac', name: 'Training Day', desc: 'Finish a practice run', test: s => Object.keys(s.practiceBest).length > 0 },
  { id: 'fail', name: 'Learn From Failure', desc: 'Fail a level and try again', test: s => s.totals.fails >= 1 },
]
