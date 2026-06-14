import { describe, expect, it } from 'vitest'
import { canEnterVehicle, canExitVehicle } from './transitions'

describe('vehicle transitions', () => {
  it('requires proximity to enter and a nearly stopped car to exit', () => {
    expect(canEnterVehicle(2.4)).toBe(true)
    expect(canEnterVehicle(4)).toBe(false)
    expect(canExitVehicle(0.6)).toBe(true)
    expect(canExitVehicle(3)).toBe(false)
  })
})
