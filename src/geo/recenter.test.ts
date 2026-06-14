import { describe, expect, it } from 'vitest'

import { shiftForNewOrigin, shouldRecenter } from './recenter'

describe('recenter', () => {
  it('recenters after 500 meters and preserves geographic position', () => {
    expect(shouldRecenter({ x: 501, z: 0 })).toBe(true)
    expect(shouldRecenter({ x: 200, z: 200 })).toBe(false)
    expect(
      shiftForNewOrigin(
        { lng: 18.0686, lat: 59.3293 },
        { lng: 18.0696, lat: 59.3293 },
      ).x,
    ).toBeLessThan(0)
  })
})
