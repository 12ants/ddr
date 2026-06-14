import { describe, expect, it } from 'vitest'

import { geoToLocal, localToGeo } from './coordinates'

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

  it('round trips Stockholm coordinates to seven decimal places', () => {
    const origin = { lng: 18.0686, lat: 59.3293 }
    const target = { lng: 18.0701, lat: 59.3302 }

    const result = localToGeo(geoToLocal(target, origin), origin)

    expect(result.lng).toBeCloseTo(target.lng, 7)
    expect(result.lat).toBeCloseTo(target.lat, 7)
  })
})
