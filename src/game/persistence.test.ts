import { afterEach, describe, expect, it, vi } from 'vitest'

import { MAX_MERCATOR_LATITUDE } from '../geo/coordinates'
import { DEFAULT_SAVE, parseSave, serializeSave } from './persistence'
import { SAVE_STORAGE_KEY, useGameStore } from './store'

const localStorageDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage',
)

afterEach(() => {
  vi.unstubAllGlobals()
  if (localStorageDescriptor) {
    Object.defineProperty(globalThis, 'localStorage', localStorageDescriptor)
  } else {
    Reflect.deleteProperty(globalThis, 'localStorage')
  }
  useGameStore.setState({
    origin: { ...DEFAULT_SAVE.location },
    mode: 'driving',
    worldFeatures: { roads: [], buildings: [] },
    speed: 0,
    durability: 100,
    prompt: null,
    connectionStatus: 'connecting',
    panels: {
      missions: false,
      garage: false,
      settings: false,
      globe: false,
    },
    explorationOnly: false,
    money: DEFAULT_SAVE.money,
    upgrades: { ...DEFAULT_SAVE.upgrades },
    location: { ...DEFAULT_SAVE.location },
    completedMissionIds: [...DEFAULT_SAVE.completedMissionIds],
    selectedVehicle: DEFAULT_SAVE.selectedVehicle,
    settings: { ...DEFAULT_SAVE.settings },
  })
})

