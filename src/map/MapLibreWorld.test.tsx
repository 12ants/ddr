import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_SAVE } from '../game/persistence'
import { useGameStore } from '../game/store'
import MapLibreWorld from './MapLibreWorld'

const originalSetWorldFeatures = useGameStore.getState().setWorldFeatures

const mapLibreMock = vi.hoisted(() => {
  type Listener = () => void

  class FakeMap {
    static instances: FakeMap[] = []

    options: Record<string, unknown>
    listeners = new Map<string, Set<Listener>>()
    keyboard = { disable: vi.fn() }
    querySourceFeatures = vi.fn()
    remove = vi.fn()
    setCenter = vi.fn()

    constructor(options: Record<string, unknown>) {
      this.options = options
      FakeMap.instances.push(this)
    }

    on(event: string, listener: Listener) {
      const listeners = this.listeners.get(event) ?? new Set()
      listeners.add(listener)
      this.listeners.set(event, listeners)
      return this
    }

    off(event: string, listener: Listener) {
      this.listeners.get(event)?.delete(listener)
      return this
    }

    emit(event: string) {
      this.listeners.get(event)?.forEach((listener) => listener())
    }
  }

  return { FakeMap }
})

vi.mock('maplibre-gl', () => ({ Map: mapLibreMock.FakeMap }))

afterEach(() => {
  mapLibreMock.FakeMap.instances.length = 0
  useGameStore.setState({
    location: { ...DEFAULT_SAVE.location },
    worldFeatures: { roads: [], buildings: [] },
    connectionStatus: 'connecting',
    setWorldFeatures: originalSetWorldFeatures,
  })
})

describe('MapLibreWorld', () => {
  it('streams stable map features without recreating the map', () => {
    const setWorldFeatures = vi.fn()
    useGameStore.setState({ setWorldFeatures })
    const { unmount } = render(<MapLibreWorld />)
    const map = mapLibreMock.FakeMap.instances[0]

    expect(mapLibreMock.FakeMap.instances).toHaveLength(1)
    expect(map?.options).toMatchObject({
      center: [DEFAULT_SAVE.location.lng, DEFAULT_SAVE.location.lat],
    })
    expect(map?.keyboard.disable).toHaveBeenCalledOnce()

    map?.querySourceFeatures.mockImplementation(
      (_source: string, options: { sourceLayer: string }) =>
        options.sourceLayer === 'building'
          ? [
              {
                id: 7,
                geometry: {
                  type: 'Polygon',
                  coordinates: [
                    [
                      [18, 59],
                      [18.001, 59],
                      [18.001, 59.001],
                      [18, 59],
                    ],
                  ],
                },
                properties: { render_height: 16 },
              },
            ]
          : [
              {
                id: 9,
                geometry: {
                  type: 'LineString',
                  coordinates: [
                    [18, 59],
                    [18.002, 59.002],
                  ],
                },
                properties: { class: 'primary' },
              },
            ],
    )

    act(() => map?.emit('idle'))
    act(() => map?.emit('idle'))

    expect(map?.querySourceFeatures).toHaveBeenCalledWith('openmaptiles', {
      sourceLayer: 'building',
    })
    expect(map?.querySourceFeatures).toHaveBeenCalledWith('openmaptiles', {
      sourceLayer: 'transportation',
    })
    expect(setWorldFeatures).toHaveBeenCalledOnce()
    expect(useGameStore.getState().connectionStatus).toBe('online')

    act(() => {
      useGameStore.getState().setLocation({ lng: 18.1, lat: 59.4 })
    })

    expect(mapLibreMock.FakeMap.instances).toHaveLength(1)
    expect(map?.setCenter).toHaveBeenLastCalledWith([18.1, 59.4])

    act(() => map?.emit('error'))
    expect(useGameStore.getState().connectionStatus).toBe('offline')

    unmount()
    expect(map?.remove).toHaveBeenCalledOnce()
  })
})
