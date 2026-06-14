export type GeoPoint = { lng: number; lat: number }
export type LocalPoint = { x: number; z: number }

const EARTH_RADIUS_METERS = 6_378_137
const RADIANS_PER_DEGREE = Math.PI / 180

export function geoToLocal(point: GeoPoint, origin: GeoPoint): LocalPoint {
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