describe('persistence', () => {
  it('falls back when save JSON is invalid', () => {
    expect(parseSave('{bad json').money).toBe(500)
  })

  it('round trips progress', () => {
    const save = parseSave(null)
    save.money = 900

    expect(parseSave(serializeSave(save)).money).toBe(900)
  })

  it('replaces malformed nested version-one data with safe defaults', () => {
    const save = parseSave(
      JSON.stringify({
        version: 1,
        money: 900,
        upgrades: null,
        location: { lng: 'Stockholm', lat: null },
        completedMissionIds: [42],
        selectedVehicle: 'truck',
        settings: null,
      }),
    )

    expect(save).toEqual({ ...DEFAULT_SAVE, money: 900 })
    expect(save).not.toBe(DEFAULT_SAVE)
    expect(save.upgrades).not.toBe(DEFAULT_SAVE.upgrades)
    expect(save.location).not.toBe(DEFAULT_SAVE.location)
    expect(save.completedMissionIds).not.toBe(DEFAULT_SAVE.completedMissionIds)
    expect(save.settings).not.toBe(DEFAULT_SAVE.settings)
  })

  it('accepts valid persistence boundaries', () => {
    const minimums = parseSave(
      JSON.stringify({
        ...DEFAULT_SAVE,
        money: 0,
        upgrades: { speed: 0, grip: 0, durability: 0 },
        location: { lng: -180, lat: -MAX_MERCATOR_LATITUDE },
        settings: { quality: 'low', volume: 0 },
      }),
    )
    const maximums = parseSave(
      JSON.stringify({
        ...DEFAULT_SAVE,
        upgrades: { speed: 5, grip: 5, durability: 5 },
        location: { lng: 180, lat: MAX_MERCATOR_LATITUDE },
        settings: { quality: 'high', volume: 1 },
      }),
    )

    expect(minimums.money).toBe(0)
    expect(minimums.upgrades).toEqual({ speed: 0, grip: 0, durability: 0 })
    expect(minimums.location).toEqual({
      lng: -180,
      lat: -MAX_MERCATOR_LATITUDE,
    })
    expect(minimums.settings).toEqual({ quality: 'low', volume: 0 })
    expect(maximums.upgrades).toEqual({ speed: 5, grip: 5, durability: 5 })
    expect(maximums.location).toEqual({
      lng: 180,
      lat: MAX_MERCATOR_LATITUDE,
    })
    expect(maximums.settings).toEqual({ quality: 'high', volume: 1 })
  })

  it('defaults invalid scalar and individual nested fields', () => {
    const save = parseSave(
      JSON.stringify({
        ...DEFAULT_SAVE,
        money: -1,
        upgrades: { speed: 2, grip: 5.5, durability: 6 },
        location: { lng: 181, lat: 45 },
        settings: { quality: 'low', volume: 1.1 },
      }),
    )

    expect(save.money).toBe(DEFAULT_SAVE.money)
    expect(save.upgrades).toEqual({
      speed: 2,
      grip: DEFAULT_SAVE.upgrades.grip,
      durability: DEFAULT_SAVE.upgrades.durability,
    })
    expect(save.location).toEqual({ lng: DEFAULT_SAVE.location.lng, lat: 45 })
    expect(save.settings).toEqual({
      quality: 'low',
      volume: DEFAULT_SAVE.settings.volume,
    })
  })

  it('defaults pole latitudes while preserving a valid longitude', () => {
    const northPole = parseSave(
      JSON.stringify({
        ...DEFAULT_SAVE,
        location: { lng: 45, lat: 90 },
      }),
    )
    const southPole = parseSave(
      JSON.stringify({
        ...DEFAULT_SAVE,
        location: { lng: -45, lat: -90 },
      }),
    )

    expect(northPole.location).toEqual({
      lng: 45,
      lat: DEFAULT_SAVE.location.lat,
    })
    expect(southPole.location).toEqual({
      lng: -45,
      lat: DEFAULT_SAVE.location.lat,
    })
  })

  it('defaults non-finite semantic values', () => {
    const save = parseSave(
      serializeSave(DEFAULT_SAVE)
        .replace('"money":500', '"money":1e309')
        .replace('"lng":18.0686', '"lng":1e309'),
    )

    expect(save.money).toBe(DEFAULT_SAVE.money)
    expect(save.location.lng).toBe(DEFAULT_SAVE.location.lng)
  })

  it('defaults an invalid setting while preserving its valid sibling', () => {
    const save = parseSave(
      JSON.stringify({
        ...DEFAULT_SAVE,
        settings: { quality: 'ultra', volume: 0.4 },
      }),
    )

    expect(save.settings).toEqual({ quality: 'auto', volume: 0.4 })
  })

  it('keeps the default save resistant to accidental mutation', () => {
    expect(Object.isFrozen(DEFAULT_SAVE)).toBe(true)
    expect(Object.isFrozen(DEFAULT_SAVE.upgrades)).toBe(true)
    expect(Object.isFrozen(DEFAULT_SAVE.location)).toBe(true)
    expect(Object.isFrozen(DEFAULT_SAVE.completedMissionIds)).toBe(true)
    expect(Object.isFrozen(DEFAULT_SAVE.settings)).toBe(true)
  })

  it('persists progress actions as a versioned save', () => {
    let stored: string | null = null
    vi.stubGlobal('localStorage', {
      getItem: () => stored,
      setItem: (_key: string, value: string) => {
        stored = value
      },
    })

    useGameStore.getState().setMoney(900)

    const saved = parseSave(localStorage.getItem(SAVE_STORAGE_KEY))
    expect(saved.version).toBe(1)
    expect(saved.money).toBe(900)
  })

  it('clones caller-owned inputs before storing and persisting them', () => {
    let stored: string | null = null
    vi.stubGlobal('localStorage', {
      getItem: () => stored,
      setItem: (_key: string, value: string) => {
        stored = value
      },
    })
    const origin = { lng: 18.1, lat: 59.4 }
    const location = { lng: 18.2, lat: 59.5 }
    const roads = [
      {
        id: 'road',
        path: [
          { lng: 18.1, lat: 59.4 },
          { lng: 18.2, lat: 59.5 },
        ],
        width: 6,
      },
    ]
    const buildings = [
      {
        id: 'building',
        footprint: [
          { lng: 18.1, lat: 59.4 },
          { lng: 18.2, lat: 59.4 },
          { lng: 18.1, lat: 59.4 },
        ],
        height: 12,
      },
    ]
    const upgrades = { speed: 1, grip: 2, durability: 3 }
    const completedMissionIds = ['mission-1']
    const settings = { quality: 'low' as const, volume: 0.4 }

    const state = useGameStore.getState()
    state.setOrigin(origin)
    state.setLocation(location)
    state.setWorldFeatures({ roads, buildings })
    state.setUpgrades(upgrades)
    state.setCompletedMissionIds(completedMissionIds)
    state.setSettings(settings)

    origin.lng = 0
    location.lat = 0
    roads[0].path[0].lng = 0
    buildings[0].footprint[0].lat = 0
    upgrades.speed = 5
    completedMissionIds.push('mission-2')
    settings.volume = 1

    expect(useGameStore.getState()).toMatchObject({
      origin: { lng: 18.1, lat: 59.4 },
      location: { lng: 18.2, lat: 59.5 },
      worldFeatures: {
        roads: [
          {
            id: 'road',
            path: [
              { lng: 18.1, lat: 59.4 },
              { lng: 18.2, lat: 59.5 },
            ],
            width: 6,
          },
        ],
        buildings: [
          {
            id: 'building',
            footprint: [
              { lng: 18.1, lat: 59.4 },
              { lng: 18.2, lat: 59.4 },
              { lng: 18.1, lat: 59.4 },
            ],
            height: 12,
          },
        ],
      },
      upgrades: { speed: 1, grip: 2, durability: 3 },
      completedMissionIds: ['mission-1'],
      settings: { quality: 'low', volume: 0.4 },
    })
    expect(parseSave(stored)).toMatchObject({
      location: { lng: 18.2, lat: 59.5 },
      upgrades: { speed: 1, grip: 2, durability: 3 },
      completedMissionIds: ['mission-1'],
      settings: { quality: 'low', volume: 0.4 },
    })
  })

  it('does not throw when local storage access is unavailable', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('storage unavailable')
      },
    })

    expect(() => useGameStore.getState().setMoney(500)).not.toThrow()
  })
})
