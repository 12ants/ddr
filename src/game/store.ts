import { create } from 'zustand'

import type { GeoPoint } from '../geo/coordinates'
import type { WorldFeatures } from '../geo/features'
import { DEFAULT_SAVE, serializeSave } from './persistence'
import {
  advanceMission,
  createMission,
  type Mission,
  type MissionType,
} from './missions'
import type { InteriorKind, PlayerMode, SaveData, UpgradeLevels } from './types'

export const SAVE_STORAGE_KEY = 'stockholm-drive-save'

export type ConnectionStatus = 'connecting' | 'online' | 'offline'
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
  setOrigin: (origin) => set({ origin: { ...origin } }),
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
