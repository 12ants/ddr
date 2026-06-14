import type { GeoPoint } from './coordinates'

export type RoadFeature = {
  id: string
  path: GeoPoint[]
  width: number
}

export type BuildingFeature = {
  id: string
  footprint: GeoPoint[]
  height: number
}

export type WorldFeatures = {
  roads: RoadFeature[]
  buildings: BuildingFeature[]
}
