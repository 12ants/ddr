import { useEffect } from 'react'

import MapLibreWorld from './map/MapLibreWorld'
import GameScene from './scene/GameScene'
import { installGameDebug } from './game/debug'
import { useGameStore } from './game/store'
import GaragePanel from './ui/GaragePanel'
import GlobePanel from './ui/GlobePanel'
import Hud from './ui/Hud'
import MissionPanel from './ui/MissionPanel'
import SettingsPanel from './ui/SettingsPanel'
import './styles.css'

if (import.meta.env.DEV || import.meta.env.MODE === 'test') {
  installGameDebug()
}

export default function App() {
  useEffect(() => {
    useGameStore.getState().hydrateProgress()
  }, [])

  return (
    <main className="app-shell">
      <MapLibreWorld />
      <GameScene />
      <header className="brand">STOCKHOLM DRIVE</header>
      <Hud />
      <MissionPanel />
      <GaragePanel />
      <SettingsPanel />
      <GlobePanel />
    </main>
  )
}
