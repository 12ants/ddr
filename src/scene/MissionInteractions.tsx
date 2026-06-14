import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'

import { geoToLocal } from '../geo/coordinates'
import { useControls } from '../game/controls'
import { missionTarget } from '../game/missions'
import { useGameStore } from '../game/store'
import type { SceneBody } from './runtime'

export default function MissionInteractions({
  vehicleRef,
  playerRef,
}: {
  vehicleRef: RefObject<SceneBody | null>
  playerRef: RefObject<SceneBody | null>
}) {
  const origin = useGameStore((state) => state.origin)
  const activeMission = useGameStore((state) => state.activeMission)
  const mode = useGameStore((state) => state.mode)
  const controls = useControls()
  const pressed = useRef(false)
  const target = useMemo(() => {
    const geographicTarget = activeMission ? missionTarget(activeMission) : null
    return geographicTarget ? geoToLocal(geographicTarget, origin) : null
  }, [activeMission, origin])

  useFrame(() => {
    if (!target) return
    const body = mode === 'driving' ? vehicleRef.current : playerRef.current
    if (!body) return
    const position = body.translation()
    const distance = Math.hypot(position.x - target.x, position.z - target.z)
    if (distance <= 7) {
      useGameStore.getState().setPrompt('Press F to complete mission step')
      if (controls.special && !pressed.current) {
        pressed.current = true
        useGameStore.getState().advanceActiveMission()
      }
    }
    if (!controls.special) pressed.current = false
  })

  if (!target) return null
  return (
    <group position={[target.x, 0.3, target.z]}>
      <mesh>
        <cylinderGeometry args={[1.8, 1.8, 0.2, 24]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={0.35}
          transparent
          opacity={0.8}
        />
      </mesh>
      <pointLight position={[0, 2, 0]} color="#fbbf24" intensity={3} distance={8} />
    </group>
  )
}
