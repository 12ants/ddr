import { useEffect, useRef } from 'react'
import { Map } from 'maplibre-gl'

import { DESTINATIONS } from '../game/destinations'
import { useGameStore } from '../game/store'
import { MAP_STYLE } from '../map/mapStyle'

export default function GlobePanel() {
  const visible = useGameStore((state) => state.panels.globe)
  const setPanelVisible = useGameStore((state) => state.setPanelVisible)
  const fastTravel = useGameStore((state) => state.fastTravel)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!visible || !containerRef.current) return
    const map = new Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: [18.0686, 35],
      zoom: 0.8,
    })
    const applyGlobeProjection = () => {
      if (map.isStyleLoaded()) map.setProjection({ type: 'globe' })
    }
    map.on('load', applyGlobeProjection)
    map.keyboard.disable()
    return () => {
      map.off('load', applyGlobeProjection)
      map.remove()
    }
  }, [visible])

  if (!visible) return null
  return (
    <section className="panel panel--globe" aria-label="Fast travel globe">
      <button className="panel__close" onClick={() => setPanelVisible('globe', false)}>
        Close
      </button>
      <h2>Fast travel globe</h2>
      <div className="globe-map" ref={containerRef} />
      <div className="destination-list">
        {DESTINATIONS.map((destination) => (
          <button key={destination.id} onClick={() => fastTravel(destination)}>
            {destination.name}
          </button>
        ))}
      </div>
    </section>
  )
}
