import { geoToLocal, type GeoPoint, type LocalPoint } from './coordinates'

export const RECENTER_DISTANCE = 500

export function shouldRecenter(point: LocalPoint): boolean {
  return Math.hypot(point.x, point.z) > RECENTER_DISTANCE
}

export function shiftForNewOrigin(
  previousOrigin: GeoPoint,
  nextOrigin: GeoPoint,
): LocalPoint {
  return geoToLocal(previousOrigin, nextOrigin)
}
