import { describe, expect, it } from 'vitest'

import { createFallbackStockholm } from './fallbackStockholm'

describe('fallback Stockholm district', () => {
  it('provides a drivable connected district and buildings', () => {
    const world = createFallbackStockholm({ lng: 18.0686, lat: 59.3293 })
    expect(world.roads.length).toBeGreaterThanOrEqual(8)
    expect(world.buildings.length).toBeGreaterThanOrEqual(20)
    expect(world.roads.every((road) => road.path.length >= 2)).toBe(true)
  })
})
