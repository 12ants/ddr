import { MAX_MERCATOR_LATITUDE, type GeoPoint } from '../geo/coordinates'

export type Destination = {
  id: 'stockholm' | 'new-york' | 'los-angeles' | 'tokyo' | 'cape-town'
  name: string
  location: GeoPoint
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'stockholm',
    name: 'Stockholm',
    location: { lng: 18.0686, lat: 59.3293 },
  },
  {
    id: 'new-york',
    name: 'New York',
    location: { lng: -74.006, lat: 40.7128 },
  },
  {
    id: 'los-angeles',
    name: 'Los Angeles',
    location: { lng: -118.2437, lat: 34.0522 },
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    location: { lng: 139.6917, lat: 35.6895 },
  },
  {
    id: 'cape-town',
    name: 'Cape Town',
    location: { lng: 18.4241, lat: -33.9249 },
  },
]

export function isValidDestination(location: GeoPoint): boolean {
  return (
    Number.isFinite(location.lng) &&
    Number.isFinite(location.lat) &&
    location.lng >= -180 &&
    location.lng <= 180 &&
    location.lat >= -MAX_MERCATOR_LATITUDE &&
    location.lat <= MAX_MERCATOR_LATITUDE
  )
}

export function isStockholmLocation(location: GeoPoint): boolean {
  const stockholm = DESTINATIONS[0]!.location
  return (
    Math.abs(location.lng - stockholm.lng) < 0.05 &&
    Math.abs(location.lat - stockholm.lat) < 0.05
  )
}
