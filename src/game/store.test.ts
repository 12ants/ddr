import { afterEach, describe, expect, it, vi } from 'vitest'

import { DESTINATIONS } from './destinations'
import { DEFAULT_SAVE, serializeSave } from './persistence'
import { SAVE_STORAGE_KEY } from './store'
import { useGameStore } from './store'

afterEach(() => {
  useGameStore.setState({
    origin: { ...DEFAULT_SAVE.location },
    location: { ...DEFAULT_SAVE.location },
    mode: 'driving',
    interiorKind: null,
    returnPosition: null,
    prompt: null,
    worldFeatures: { roads: [], buildings: [] },
    explorationOnly: false,
    travelRevision: 0,
  })
  vi.unstubAllGlobals()
})

describe('game store scene transitions', () => {
  it('publishes the active vehicle runtime handle', () => {
    const vehicleRef = { translation: () => ({ x: 0, y: 1, z: 0 }) }

    useGameStore.getState().setVehicleRef(vehicleRef)

    expect(useGameStore.getState().vehicleRef).toBe(vehicleRef)
  })

  it('remembers the exterior return position while inside a building', () => {
    const returnPosition = { x: 12, z: -8 }

    useGameStore.getState().enterInterior('garage', returnPosition)

    expect(useGameStore.getState()).toMatchObject({
      mode: 'interior',
      interiorKind: 'garage',
      returnPosition,
    })

    useGameStore.getState().exitInterior()

    expect(useGameStore.getState()).toMatchObject({
      mode: 'walking',
      interiorKind: null,
      returnPosition: null,
    })
  })

  it('clears local geometry when fast travel changes the world origin', () => {
    useGameStore.setState({
      worldFeatures: {
        roads: [{ id: 'old-road', width: 6, path: [DEFAULT_SAVE.location, DEFAULT_SAVE.location] }],
        buildings: [],
      },
    })

    useGameStore.getState().fastTravel(DESTINATIONS[1]!)

    expect(useGameStore.getState()).toMatchObject({
      origin: DESTINATIONS[1]?.location,
      worldFeatures: { roads: [], buildings: [] },
      explorationOnly: true,
      travelRevision: 1,
    })
  })

  it('hydrates exploration state without retaining geometry from the previous origin', () => {
    let stored: string | null = null
    vi.stubGlobal('localStorage', {
      getItem: () => stored,
      setItem: (_key: string, value: string) => {
        stored = value
      },
    })
    const saved = {
      ...DEFAULT_SAVE,
      location: { ...DESTINATIONS[1]!.location },
    }
    localStorage.setItem(SAVE_STORAGE_KEY, serializeSave(saved))
    useGameStore.setState({
      worldFeatures: {
        roads: [{ id: 'old-road', width: 6, path: [DEFAULT_SAVE.location, DEFAULT_SAVE.location] }],
        buildings: [],
      },
    })

    useGameStore.getState().hydrateProgress()

    expect(useGameStore.getState()).toMatchObject({
      origin: DESTINATIONS[1]?.location,
      worldFeatures: { roads: [], buildings: [] },
      explorationOnly: true,
    })
  })
})
