import type { GeoPoint } from '../geo/coordinates'
import type { InteriorKind, PlayerMode } from './types'
import { useGameStore, type GameState } from './store'

export type GameDebug = {
  getState: () => GameState
  teleport: (lng: number, lat: number) => void
  setMode: (mode: PlayerMode) => void
  enterInterior: (kind: InteriorKind) => void
  exitInterior: () => void
  completeMissionStep: () => void
}

declare global {
  interface Window {
    __game: GameDebug
  }
}

function isValidDebugLocation(location: GeoPoint): boolean {
  return (
    Number.isFinite(location.lng) &&
    Number.isFinite(location.lat) &&
    location.lng >= -180 &&
    location.lng <= 180 &&
    location.lat >= -85 &&
    location.lat <= 85
  )
}

export function installGameDebug(): void {
  window.__game = {
    getState: useGameStore.getState,
    teleport: (lng, lat) => {
      const location = { lng, lat }
      if (!isValidDebugLocation(location)) return
      useGameStore.setState((state) => ({
        origin: location,
        location,
        mode: 'driving',
        interiorKind: null,
        returnPosition: null,
        worldFeatures: { roads: [], buildings: [] },
        vehiclePosition: { x: 0, y: 1, z: 0 },
        travelRevision: state.travelRevision + 1,
      }))
    },
    setMode: (mode) => useGameStore.getState().setMode(mode),
    enterInterior: (kind) =>
      useGameStore.getState().enterInterior(kind, { x: 0, z: 0 }),
    exitInterior: () => useGameStore.getState().exitInterior(),
    completeMissionStep: () => useGameStore.getState().advanceActiveMission(),
  }
}
