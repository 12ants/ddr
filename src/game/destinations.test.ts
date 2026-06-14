import { describe, expect, it } from 'vitest'

import { DESTINATIONS, isValidDestination } from './destinations'

describe('fast travel destinations', () => {
  it('contains Stockholm and validates finite coordinates', () => {
    expect(
      DESTINATIONS.some((destination) => destination.id === 'stockholm'),
    ).toBe(true)
    expect(isValidDestination({ lng: 18.0686, lat: 59.3293 })).toBe(true)
    expect(isValidDestination({ lng: Number.NaN, lat: 59 })).toBe(false)
  })
})
