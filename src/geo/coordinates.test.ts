import { describe, expect, it } from 'vitest'

import {
  MAX_MERCATOR_LATITUDE,
  geoToLocal,
  localToGeo,
} from './coordinates'

describe('coordinate conversion', () => {
  it('maps the origin to local zero', () => {
    const origin = { lng: 18.0686, lat: 59.3293 }

    expect(geoToLocal(origin, origin)).toEqual({ x: 0, z: -0 })
    expect(localToGeo({ x: 0, z: 0 }, origin)).toEqual(origin)
  })

  it('maps east to positive x and north to negative z at meter scale', () => {
    const origin = { lng: 18.0686, lat: 59.3293 }

    const east = geoToLocal({ lng: origin.lng + 0.001, lat: origin.lat }, origin)
    const north = geoToLocal({ lng: origin.lng, lat: origin.lat + 0.001 }, origin)

    expect(east.x).toBeCloseTo(56.78, 1)
    expect(east.z).toBe(-0)
    expect(north.x).toBe(0)
    expect(north.z).toBeCloseTo(-111.32, 1)
  })

  it('rejects origins outside the supported Web Mercator latitude range', () => {
    const pole = { lng: 0, lat: 90 }

    expect(() => geoToLocal({ lng: 1, lat: 80 }, pole)).toThrow(RangeError)
    expect(() => localToGeo({ x: 1, z: 0 }, pole)).toThrow(RangeError)
  })

  it('rejects origins outside the geographic longitude range', () => {
    expect(() =>
      geoToLocal({ lng: 1, lat: 0 }, { lng: 181, lat: 0 }),
    ).toThrow(RangeError)
  })

  it('supports origins at the Web Mercator latitude boundary', () => {
    const origin = { lng: 0, lat: MAX_MERCATOR_LATITUDE }

    const result = localToGeo(
      geoToLocal({ lng: 0.001, lat: origin.lat }, origin),
      origin,
    )

    expect(result.lng).toBeCloseTo(0.001, 7)
    expect(result.lat).toBe(origin.lat)
  })

  it('round trips Stockholm coordinates to seven decimal places', () => {
    const origin = { lng: 18.0686, lat: 59.3293 }
    const target = { lng: 18.0701, lat: 59.3302 }

    const result = localToGeo(geoToLocal(target, origin), origin)

    expect(result.lng).toBeCloseTo(target.lng, 7)
    expect(result.lat).toBeCloseTo(target.lat, 7)
  })
})
