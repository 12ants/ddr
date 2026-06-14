import { useEffect, useRef } from 'react'
import { Map, type GeoJSONSource } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

import type { WorldFeatures } from '../geo/features'
import { normalizeMapFeatures } from '../geo/normalizeMapFeatures'
import { useGameStore } from '../game/store'
import { missionTarget } from '../game/missions'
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
  const activeMission = useGameStore((state) => state.activeMission)
  const mapRetryRevision = useGameStore((state) => state.mapRetryRevision)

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

        if (
          featuresKey !== lastFeaturesKey &&
          (worldFeatures.roads.length > 0 || worldFeatures.buildings.length > 0)
        ) {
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

  useEffect(() => {
    const map = mapRef.current
    if (!map || !activeMission || !map.isStyleLoaded()) return
    const target = missionTarget(activeMission)
    const coordinates = target
      ? [
          [location.lng, location.lat],
          [target.lng, target.lat],
        ]
      : []
    const data = {
      type: 'Feature' as const,
      properties: {},
      geometry: { type: 'LineString' as const, coordinates },
    }
    const source = map.getSource('mission-route')
    if (source) {
      const routeSource = source as GeoJSONSource
      routeSource.setData(data)
      return
    }
    map.addSource('mission-route', { type: 'geojson', data })
    map.addLayer({
      id: 'mission-route',
      type: 'line',
      source: 'mission-route',
      paint: { 'line-color': '#f59e0b', 'line-width': 5 },
    })
  }, [activeMission, location.lat, location.lng])

  useEffect(() => {
    if (mapRetryRevision === 0) return
    const map = mapRef.current
    if (!map) return
    map.setCenter([location.lng, location.lat])
    map.triggerRepaint()
  }, [location.lat, location.lng, mapRetryRevision])

  return (
    <div
      ref={containerRef}
      className="minimap"
      data-testid="minimap"
    />
  )
}
