import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'

import { useControls } from '../game/controls'
import { nearestInteraction } from '../game/interactions'
import { useGameStore } from '../game/store'
import InteractionMarkers, { createAuthoredPoints } from './markers'
import type { SceneBody } from './runtime'

export default function Interactions({
  playerRef,
}: {
  playerRef: RefObject<SceneBody | null>
}) {
  const origin = useGameStore((state) => state.origin)
  const mode = useGameStore((state) => state.mode)
  const explorationOnly = useGameStore((state) => state.explorationOnly)
  const points = useMemo(() => createAuthoredPoints(origin), [origin])
  const controls = useControls()
  const pressed = useRef(false)

  useFrame(() => {
    if (mode !== 'walking' || explorationOnly || !playerRef.current) return
    const position = playerRef.current.translation()
    const nearest = nearestInteraction(
      { x: position.x, z: position.z },
      points,
      3,
    )
    const state = useGameStore.getState()
    if (nearest) {
      state.setPrompt(`Press E to enter ${nearest.kind}`)
      if (controls.interact && !pressed.current) {
        pressed.current = true
        state.enterInterior(nearest.kind, { x: position.x, z: position.z })
      }
    }
    if (!controls.interact) pressed.current = false
  })

  if (explorationOnly) return null
  return <InteractionMarkers points={points} />
}
