import { MAX_MERCATOR_LATITUDE, type GeoPoint } from './coordinates'
import type {
  BuildingFeature,
  RoadFeature,
  WorldFeatures,
} from './features'

export type MapFeatureLike = {
  id?: number | string
  geometry?: {
    type?: string
    coordinates?: unknown
  } | null
  properties?: Record<string, unknown> | null
}

const ROAD_WIDTHS: Record<string, number> = {
  motorway: 12,
  primary: 10,
  secondary: 8,
  tertiary: 7,
  street: 6,
  service: 4,
  path: 2,
}

function isCoordinate(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    typeof value[0] === 'number' &&
    Number.isFinite(value[0]) &&
    Math.abs(value[0]) <= 180 &&
    typeof value[1] === 'number' &&
    Number.isFinite(value[1]) &&
    Math.abs(value[1]) <= MAX_MERCATOR_LATITUDE
  )
}

function toPoints(coordinates: unknown): GeoPoint[] {
  if (!Array.isArray(coordinates)) return []

  return coordinates.flatMap((coordinate) =>
    isCoordinate(coordinate)
      ? [{ lng: coordinate[0], lat: coordinate[1] }]
      : [],
  )
}

function coordinateKey(points: GeoPoint[]): string {
  return points.map(({ lng, lat }) => `${lng},${lat}`).join(';')
}

function partId(
  feature: MapFeatureLike,
  points: GeoPoint[],
  partIndex: number,
  partCount: number,
): string {
  if (feature.id === undefined) return coordinateKey(points)

  return `${feature.id}${partCount > 1 ? `:${partIndex}` : ''}`
}

function buildingHeight(feature: MapFeatureLike): number {
  const height = Number(feature.properties?.render_height)
  return Math.min(80, Math.max(6, Number.isFinite(height) ? height : 6))
}

function roadWidth(feature: MapFeatureLike): number {
  const roadClass = feature.properties?.class
  return typeof roadClass === 'string' ? (ROAD_WIDTHS[roadClass] ?? 6) : 6
}

function polygonParts(feature: MapFeatureLike): unknown[] {
  const { geometry } = feature
  if (!geometry || !Array.isArray(geometry.coordinates)) return []

  if (geometry.type === 'Polygon') {
    return [geometry.coordinates[0]]
  }

  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.map((polygon) =>
      Array.isArray(polygon) ? polygon[0] : undefined,
    )
  }

  return []
}

function lineParts(feature: MapFeatureLike): unknown[] {
  const { geometry } = feature
  if (!geometry || !Array.isArray(geometry.coordinates)) return []

  if (geometry.type === 'LineString') return [geometry.coordinates]
  if (geometry.type === 'MultiLineString') return geometry.coordinates

  return []
}

export function normalizeMapFeatures(
  buildingFeatures: MapFeatureLike[],
  roadFeatures: MapFeatureLike[],
): WorldFeatures {
  const buildingsById = new Map<string, BuildingFeature>()
  const roadsById = new Map<string, RoadFeature>()

  for (const feature of buildingFeatures) {
    const parts = polygonParts(feature)
    parts.forEach((coordinates, index) => {
      const footprint = toPoints(coordinates)
      if (footprint.length < 3) return

      const id = partId(feature, footprint, index, parts.length)
      if (!buildingsById.has(id)) {
        buildingsById.set(id, {
          id,
          footprint,
          height: buildingHeight(feature),
        })
      }
    })
  }

  for (const feature of roadFeatures) {
    const parts = lineParts(feature)
    parts.forEach((coordinates, index) => {
      const path = toPoints(coordinates)
      if (path.length < 2) return

      const id = partId(feature, path, index, parts.length)
      if (!roadsById.has(id)) {
        roadsById.set(id, { id, path, width: roadWidth(feature) })
      }
    })
  }

  return {
    buildings: [...buildingsById.values()],
    roads: [...roadsById.values()],
  }
}
