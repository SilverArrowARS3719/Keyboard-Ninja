export type AvatarStyle = 'classic' | 'masked' | 'oni' | 'samurai' | 'kunoichi' | 'shadow'
export type Item = { id: string; kind: 'theme' | 'caret' | 'avatar' | 'bg'; name: string; price: number; color?: string; style?: AvatarStyle }
export const ITEMS: Item[] = [
  { id: 'theme-ink', kind: 'theme', name: 'Crimson Ink', price: 0, color: '#c8321e' },
  { id: 'theme-moon', kind: 'theme', name: 'Blood Moon', price: 300, color: '#ff4d3d' },
  { id: 'theme-bamboo', kind: 'theme', name: 'Bamboo', price: 500, color: '#7fbf6a' },
  { id: 'theme-sakura', kind: 'theme', name: 'Sakura', price: 800, color: '#f2a1c0' },
  { id: 'theme-gold', kind: 'theme', name: 'Golden Shogun', price: 1500, color: '#e6b84a' },
  { id: 'theme-frost', kind: 'theme', name: 'Frost', price: 2500, color: '#7fc8f0' },
  { id: 'bg-petal', kind: 'bg', name: 'Falling Petals', price: 0 },
  { id: 'bg-ember', kind: 'bg', name: 'Rising Embers', price: 200 },
  { id: 'bg-firefly', kind: 'bg', name: 'Fireflies', price: 300 },
  { id: 'bg-snow', kind: 'bg', name: 'Snowfall', price: 400 },
  { id: 'bg-rain', kind: 'bg', name: 'Night Rain', price: 400 },
  { id: 'bg-leaf', kind: 'bg', name: 'Autumn Leaves', price: 500 },
  { id: 'caret-line', kind: 'caret', name: 'Line', price: 0 },
  { id: 'caret-block', kind: 'caret', name: 'Block', price: 200 },
  { id: 'caret-under', kind: 'caret', name: 'Kunai Underline', price: 400 },
  { id: 'avatar-red', kind: 'avatar', name: 'Red Headband', price: 0, color: '#c8321e', style: 'classic' },
  { id: 'avatar-blue', kind: 'avatar', name: 'Blue Headband', price: 250, color: '#3b7dd8', style: 'classic' },
  { id: 'avatar-mask', kind: 'avatar', name: 'Night Mask', price: 500, color: '#c8321e', style: 'masked' },
  { id: 'avatar-kunoichi', kind: 'avatar', name: 'Kunoichi', price: 700, color: '#f2a1c0', style: 'kunoichi' },
  { id: 'avatar-oni', kind: 'avatar', name: 'Oni Mask', price: 1200, color: '#d23a2a', style: 'oni' },
  { id: 'avatar-samurai', kind: 'avatar', name: 'Samurai Helm', price: 1600, color: '#e6b84a', style: 'samurai' },
  { id: 'avatar-shadow', kind: 'avatar', name: 'Shadow Wraith', price: 2200, color: '#9b6bd8', style: 'shadow' },
]
export const avatarOf = (id: string) => ITEMS.find(i => i.id === id) ?? ITEMS.find(i => i.id === 'avatar-red')!
