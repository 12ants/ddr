import type { UpgradeLevels } from './types'

export function getVehicleStats(levels: UpgradeLevels) {
  return {
    maxSpeed: 22 + levels.speed * 4,
    acceleration: 18 + levels.speed * 2,
    steeringGrip: 3.2 + levels.grip * 0.55,
    maxDurability: 100 + levels.durability * 30,
  }
}

export function upgradeCost(level: number) {
  return 300 * (level + 1)
}
