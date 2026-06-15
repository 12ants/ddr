import { create } from 'zustand'

import type { GeoPoint } from '../geo/coordinates'
import type { WorldFeatures } from '../geo/features'
import { DEFAULT_SAVE, parseSave, serializeSave } from './persistence'
import { purchaseUpgrade as calculatePurchase } from './economy'
import {
  isStockholmLocation,
  isValidDestination,
  type Destination,
} from './destinations'
import {
  advanceMission,
  createMission,
  type Mission,
  type MissionType,
} from './missions'
import type {
  InteriorKind,
  PlayerMode,
  SaveData,
  UpgradeKey,
  UpgradeLevels,
} from './types'
import { getVehicleStats } from './upgrades'

export const SAVE_STORAGE_KEY = 'stockholm-drive-save'

export type ConnectionStatus = 'connecting' | 'online' | 'offline'
export type QualityTier = 'low' | 'high'
export type PanelKey = 'missions' | 'garage' | 'settings' | 'globe'

export type PanelVisibility = Record<PanelKey, boolean>

type ProgressState = Pick<
  SaveData,
  | 'money'
  | 'upgrades'
  | 'location'
  | 'completedMissionIds'
  | 'selectedVehicle'
  | 'settings'
>

export type GameState = ProgressState & {
  origin: GeoPoint
  mode: PlayerMode
  interiorKind: InteriorKind | null
  returnPosition: { x: number; z: number } | null
  worldFeatures: WorldFeatures
  speed: number
  durability: number
  prompt: string | null
  connectionStatus: ConnectionStatus
  panels: PanelVisibility
  explorationOnly: boolean
  activeMission: Mission | null
  travelRevision: number
  mapRetryRevision: number
  qualityTier: QualityTier
  vehiclePosition: { x: number; y: number; z: number }
  vehicleRef: unknown | null
  setOrigin: (origin: GeoPoint) => void
  setLocation: (location: GeoPoint) => void
  setMode: (mode: PlayerMode) => void
  enterInterior: (
    interiorKind: InteriorKind,
    returnPosition: { x: number; z: number },
  ) => void
  exitInterior: () => void
  setWorldFeatures: (worldFeatures: WorldFeatures) => void
  setSpeed: (speed: number) => void
  setDurability: (durability: number) => void
  setPrompt: (prompt: string | null) => void
  setConnectionStatus: (connectionStatus: ConnectionStatus) => void
  setPanelVisible: (panel: PanelKey, visible: boolean) => void
  setExplorationOnly: (explorationOnly: boolean) => void
  acceptMission: (type: MissionType) => void
  advanceActiveMission: () => void
  cancelMission: () => void
  hydrateProgress: () => void
  purchaseUpgrade: (key: UpgradeKey) => boolean
  repairVehicle: () => boolean
  fastTravel: (destination: Destination) => boolean
  retryMap: () => void
  setQualityTier: (qualityTier: QualityTier) => void
  setVehiclePosition: (vehiclePosition: { x: number; y: number; z: number }) => void
  setVehicleRef: (vehicleRef: unknown | null) => void
  setMoney: (money: number) => void
  setUpgrades: (upgrades: UpgradeLevels) => void
  setCompletedMissionIds: (completedMissionIds: string[]) => void
  setSelectedVehicle: (selectedVehicle: SaveData['selectedVehicle']) => void
  setSettings: (settings: SaveData['settings']) => void
}

function cloneProgressDefaults(): ProgressState {
  return {
    money: DEFAULT_SAVE.money,
    upgrades: { ...DEFAULT_SAVE.upgrades },
    location: { ...DEFAULT_SAVE.location },
    completedMissionIds: [...DEFAULT_SAVE.completedMissionIds],
    selectedVehicle: DEFAULT_SAVE.selectedVehicle,
    settings: { ...DEFAULT_SAVE.settings },
  }
}

function persistProgress(state: ProgressState): void {
  try {
    if (typeof globalThis.localStorage === 'undefined') return

    globalThis.localStorage.setItem(
      SAVE_STORAGE_KEY,
      serializeSave({
        version: 1,
        money: state.money,
        upgrades: state.upgrades,
        location: state.location,
        completedMissionIds: state.completedMissionIds,
        selectedVehicle: state.selectedVehicle,
        settings: state.settings,
      }),
    )
  } catch {
    // Storage can be unavailable even when the API exists.
  }
}

