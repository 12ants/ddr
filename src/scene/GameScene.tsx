import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'

import { useGameStore } from '../game/store'
import GameplayBubble from './GameplayBubble'

export default function GameScene() {
  const travelRevision = useGameStore((state) => state.travelRevision)
  return (
    <Canvas
      className="game-scene"
      data-testid="game-scene"
      shadows
      camera={{ position: [0, 8, 14], fov: 55 }}
    >
      <color attach="background" args={['#91b5c8']} />
      <ambientLight intensity={0.7} />
      <directionalLight castShadow position={[80, 120, 40]} intensity={2.2} />
      <Physics gravity={[0, -20, 0]}>
        <GameplayBubble key={travelRevision} />
      </Physics>
    </Canvas>
  )
}
