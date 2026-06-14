import MapLibreWorld from './map/MapLibreWorld'
import GameScene from './scene/GameScene'
import './styles.css'

export default function App() {
  return (
    <main className="app-shell">
      <MapLibreWorld />
      <GameScene />
      <header className="brand">STOCKHOLM DRIVE</header>
    </main>
  )
}
