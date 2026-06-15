import { describe, expect, it } from 'vitest'

import { roadYaw } from './geometry'

describe('road geometry', () => {
  it('aligns the long box axis with east-west and north-south segments', () => {
    expect(roadYaw(10, 0)).toBeCloseTo(0)
    expect(Math.abs(roadYaw(0, 10))).toBeCloseTo(Math.PI / 2)
  })
})
