import { useEffect, useMemo, useRef } from 'react'

import { createFallbackStockholm } from '../geo/fallbackStockholm'
import { useGameStore } from '../game/store'
import FollowCamera from './FollowCamera'
import Interior from './Interior'
import Interactions from './Interactions'
import MissionInteractions from './MissionInteractions'
import Player from './Player'
import RecenterController from './RecenterController'
import type { SceneBody } from './runtime'
import Vehicle from './Vehicle'
import WorldGeometry from './WorldGeometry'

export default function GameplayBubble() {
  const origin = useGameStore((state) => state.origin)
  const mode = useGameStore((state) => state.mode)
  const worldFeatures = useGameStore((state) => state.worldFeatures)
  const vehicleRef = useRef<SceneBody | null>(null)
  const playerRef = useRef<SceneBody | null>(null)
  const streamed =
    worldFeatures.roads.length >= 8 && worldFeatures.buildings.length >= 12
  const features = useMemo(
    () => (streamed ? worldFeatures : createFallbackStockholm(origin)),
    [origin, streamed, worldFeatures],
  )

  useEffect(() => {
    if (!streamed && worldFeatures.roads.length === 0) {
      useGameStore.getState().setWorldFeatures(features)
    }
  }, [features, streamed, worldFeatures.roads.length])

  return (
    <group>
      {mode === 'interior' ? (
        <Interior playerRef={playerRef} />
      ) : (
        <>
          <WorldGeometry
            origin={origin}
            roads={features.roads}
            buildings={features.buildings}
          />
          <Vehicle bodyRef={vehicleRef} playerRef={playerRef} />
          <Interactions playerRef={playerRef} />
          <MissionInteractions vehicleRef={vehicleRef} playerRef={playerRef} />
        </>
      )}
      <Player bodyRef={playerRef} />
      <FollowCamera vehicleRef={vehicleRef} playerRef={playerRef} />
      <RecenterController vehicleRef={vehicleRef} playerRef={playerRef} />
    </group>
  )
}
