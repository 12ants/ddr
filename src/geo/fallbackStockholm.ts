import { localToGeo, type GeoPoint } from './coordinates'
import type { WorldFeatures } from './features'

function toGeoPoints(localPoints: { x: number; z: number }[], origin: GeoPoint): GeoPoint[] {
  return localPoints.map((point) => localToGeo(point, origin))
}

export function createFallbackStockholm(origin: GeoPoint): WorldFeatures {
  const SPAN = 150
  const STEP = 50

  const xLines: number[] = []
  const zLines: number[] = []

  for (let value = -SPAN; value <= SPAN; value += STEP) {
    xLines.push(value)
    zLines.push(value)
  }

  const roads: WorldFeatures['roads'] = []

  for (let index = 0; index < xLines.length; index += 1) {
    const x = xLines[index]
    const path = toGeoPoints(
      [
        { x, z: -SPAN },
        { x, z: SPAN },
      ],
      origin,
    )
    roads.push({ id: `grid-ns-${index}`, path, width: 6 })
  }

  for (let index = 0; index < zLines.length; index += 1) {
    const z = zLines[index]
    const path = toGeoPoints(
      [
        { x: -SPAN, z },
        { x: SPAN, z },
      ],
      origin,
    )
    roads.push({ id: `grid-ew-${index}`, path, width: 6 })
  }

  const arterialNW = toGeoPoints(
    [
      { x: -SPAN, z: -SPAN },
      { x: -STEP, z: -STEP },
      { x: STEP, z: STEP },
      { x: SPAN, z: SPAN },
    ],
    origin,
  )
  roads.push({ id: 'arterial-nw', path: arterialNW, width: 12 })

  const arterialNE = toGeoPoints(
    [
      { x: -SPAN, z: SPAN },
      { x: -STEP, z: STEP },
      { x: STEP, z: -STEP },
      { x: SPAN, z: -SPAN },
    ],
    origin,
  )
  roads.push({ id: 'arterial-ne', path: arterialNE, width: 12 })

  const buildings: WorldFeatures['buildings'] = []
  let buildingIndex = 0

  function addBuilding(
    localCorners: { x: number; z: number }[],
    height: number,
  ) {
    buildings.push({
      id: `building-${buildingIndex}`,
      footprint: toGeoPoints(localCorners, origin),
      height,
    })
    buildingIndex += 1
  }

  for (let xi = 0; xi < xLines.length - 1; xi += 1) {
    for (let zi = 0; zi < zLines.length - 1; zi += 1) {
      const x1 = xLines[xi]
      const x2 = xLines[xi + 1]
      const z1 = zLines[zi]
      const z2 = zLines[zi + 1]

      const blockWidth = x2 - x1
      const blockDepth = z2 - z1
      const margin = Math.min(blockWidth, blockDepth) * 0.15
      const insetX = blockWidth - margin * 2
      const insetZ = blockDepth - margin * 2
      const subX = insetX / 2
      const subZ = insetZ / 2

      const baseX = x1 + margin
      const baseZ = z1 + margin
      const heights = [9, 12, 15, 18, 21, 24]
      const h1 = heights[(xi + zi) % heights.length]
      const h2 = heights[(xi + zi + 1) % heights.length]
      const h3 = heights[(xi + zi + 2) % heights.length]
      const h4 = heights[(xi + zi + 3) % heights.length]

      addBuilding(
        [
          { x: baseX, z: baseZ },
          { x: baseX + subX, z: baseZ },
          { x: baseX + subX, z: baseZ + subZ },
          { x: baseX, z: baseZ + subZ },
        ],
        h1,
      )
      addBuilding(
        [
          { x: baseX + subX, z: baseZ },
          { x: baseX + subX * 2, z: baseZ },
          { x: baseX + subX * 2, z: baseZ + subZ },
          { x: baseX + subX, z: baseZ + subZ },
        ],
        h2,
      )
      addBuilding(
        [
          { x: baseX, z: baseZ + subZ },
          { x: baseX + subX, z: baseZ + subZ },
          { x: baseX + subX, z: baseZ + subZ * 2 },
          { x: baseX, z: baseZ + subZ * 2 },
        ],
        h3,
      )
      addBuilding(
        [
          { x: baseX + subX, z: baseZ + subZ },
          { x: baseX + subX * 2, z: baseZ + subZ },
          { x: baseX + subX * 2, z: baseZ + subZ * 2 },
          { x: baseX + subX, z: baseZ + subZ * 2 },
        ],
        h4,
      )
    }
  }

  return { roads, buildings }
}
