import MapLibreWorld from './map/MapLibreWorld'
import GameScene from './scene/GameScene'
import Hud from './ui/Hud'
import MissionPanel from './ui/MissionPanel'
import './styles.css'

export default function App() {
  return (
    <main className="app-shell">
      <MapLibreWorld />
      <GameScene />
      <header className="brand">STOCKHOLM DRIVE</header>
      <Hud />
      <MissionPanel />
    </main>
  )
}
