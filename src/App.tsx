import { useEffect, useState } from 'react'
import { useSave, type Save } from './game/store'
import { setMuted } from './game/sound'
import Home from './screens/Home'
import ScrollMap from './screens/ScrollMap'
import LevelScreen from './screens/LevelScreen'
import Practice from './screens/Practice'
import Shop from './screens/Shop'
import Stats from './screens/Stats'
import WorldMap from './screens/WorldMap'
import { Particles } from './components/Scenes'

const BG: Record<string, string> = { 'bg-petal': 'petal', 'bg-ember': 'ember', 'bg-firefly': 'firefly', 'bg-snow': 'snow', 'bg-rain': 'rain', 'bg-leaf': 'leaf' }

export type Screen = { name: 'home' } | { name: 'map'; scroll?: number } | { name: 'world' } | { name: 'level'; id: number } | { name: 'practice' } | { name: 'shop' } | { name: 'stats' }
export type G = { save: Save; update: (fn: (s: Save) => Save) => void; reset: () => void; go: (s: Screen) => void }

export default function App() {
  const { save, update, reset } = useSave()
  const [screen, go] = useState<Screen>({ name: 'home' })
  const [wipe, setWipe] = useState(0)
  const nav = (s: Screen) => { setWipe(w => w + 1); setTimeout(() => go(s), 140) }
  const g: G = { save, update, reset, go: nav }
  useEffect(() => { setMuted(save.muted) }, [save.muted])
  useEffect(() => {
    document.documentElement.dataset.theme = save.equipped.theme
  }, [save.equipped.theme])
  return (
    <>
      {wipe > 0 && <div key={wipe} className="wipe" />}
      {(screen.name === 'home' || screen.name === 'shop' || screen.name === 'stats' || screen.name === 'practice' || screen.name === 'world') && <Particles kind={BG[save.equipped.bg]} />}
      {screen.name === 'home' && <Home g={g} />}
      {screen.name === 'world' && <WorldMap g={g} />}
      {screen.name === 'map' && <ScrollMap g={g} scroll={screen.scroll} />}
      {screen.name === 'level' && <LevelScreen g={g} id={screen.id} />}
      {screen.name === 'practice' && <Practice g={g} />}
      {screen.name === 'shop' && <Shop g={g} />}
      {screen.name === 'stats' && <Stats g={g} />}
    </>
  )
}
