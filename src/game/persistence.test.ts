import { describe, expect, it, vi } from 'vitest'

import { DEFAULT_SAVE, parseSave, serializeSave } from './persistence'
import { SAVE_STORAGE_KEY, useGameStore } from './store'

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

    vi.unstubAllGlobals()
  })

  it('does not throw when local storage access is unavailable', () => {
    const localStorageDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      'localStorage',
    )
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('storage unavailable')
      },
    })

    expect(() => useGameStore.getState().setMoney(500)).not.toThrow()

    if (localStorageDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', localStorageDescriptor)
    } else {
      Reflect.deleteProperty(globalThis, 'localStorage')
    }
  })
})
