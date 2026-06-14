import { describe, expect, it } from 'vitest'

import { geoToLocal, localToGeo } from './coordinates'

describe('coordinate conversion', () => {
  it('round trips Stockholm coordinates to seven decimal places', () => {
    const origin = { lng: 18.0686, lat: 59.3293 }
    const target = { lng: 18.0701, lat: 59.3302 }

    const result = localToGeo(geoToLocal(target, origin), origin)

    expect(result.lng).toBeCloseTo(target.lng, 7)
    expect(result.lat).toBeCloseTo(target.lat, 7)
  })
})
