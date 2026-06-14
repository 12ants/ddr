import { useEffect, useRef } from 'react'
import { Map } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

import type { WorldFeatures } from '../geo/features'
import { normalizeMapFeatures } from '../geo/normalizeMapFeatures'
import { useGameStore } from '../game/store'
import { MAP_STYLE } from './mapStyle'

function stableFeaturesKey(features: WorldFeatures): string {
  return JSON.stringify({
    roads: [...features.roads].sort((left, right) =>
      left.id.localeCompare(right.id),
    ),
    buildings: [...features.buildings].sort((left, right) =>
      left.id.localeCompare(right.id),
    ),
  })
}

export default function MapLibreWorld() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<Map | null>(null)
  const location = useGameStore((state) => state.location)

  useEffect(() => {
    if (!containerRef.current) return

    const initialLocation = useGameStore.getState().location
    const map = new Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: [initialLocation.lng, initialLocation.lat],
      zoom: 15,
    })
    let lastFeaturesKey = ''

    mapRef.current = map
    map.keyboard.disable()

    const handleIdle = () => {
      try {
        const buildings = map.querySourceFeatures('openmaptiles', {
          sourceLayer: 'building',
        })
        const roads = map.querySourceFeatures('openmaptiles', {
          sourceLayer: 'transportation',
        })
        const worldFeatures = normalizeMapFeatures(buildings, roads)
        const featuresKey = stableFeaturesKey(worldFeatures)
        const state = useGameStore.getState()

        if (featuresKey !== lastFeaturesKey) {
          lastFeaturesKey = featuresKey
          state.setWorldFeatures(worldFeatures)
        }
        if (state.connectionStatus !== 'online') {
          state.setConnectionStatus('online')
        }
      } catch {
        useGameStore.getState().setConnectionStatus('offline')
      }
    }

    const handleError = () => {
      useGameStore.getState().setConnectionStatus('offline')
    }

    map.on('idle', handleIdle)
    map.on('error', handleError)

    return () => {
      map.off('idle', handleIdle)
      map.off('error', handleError)
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    mapRef.current?.setCenter([location.lng, location.lat])
  }, [location.lat, location.lng])

  return (
    <div
      ref={containerRef}
      className="minimap"
      data-testid="maplibre-world"
    />
  )
}
