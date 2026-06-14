import { describe, expect, it } from 'vitest'

import { purchaseUpgrade } from './economy'

describe('purchaseUpgrade', () => {
  it('deducts money and increments the selected upgrade', () => {
    const result = purchaseUpgrade(
      1000,
      { speed: 0, grip: 0, durability: 0 },
      'speed',
    )

    expect(result.ok).toBe(true)
    expect(result.money).toBe(700)
    expect(result.upgrades.speed).toBe(1)
  })

  it('rejects purchases without enough money', () => {
    expect(
      purchaseUpgrade(100, { speed: 0, grip: 0, durability: 0 }, 'speed').ok,
    ).toBe(false)
  })
})
