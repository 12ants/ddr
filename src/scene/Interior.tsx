import { useEffect, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'

import { useControls } from '../game/controls'
import { useGameStore } from '../game/store'
import type { SceneBody } from './runtime'

const EXIT_POSITION = { x: 0, z: 4 }

export default function Interior({
  playerRef,
}: {
  playerRef: RefObject<SceneBody | null>
}) {
  const interiorKind = useGameStore((state) => state.interiorKind)
  const controls = useControls()
  const pressed = useRef(false)

  useEffect(() => {
    playerRef.current?.setTranslation({ x: 0, y: 1, z: 1 }, true)
  }, [interiorKind, playerRef])

  useFrame(() => {
    const player = playerRef.current?.translation()
    if (!player) return
    const nearExit =
      Math.hypot(player.x - EXIT_POSITION.x, player.z - EXIT_POSITION.z) <= 2
    const state = useGameStore.getState()
    state.setPrompt(nearExit ? 'Press E to exit building' : null)
    if (nearExit && controls.interact && !pressed.current) {
      pressed.current = true
      const returnPosition = state.returnPosition
      state.exitInterior()
      if (returnPosition) {
        playerRef.current?.setTranslation(
          { x: returnPosition.x, y: 1, z: returnPosition.z },
          true,
        )
      }
    }
    if (!controls.interact) pressed.current = false
  })

  if (!interiorKind) return null

  const wallColor =
    interiorKind === 'garage'
      ? '#64748b'
      : interiorKind === 'shop'
        ? '#d6b64b'
        : '#4b88a2'

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      {[
        [0, 2.5, -7, 14, 5, 0.3],
        [0, 2.5, 7, 14, 5, 0.3],
        [-7, 2.5, 0, 0.3, 5, 14],
        [7, 2.5, 0, 0.3, 5, 14],
      ].map(([x, y, z, width, height, depth], index) => (
        <mesh key={index} position={[x, y, z]} castShadow receiveShadow>
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial color={wallColor} />
        </mesh>
      ))}
      <mesh position={[0, 0.15, EXIT_POSITION.z]}>
        <cylinderGeometry args={[0.7, 0.7, 0.2, 16]} />
        <meshStandardMaterial color="#f59e0b" emissive="#7c2d12" />
      </mesh>
      <mesh position={[0, 0.75, -4]} castShadow>
        <boxGeometry args={[4, 1.5, 1]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <pointLight position={[0, 4, 0]} intensity={1.2} distance={18} />
    </group>
  )
}
