import type { GeoPoint } from '../geo/coordinates'
import type { SaveData, UpgradeLevels } from './types'

export const DEFAULT_SAVE: SaveData = {
  version: 1,
  money: 500,
  upgrades: { speed: 0, grip: 0, durability: 0 },
  location: { lng: 18.0686, lat: 59.3293 },
  completedMissionIds: [],
  selectedVehicle: 'compact',
  settings: { quality: 'auto', volume: 0.7 },
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isGeoPoint(value: unknown): value is GeoPoint {
  return (
    isRecord(value) &&
    isFiniteNumber(value.lng) &&
    isFiniteNumber(value.lat)
  )
}

function isUpgradeLevels(value: unknown): value is UpgradeLevels {
  return (
    isRecord(value) &&
    isFiniteNumber(value.speed) &&
    isFiniteNumber(value.grip) &&
    isFiniteNumber(value.durability)
  )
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

    if (isFiniteNumber(value.money)) save.money = value.money
    if (isUpgradeLevels(value.upgrades)) save.upgrades = { ...value.upgrades }
    if (isGeoPoint(value.location)) save.location = { ...value.location }
    if (
      Array.isArray(value.completedMissionIds) &&
      value.completedMissionIds.every(
        (missionId): missionId is string => typeof missionId === 'string',
      )
    ) {
      save.completedMissionIds = [...value.completedMissionIds]
    }
    if (value.selectedVehicle === 'compact') save.selectedVehicle = 'compact'
    if (
      isRecord(value.settings) &&
      (value.settings.quality === 'auto' ||
        value.settings.quality === 'low' ||
        value.settings.quality === 'high') &&
      isFiniteNumber(value.settings.volume)
    ) {
      save.settings = {
        quality: value.settings.quality,
        volume: value.settings.volume,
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
