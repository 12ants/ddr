import { afterEach, describe, expect, it } from 'vitest'

import { DEFAULT_SAVE } from './persistence'
import { useGameStore } from './store'

afterEach(() => {
  useGameStore.setState({
    origin: { ...DEFAULT_SAVE.location },
    location: { ...DEFAULT_SAVE.location },
    mode: 'driving',
    interiorKind: null,
    returnPosition: null,
    prompt: null,
  })
})

describe('game store scene transitions', () => {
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
})
