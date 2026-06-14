export type GeoPoint = { lng: number; lat: number }
export type LocalPoint = { x: number; z: number }

export const MAX_MERCATOR_LATITUDE = 85.05112878

const EARTH_RADIUS_METERS = 6_378_137
const RADIANS_PER_DEGREE = Math.PI / 180

function validateOrigin(origin: GeoPoint): void {
  if (
    !Number.isFinite(origin.lng) ||
    !Number.isFinite(origin.lat) ||
    Math.abs(origin.lng) > 180 ||
    Math.abs(origin.lat) > MAX_MERCATOR_LATITUDE
  ) {
    throw new RangeError('Origin is outside the supported coordinate range')
  }
}

export function geoToLocal(point: GeoPoint, origin: GeoPoint): LocalPoint {
  validateOrigin(origin)

  return {
    x:
      (point.lng - origin.lng) *
      RADIANS_PER_DEGREE *
      EARTH_RADIUS_METERS *
      Math.cos(origin.lat * RADIANS_PER_DEGREE),
    z:
      -(point.lat - origin.lat) *
      RADIANS_PER_DEGREE *
      EARTH_RADIUS_METERS,
  }
}

export function localToGeo(point: LocalPoint, origin: GeoPoint): GeoPoint {
  validateOrigin(origin)

  return {
    lng:
      origin.lng +
      point.x /
        (RADIANS_PER_DEGREE *
          EARTH_RADIUS_METERS *
          Math.cos(origin.lat * RADIANS_PER_DEGREE)),
    lat:
      origin.lat -
      point.z / (RADIANS_PER_DEGREE * EARTH_RADIUS_METERS),
  }
}
