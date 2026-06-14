import { describe, expect, it } from 'vitest'
import { nearestInteraction } from './interactions'

describe('nearestInteraction', () => {
  it('returns only a nearby interaction', () => {
    const points = [
      { id: 'garage', kind: 'garage' as const, localPosition: { x: 2, z: 0 } },
      { id: 'shop', kind: 'shop' as const, localPosition: { x: 8, z: 0 } },
    ]
    expect(nearestInteraction({ x: 0, z: 0 }, points, 3)?.id).toBe('garage')
    expect(nearestInteraction({ x: 20, z: 0 }, points, 3)).toBeNull()
  })
})
