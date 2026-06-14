import { describe, expect, it } from 'vitest'

import { advanceMission, createMission } from './missions'

describe('missions', () => {
  it('advances a delivery through pickup and destination', () => {
    const mission = createMission('delivery', 1000)
    const carrying = advanceMission(mission, 'pickup')
    const complete = advanceMission(carrying, 'destination')

    expect(carrying.stage).toBe('deliver')
    expect(complete.stage).toBe('complete')
    expect(complete.reward).toBeGreaterThan(0)
  })

  it('ignores invalid transitions', () => {
    const mission = createMission('taxi', 1000)

    expect(advanceMission(mission, 'destination')).toEqual(mission)
  })
})
