import { describe, expect, it } from 'vitest'

import { createBuildingDetails } from './buildingDetails'

const VALID_BUILDING = {
  id: 'building-a',
  centerX: 10,
  centerZ: 20,
  width: 18,
  depth: 14,
  height: 18,
  detailLevel: 'full' as const,
}

describe('building facade details', () => {
  it('creates stable details and varied palettes from building IDs', () => {
    expect(createBuildingDetails(VALID_BUILDING)).toEqual(
      createBuildingDetails(VALID_BUILDING),
    )

    const wallColors = new Set(
      Array.from({ length: 12 }, (_, index) =>
        createBuildingDetails({
          ...VALID_BUILDING,
          id: `building-${index}`,
        }).wallColor,
      ),
    )

    expect(wallColors.size).toBeGreaterThan(2)
  })

  it('places windows within the facade bounds and adds one door and roof detail', () => {
    const details = createBuildingDetails(VALID_BUILDING)
    const minX = VALID_BUILDING.centerX - VALID_BUILDING.width / 2 - 0.25
    const maxX = VALID_BUILDING.centerX + VALID_BUILDING.width / 2 + 0.25
    const minZ = VALID_BUILDING.centerZ - VALID_BUILDING.depth / 2 - 0.25
    const maxZ = VALID_BUILDING.centerZ + VALID_BUILDING.depth / 2 + 0.25

    expect(details.windows.length).toBeGreaterThan(0)
    expect(details.door).not.toBeNull()
    expect(details.doorAccents.length).toBeGreaterThan(0)
    expect(details.roof).not.toBeNull()

    for (const window of details.windows) {
      expect(window.position[0]).toBeGreaterThanOrEqual(minX)
      expect(window.position[0]).toBeLessThanOrEqual(maxX)
      expect(window.position[1]).toBeGreaterThan(0)
      expect(window.position[1]).toBeLessThan(VALID_BUILDING.height)
      expect(window.position[2]).toBeGreaterThanOrEqual(minZ)
      expect(window.position[2]).toBeLessThanOrEqual(maxZ)
    }
  })

  it('reduces window density while preserving doors and roof details', () => {
    const full = createBuildingDetails(VALID_BUILDING)
    const reduced = createBuildingDetails({
      ...VALID_BUILDING,
      detailLevel: 'reduced',
    })

    expect(reduced.windows.length).toBeGreaterThan(0)
    expect(reduced.windows.length).toBeLessThan(full.windows.length)
    expect(reduced.door).not.toBeNull()
    expect(reduced.doorAccents.length).toBeGreaterThan(0)
    expect(reduced.roof).not.toBeNull()
  })

  it('omits details for tiny or invalid buildings', () => {
    for (const dimensions of [
      { width: 2, depth: 2, height: 2 },
      { width: 0, depth: 10, height: 10 },
      { width: 10, depth: -1, height: 10 },
      { width: 10, depth: 10, height: 0 },
    ]) {
      const details = createBuildingDetails({
        ...VALID_BUILDING,
        ...dimensions,
      })

      expect(details.windows).toEqual([])
      expect(details.door).toBeNull()
      expect(details.doorAccents).toEqual([])
      expect(details.roof).toBeNull()
    }
  })
})
