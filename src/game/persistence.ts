import { MAX_MERCATOR_LATITUDE } from '../geo/coordinates'
import type { SaveData } from './types'

function freezeDefaultSave(save: SaveData): SaveData {
  Object.freeze(save.upgrades)
  Object.freeze(save.location)
  Object.freeze(save.completedMissionIds)
  Object.freeze(save.settings)
  return Object.freeze(save)
}

export const DEFAULT_SAVE: SaveData = freezeDefaultSave({
  version: 1,
  money: 500,
  upgrades: { speed: 0, grip: 0, durability: 0 },
  location: { lng: 18.0686, lat: 59.3293 },
  completedMissionIds: [],
  selectedVehicle: 'compact',
  settings: { quality: 'auto', volume: 0.7 },
})

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isInRange(value: unknown, minimum: number, maximum: number): value is number {
  return isFiniteNumber(value) && value >= minimum && value <= maximum
}

function isUpgradeLevel(value: unknown): value is number {
  return Number.isInteger(value) && isInRange(value, 0, 5)
}

function cloneDefaultSave(): SaveData {
  return {
    ...DEFAULT_SAVE,
    upgrades: { ...DEFAULT_SAVE.upgrades },
    location: { ...DEFAULT_SAVE.location },
    completedMissionIds: [...DEFAULT_SAVE.completedMissionIds],
    settings: { ...DEFAULT_SAVE.settings },
  }
}

export function parseSave(raw: string | null): SaveData {
  try {
    const value: unknown = raw ? JSON.parse(raw) : null
    if (!isRecord(value) || value.version !== 1) return cloneDefaultSave()

    const save = cloneDefaultSave()

    if (isInRange(value.money, 0, Number.MAX_VALUE)) save.money = value.money
    if (isRecord(value.upgrades)) {
      if (isUpgradeLevel(value.upgrades.speed)) {
        save.upgrades.speed = value.upgrades.speed
      }
      if (isUpgradeLevel(value.upgrades.grip)) {
        save.upgrades.grip = value.upgrades.grip
      }
      if (isUpgradeLevel(value.upgrades.durability)) {
        save.upgrades.durability = value.upgrades.durability
      }
    }
    if (isRecord(value.location)) {
      if (isInRange(value.location.lng, -180, 180)) {
        save.location.lng = value.location.lng
      }
      if (
        isInRange(
          value.location.lat,
          -MAX_MERCATOR_LATITUDE,
          MAX_MERCATOR_LATITUDE,
        )
      ) {
        save.location.lat = value.location.lat
      }
    }
    if (
      Array.isArray(value.completedMissionIds) &&
      value.completedMissionIds.every(
        (missionId): missionId is string => typeof missionId === 'string',
      )
    ) {
      save.completedMissionIds = [...value.completedMissionIds]
    }
    if (value.selectedVehicle === 'compact') save.selectedVehicle = 'compact'
    if (isRecord(value.settings)) {
      if (
        value.settings.quality === 'auto' ||
        value.settings.quality === 'low' ||
        value.settings.quality === 'high'
      ) {
        save.settings.quality = value.settings.quality
      }
      if (isInRange(value.settings.volume, 0, 1)) {
        save.settings.volume = value.settings.volume
      }
    }

    return save
  } catch {
    return cloneDefaultSave()
  }
}

export function serializeSave(save: SaveData): string {
  return JSON.stringify(save)
}
