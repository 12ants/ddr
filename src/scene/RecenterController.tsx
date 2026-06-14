import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'

import { localToGeo } from '../geo/coordinates'
import { shiftForNewOrigin, shouldRecenter } from '../geo/recenter'
import { useGameStore } from '../game/store'
import type { SceneBody } from './runtime'

export default function RecenterController({
  vehicleRef,
  playerRef,
}: {
  vehicleRef: RefObject<SceneBody | null>
  playerRef: RefObject<SceneBody | null>
}) {
  useFrame(({ camera }) => {
    const state = useGameStore.getState()
    if (state.mode === 'interior') return
    const activeBody =
      state.mode === 'driving' ? vehicleRef.current : playerRef.current
    if (!activeBody) return
    const position = activeBody.translation()
    if (!shouldRecenter({ x: position.x, z: position.z })) return

    const nextOrigin = localToGeo({ x: position.x, z: position.z }, state.origin)
    const shift = shiftForNewOrigin(state.origin, nextOrigin)
    for (const body of [vehicleRef.current, playerRef.current]) {
      if (!body) continue
      const current = body.translation()
      body.setTranslation(
        { x: current.x + shift.x, y: current.y, z: current.z + shift.z },
        true,
      )
    }
    camera.position.x += shift.x
    camera.position.z += shift.z
    state.setOrigin(nextOrigin)
    state.setLocation(nextOrigin)
  })

  return null
}