export const useGameStore = create<GameState>()((set, get) => ({
  ...cloneProgressDefaults(),
  origin: { ...DEFAULT_SAVE.location },
  mode: 'driving',
  interiorKind: null,
  returnPosition: null,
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
  activeMission: null,
  travelRevision: 0,
  mapRetryRevision: 0,
  qualityTier: 'high',
  vehiclePosition: { x: 0, y: 1, z: 0 },
  vehicleRef: null,
  setOrigin: (origin) =>
    set({ origin: { ...origin }, worldFeatures: { roads: [], buildings: [] } }),
  setLocation: (location) => {
    set({ location: { ...location } })
    persistProgress(get())
  },
  setMode: (mode) => set({ mode }),
  enterInterior: (interiorKind, returnPosition) =>
    set({
      mode: 'interior',
      interiorKind,
      returnPosition: { ...returnPosition },
      prompt: null,
    }),
  exitInterior: () =>
    set({
      mode: 'walking',
      interiorKind: null,
      returnPosition: null,
      prompt: null,
    }),
  setWorldFeatures: (worldFeatures) =>
    set({
      worldFeatures: {
        roads: worldFeatures.roads.map((road) => ({
          ...road,
          path: road.path.map((point) => ({ ...point })),
        })),
        buildings: worldFeatures.buildings.map((building) => ({
          ...building,
          footprint: building.footprint.map((point) => ({ ...point })),
        })),
      },
    }),
  setSpeed: (speed) => set({ speed }),
  setDurability: (durability) => set({ durability }),
  setPrompt: (prompt) => set({ prompt }),
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  setPanelVisible: (panel, visible) =>
    set((state) => ({
      panels: { ...state.panels, [panel]: visible },
    })),
  setExplorationOnly: (explorationOnly) => set({ explorationOnly }),
  acceptMission: (type) => {
    const state = get()
    if (state.explorationOnly) return
    set({
      activeMission: createMission(type, type === 'taxi' ? 900 : 650, state.location),
      panels: { ...state.panels, missions: false },
    })
  },
  advanceActiveMission: () => {
    const state = get()
    if (!state.activeMission) return
    const action =
      state.activeMission.stage === 'pickup' ? 'pickup' : 'destination'
    const next = advanceMission(state.activeMission, action)
    if (next === state.activeMission) return
    if (next.stage === 'complete') {
      const completedMissionIds = state.completedMissionIds.includes(next.id)
        ? state.completedMissionIds
        : [...state.completedMissionIds, next.id]
      set({
        activeMission: next,
        money: state.money + next.reward,
        completedMissionIds,
      })
      persistProgress(get())
      return
    }
    set({ activeMission: next })
  },
  cancelMission: () => set({ activeMission: null }),
  hydrateProgress: () => {
    try {
      const saved = parseSave(globalThis.localStorage?.getItem(SAVE_STORAGE_KEY) ?? null)
      set({
        money: saved.money,
        upgrades: { ...saved.upgrades },
        location: { ...saved.location },
        origin: { ...saved.location },
        worldFeatures: { roads: [], buildings: [] },
        explorationOnly: !isStockholmLocation(saved.location),
        travelRevision: get().travelRevision + 1,
        completedMissionIds: [...saved.completedMissionIds],
        selectedVehicle: saved.selectedVehicle,
        settings: { ...saved.settings },
        durability: getVehicleStats(saved.upgrades).maxDurability,
      })
    } catch {
      // A blocked storage API must not prevent play.
    }
  },
  purchaseUpgrade: (key) => {
    const state = get()
    const result = calculatePurchase(state.money, state.upgrades, key)
    if (!result.ok) return false
    set({
      money: result.money,
      upgrades: { ...result.upgrades },
      durability:
        key === 'durability'
          ? getVehicleStats(result.upgrades).maxDurability
          : state.durability,
    })
    persistProgress(get())
    return true
  },
  repairVehicle: () => {
    const state = get()
    const maxDurability = getVehicleStats(state.upgrades).maxDurability
    if (state.money < 100 || state.durability >= maxDurability) return false
    set({ money: state.money - 100, durability: maxDurability })
    persistProgress(get())
    return true
  },
  fastTravel: (destination) => {
    if (!isValidDestination(destination.location)) return false
    const location = { ...destination.location }
    set((state) => ({
      origin: location,
      location,
      mode: 'driving',
      interiorKind: null,
      returnPosition: null,
      activeMission: null,
      explorationOnly: destination.id !== 'stockholm',
      prompt: null,
      speed: 0,
      worldFeatures: { roads: [], buildings: [] },
      vehiclePosition: { x: 0, y: 1, z: 0 },
      panels: { ...state.panels, globe: false, garage: false, missions: false },
      travelRevision: state.travelRevision + 1,
    }))
    persistProgress(get())
    return true
  },
  retryMap: () =>
    set((state) => ({
      connectionStatus: 'connecting',
      mapRetryRevision: state.mapRetryRevision + 1,
    })),
  setQualityTier: (qualityTier) => set({ qualityTier }),
  setVehiclePosition: (vehiclePosition) => set({ vehiclePosition: { ...vehiclePosition } }),
  setVehicleRef: (vehicleRef) => set({ vehicleRef }),
  setMoney: (money) => {
    set({ money })
    persistProgress(get())
  },
  setUpgrades: (upgrades) => {
    set({ upgrades: { ...upgrades } })
    persistProgress(get())
  },
  setCompletedMissionIds: (completedMissionIds) => {
    set({ completedMissionIds: [...completedMissionIds] })
    persistProgress(get())
  },
  setSelectedVehicle: (selectedVehicle) => {
    set({ selectedVehicle })
    persistProgress(get())
  },
  setSettings: (settings) => {
    set({ settings: { ...settings } })
    persistProgress(get())
  },
}))
