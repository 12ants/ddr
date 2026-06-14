import type { GeoPoint } from '../geo/coordinates'

export type PlayerMode = 'driving' | 'walking' | 'interior'
export type InteriorKind = 'shop' | 'garage' | 'destination'
export type UpgradeKey = 'speed' | 'grip' | 'durability'
export type UpgradeLevels = Record<UpgradeKey, number>

export type SaveData = {
  version: 1
  money: number
  upgrades: UpgradeLevels
  location: GeoPoint
  completedMissionIds: string[]
  selectedVehicle: 'compact'
  settings: {
    quality: 'auto' | 'low' | 'high'
    volume: number
  }
}
