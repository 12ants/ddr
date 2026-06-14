import { describe, expect, it } from 'vitest'
import { getVehicleStats } from './upgrades'

describe('upgrades', () => {
  it('increases speed, grip, and durability independently', () => {
    const base = getVehicleStats({ speed: 0, grip: 0, durability: 0 })
    const tuned = getVehicleStats({ speed: 2, grip: 1, durability: 3 })

    expect(tuned.maxSpeed).toBeGreaterThan(base.maxSpeed)
    expect(tuned.steeringGrip).toBeGreaterThan(base.steeringGrip)
    expect(tuned.maxDurability).toBeGreaterThan(base.maxDurability)
  })
})
