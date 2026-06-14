import type { UpgradeKey, UpgradeLevels } from './types'
import { upgradeCost } from './upgrades'

export type PurchaseResult =
  | { ok: true; money: number; upgrades: UpgradeLevels }
  | {
      ok: false
      money: number
      upgrades: UpgradeLevels
      reason: 'max-level' | 'insufficient-funds'
    }

export function purchaseUpgrade(
  money: number,
  upgrades: UpgradeLevels,
  key: UpgradeKey,
): PurchaseResult {
  const level = upgrades[key]
  if (level >= 5) {
    return { ok: false, money, upgrades: { ...upgrades }, reason: 'max-level' }
  }
  const cost = upgradeCost(level)
  if (money < cost) {
    return {
      ok: false,
      money,
      upgrades: { ...upgrades },
      reason: 'insufficient-funds',
    }
  }
  return {
    ok: true,
    money: money - cost,
    upgrades: { ...upgrades, [key]: level + 1 },
  }
}
