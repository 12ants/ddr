# Globe Drive Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable browser prototype where the player drives and walks through streamed Stockholm map data, completes taxi/delivery missions, enters selected buildings, buys vehicle upgrades, and fast-travels through a MapLibre globe.

**Architecture:** MapLibre owns longitude/latitude, vector-tile loading, the minimap, and the fast-travel globe. React Three Fiber and Rapier own a meter-based local gameplay bubble centered on a geographic origin; pure conversion and normalization modules bridge the two worlds, while a Zustand store owns gameplay and persisted progress.

**Tech Stack:** Vite 8, React 19, TypeScript, React Three Fiber 9, Drei 10, Three.js, MapLibre GL JS 5, React Three Rapier 2, Zustand 5, Vitest 4, Testing Library, Playwright.

---

## Scope and Delivery Order

This plan implements one vertical slice because map streaming, local physics,
missions, and building interaction must work together to prove the requested
game. Each task leaves a runnable and testable increment:

1. Project shell and test harness.
2. Geographic coordinates, gameplay state, and persistence.
3. MapLibre minimap plus streamed-feature normalization.
4. R3F gameplay bubble and fallback Stockholm district.
5. Arcade vehicle and chase camera.
6. On-foot player and vehicle entry/exit.
7. Interactable buildings and reusable interiors.
8. Taxi/delivery missions and route guidance.
9. Garage economy and persistent upgrades.
10. Globe fast travel and exploration destinations.
11. Resilience, adaptive quality, and complete browser verification.

## File Structure

### Application Shell

- `package.json`: scripts and pinned dependency ranges.
- `vite.config.ts`: Vite and Vitest configuration.
- `playwright.config.ts`: browser-test configuration and web server.
- `src/main.tsx`: application entry point.
- `src/App.tsx`: top-level map, canvas, HUD, and modal composition.
- `src/styles.css`: full-screen layout, HUD, menus, and responsive rules.

### Geographic and Map Data

- `src/geo/coordinates.ts`: longitude/latitude and local-meter conversion.
- `src/geo/features.ts`: normalized road/building/water feature types.
- `src/geo/normalizeMapFeatures.ts`: MapLibre feature normalization and dedupe.
- `src/geo/fallbackStockholm.ts`: deterministic offline Stockholm-like district.
- `src/map/MapLibreWorld.tsx`: minimap/globe lifecycle and feature publication.
- `src/map/mapStyle.ts`: token-free default style and environment override.

### State and Gameplay

- `src/game/types.ts`: shared gameplay types.
- `src/game/store.ts`: Zustand runtime state and actions.
- `src/game/persistence.ts`: versioned save parsing and serialization.
- `src/game/missions.ts`: mission creation and transition rules.
- `src/game/upgrades.ts`: upgrade costs and resulting vehicle stats.
- `src/game/destinations.ts`: Stockholm start and global fast-travel locations.
- `src/game/controls.ts`: keyboard state hook shared by car and player.

### R3F Scene

- `src/scene/GameScene.tsx`: canvas content and mode composition.
- `src/scene/GameplayBubble.tsx`: active local feature rendering.
- `src/scene/WorldGeometry.tsx`: generated roads, buildings, ground, and water.
- `src/scene/Vehicle.tsx`: Rapier arcade car and exposed vehicle runtime.
- `src/scene/Player.tsx`: Rapier on-foot controller.
- `src/scene/FollowCamera.tsx`: chase/follow camera modes.
- `src/scene/Interactions.tsx`: nearest-interaction detection and action routing.
- `src/scene/Interior.tsx`: reusable shop, garage, and destination interiors.
- `src/scene/markers.tsx`: mission and door markers.

### Interface and Tests

- `src/ui/Hud.tsx`: speed, money, durability, objective, controls, and prompts.
- `src/ui/MissionPanel.tsx`: mission acceptance.
- `src/ui/GaragePanel.tsx`: upgrade purchases.
- `src/ui/SettingsPanel.tsx`: persisted audio and visual-quality preferences.
- `src/ui/GlobePanel.tsx`: fast-travel MapLibre globe.
- `src/test/setup.ts`: DOM test setup.
- `src/**/*.test.ts`: focused domain unit tests.
- `tests/game.spec.ts`: Playwright critical-path coverage.

## Task 1: Scaffold the Runnable Project

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `playwright.config.ts`
- Create: `tsconfig.json`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/test/setup.ts`
- Create: `src/App.test.tsx`

- [ ] **Step 1: Write the failing application-shell test**

```tsx
// src/App.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./map/MapLibreWorld', () => ({ default: () => <div data-testid="maplibre-world" /> }))
vi.mock('./scene/GameScene', () => ({ default: () => <div data-testid="game-scene" /> }))

describe('App', () => {
  it('mounts the map, game scene, and title', () => {
    render(<App />)
    expect(screen.getByText('STOCKHOLM DRIVE')).toBeInTheDocument()
    expect(screen.getByTestId('maplibre-world')).toBeInTheDocument()
    expect(screen.getByTestId('game-scene')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Create project configuration and run the test to verify it fails**

```json
// package.json
{
  "name": "stockholm-drive",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "preview": "vite preview"
  },
  "dependencies": {
    "@react-three/drei": "^10.7.7",
    "@react-three/fiber": "^9.6.1",
    "@react-three/rapier": "^2.2.0",
    "maplibre-gl": "^5.24.0",
    "react": "^19.2.7",
    "react-dom": "^19.2.7",
    "three": "^0.184.0",
    "zustand": "^5.0.14"
  },
  "devDependencies": {
    "@playwright/test": "^1.60.0",
    "@testing-library/jest-dom": "^6.9.1",
    "@testing-library/react": "^16.3.2",
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0",
    "@vitejs/plugin-react": "^6.0.2",
    "jsdom": "^29.1.1",
    "typescript": "^6.0.3",
    "vite": "^8.0.16",
    "vitest": "^4.1.8"
  }
}
```

```ts
// vite.config.ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

Run: `npm install && npm test -- src/App.test.tsx`

Expected: FAIL because `App`, `MapLibreWorld`, and `GameScene` do not exist.

- [ ] **Step 3: Add the minimal application shell**

```tsx
// src/App.tsx
import MapLibreWorld from './map/MapLibreWorld'
import GameScene from './scene/GameScene'
import './styles.css'

export default function App() {
  return (
    <main className="app-shell">
      <MapLibreWorld />
      <GameScene />
      <header className="brand">STOCKHOLM DRIVE</header>
    </main>
  )
}
```

```tsx
// src/map/MapLibreWorld.tsx
export default function MapLibreWorld() {
  return <div className="minimap" data-testid="maplibre-world" />
}
```

```tsx
// src/scene/GameScene.tsx
export default function GameScene() {
  return <div className="game-scene" data-testid="game-scene" />
}
```

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

```ts
// src/test/setup.ts
import '@testing-library/jest-dom/vitest'
```

Add `index.html`, `tsconfig.json`, `playwright.config.ts`, and full-screen
`src/styles.css`; configure Playwright to start `npm run dev -- --host 127.0.0.1`.

- [ ] **Step 4: Verify the shell**

Run: `npm test -- src/App.test.tsx && npm run build`

Expected: test PASS and Vite production build succeeds.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json index.html vite.config.ts playwright.config.ts tsconfig.json src
git commit -m "Scaffold Stockholm Drive app"
```

## Task 2: Add Geographic Coordinates, Store, and Persistence

**Files:**
- Create: `src/geo/coordinates.ts`
- Create: `src/geo/coordinates.test.ts`
- Create: `src/game/types.ts`
- Create: `src/game/persistence.ts`
- Create: `src/game/persistence.test.ts`
- Create: `src/game/store.ts`

- [ ] **Step 1: Write failing coordinate and persistence tests**

```ts
// src/geo/coordinates.test.ts
import { describe, expect, it } from 'vitest'
import { geoToLocal, localToGeo } from './coordinates'

describe('coordinate conversion', () => {
  it('round trips Stockholm coordinates within one centimeter', () => {
    const origin = { lng: 18.0686, lat: 59.3293 }
    const target = { lng: 18.0701, lat: 59.3302 }
    const result = localToGeo(geoToLocal(target, origin), origin)
    expect(result.lng).toBeCloseTo(target.lng, 7)
    expect(result.lat).toBeCloseTo(target.lat, 7)
  })
})
```

```ts
// src/game/persistence.test.ts
import { describe, expect, it } from 'vitest'
import { parseSave, serializeSave } from './persistence'

describe('persistence', () => {
  it('falls back when save JSON is invalid', () => {
    expect(parseSave('{bad json').money).toBe(500)
  })

  it('round trips progress', () => {
    const save = parseSave(null)
    save.money = 900
    expect(parseSave(serializeSave(save)).money).toBe(900)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/geo/coordinates.test.ts src/game/persistence.test.ts`

Expected: FAIL because the modules do not exist.

- [ ] **Step 3: Implement the coordinate and persistence contracts**

```ts
// src/geo/coordinates.ts
export type GeoPoint = { lng: number; lat: number }
export type LocalPoint = { x: number; z: number }

const EARTH_RADIUS_METERS = 6_378_137

export function geoToLocal(point: GeoPoint, origin: GeoPoint): LocalPoint {
  const latitudeScale = Math.PI / 180
  return {
    x: (point.lng - origin.lng) * latitudeScale * EARTH_RADIUS_METERS
      * Math.cos(origin.lat * latitudeScale),
    z: -(point.lat - origin.lat) * latitudeScale * EARTH_RADIUS_METERS,
  }
}

export function localToGeo(point: LocalPoint, origin: GeoPoint): GeoPoint {
  const latitudeScale = Math.PI / 180
  return {
    lng: origin.lng + point.x / (
      latitudeScale * EARTH_RADIUS_METERS * Math.cos(origin.lat * latitudeScale)
    ),
    lat: origin.lat - point.z / (latitudeScale * EARTH_RADIUS_METERS),
  }
}
```

```ts
// src/game/types.ts
import type { GeoPoint } from '../geo/coordinates'

export type PlayerMode = 'driving' | 'walking' | 'interior'
export type InteriorKind = 'shop' | 'garage' | 'destination'
export type UpgradeKey = 'speed' | 'grip' | 'durability'
export type UpgradeLevels = Record<UpgradeKey, number>

export type SaveData = {
  version: 1
  money: number
  upgrades: UpgradeLevels
  location: GeoPoint
  completedMissionIds: string[]
  selectedVehicle: 'compact'
  settings: {
    quality: 'auto' | 'low' | 'high'
    volume: number
  }
}
```

```ts
// src/game/persistence.ts
import type { SaveData } from './types'

export const DEFAULT_SAVE: SaveData = {
  version: 1,
  money: 500,
  upgrades: { speed: 0, grip: 0, durability: 0 },
  location: { lng: 18.0686, lat: 59.3293 },
  completedMissionIds: [],
  selectedVehicle: 'compact',
  settings: { quality: 'auto', volume: 0.7 },
}

export function parseSave(raw: string | null): SaveData {
  try {
    const value = raw ? JSON.parse(raw) : null
    if (value?.version !== 1 || typeof value.money !== 'number') return structuredClone(DEFAULT_SAVE)
    return { ...structuredClone(DEFAULT_SAVE), ...value }
  } catch {
    return structuredClone(DEFAULT_SAVE)
  }
}

export function serializeSave(save: SaveData) {
  return JSON.stringify(save)
}
```

Implement `src/game/store.ts` with `create<GameState>()`, actions for setting
origin/location/mode/features/speed/durability/prompt/panels, and progress
actions that write the versioned save to `localStorage`.

- [ ] **Step 4: Run tests and build**

Run: `npm test -- src/geo/coordinates.test.ts src/game/persistence.test.ts && npm run build`

Expected: tests PASS and build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/geo src/game
git commit -m "Add geographic state and persistence"
```

## Task 3: Stream and Normalize MapLibre Features

**Files:**
- Create: `src/geo/features.ts`
- Create: `src/geo/normalizeMapFeatures.ts`
- Create: `src/geo/normalizeMapFeatures.test.ts`
- Create: `src/map/mapStyle.ts`
- Replace: `src/map/MapLibreWorld.tsx`

- [ ] **Step 1: Write the failing feature-normalization test**

```ts
// src/geo/normalizeMapFeatures.test.ts
import { describe, expect, it } from 'vitest'
import { normalizeMapFeatures } from './normalizeMapFeatures'

describe('normalizeMapFeatures', () => {
  it('deduplicates buildings and classifies roads', () => {
    const building = {
      id: 7,
      geometry: { type: 'Polygon', coordinates: [[[18, 59], [18.001, 59], [18.001, 59.001], [18, 59]]] },
      properties: { render_height: 16 },
    }
    const road = {
      id: 9,
      geometry: { type: 'LineString', coordinates: [[18, 59], [18.002, 59.002]] },
      properties: { class: 'primary' },
    }
    const result = normalizeMapFeatures([building, building], [road])
    expect(result.buildings).toHaveLength(1)
    expect(result.buildings[0].height).toBe(16)
    expect(result.roads[0].width).toBeGreaterThan(7)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/geo/normalizeMapFeatures.test.ts`

Expected: FAIL because normalization is missing.

- [ ] **Step 3: Implement normalization and the live MapLibre minimap**

```ts
// src/geo/features.ts
import type { GeoPoint } from './coordinates'

export type RoadFeature = { id: string; path: GeoPoint[]; width: number }
export type BuildingFeature = { id: string; footprint: GeoPoint[]; height: number }
export type WorldFeatures = { roads: RoadFeature[]; buildings: BuildingFeature[] }
```

Implement `normalizeMapFeatures(buildings, roads)` to:

- Accept MapLibre `MapGeoJSONFeature`-like objects.
- Flatten polygon/line geometries into the types above.
- Dedupe using source feature id, then a stable coordinate-derived key.
- Clamp building heights to `6..80` meters.
- Map road classes to widths: motorway `12`, primary `10`, secondary `8`,
  tertiary `7`, street `6`, service `4`, path `2`.

```ts
// src/map/mapStyle.ts
export const MAP_STYLE =
  import.meta.env.VITE_MAP_STYLE_URL
  ?? 'https://tiles.openfreemap.org/styles/liberty'
```

Replace `MapLibreWorld` with a MapLibre instance centered on Stockholm. On
`idle`, call:

```ts
const buildings = map.querySourceFeatures('openmaptiles', { sourceLayer: 'building' })
const roads = map.querySourceFeatures('openmaptiles', { sourceLayer: 'transportation' })
setWorldFeatures(normalizeMapFeatures(buildings, roads))
setConnectionStatus('online')
```

Keep it as the visible minimap, synchronize its center from the store, disable
keyboard controls so gameplay owns input, and report map errors as
`connectionStatus: 'offline'`.

- [ ] **Step 4: Verify normalization and build**

Run: `npm test -- src/geo/normalizeMapFeatures.test.ts && npm run build`

Expected: test PASS and build succeeds with MapLibre CSS bundled.

- [ ] **Step 5: Commit**

```bash
git add src/geo src/map src/game/store.ts
git commit -m "Stream MapLibre world features"
```

## Task 4: Render the Gameplay Bubble and Offline District

**Files:**
- Create: `src/geo/fallbackStockholm.ts`
- Create: `src/geo/fallbackStockholm.test.ts`
- Replace: `src/scene/GameScene.tsx`
- Create: `src/scene/GameplayBubble.tsx`
- Create: `src/scene/WorldGeometry.tsx`

- [ ] **Step 1: Write the failing fallback-district test**

```ts
// src/geo/fallbackStockholm.test.ts
import { describe, expect, it } from 'vitest'
import { createFallbackStockholm } from './fallbackStockholm'

describe('fallback Stockholm district', () => {
  it('provides a drivable connected district and buildings', () => {
    const world = createFallbackStockholm({ lng: 18.0686, lat: 59.3293 })
    expect(world.roads.length).toBeGreaterThanOrEqual(8)
    expect(world.buildings.length).toBeGreaterThanOrEqual(20)
    expect(world.roads.every((road) => road.path.length >= 2)).toBe(true)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/geo/fallbackStockholm.test.ts`

Expected: FAIL because the fallback generator is missing.

- [ ] **Step 3: Implement the fallback and R3F scene**

Implement `createFallbackStockholm(origin)` as a deterministic grid with two
diagonal arterials, blocks of 3-6 story buildings, and geographic coordinates
produced via `localToGeo`.

Replace `GameScene` with:

```tsx
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import GameplayBubble from './GameplayBubble'

export default function GameScene() {
  return (
    <Canvas shadows camera={{ position: [0, 18, 24], fov: 55 }}>
      <color attach="background" args={['#91b5c8']} />
      <ambientLight intensity={0.7} />
      <directionalLight castShadow position={[80, 120, 40]} intensity={2.2} />
      <Physics gravity={[0, -20, 0]}>
        <GameplayBubble />
      </Physics>
    </Canvas>
  )
}
```

`GameplayBubble` chooses streamed features when at least eight roads and twelve
buildings exist; otherwise it uses the fallback. `WorldGeometry` converts all
coordinates with `geoToLocal`, draws a large ground plane, road strips, and
extruded building meshes, and adds fixed Rapier cuboid colliders using each
building footprint's local bounding box.

- [ ] **Step 4: Verify the fallback and scene build**

Run: `npm test -- src/geo/fallbackStockholm.test.ts && npm run build`

Expected: test PASS and R3F/Rapier production build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/geo/fallbackStockholm* src/scene
git commit -m "Render streamed gameplay bubble"
```

## Task 5: Add the Arcade Vehicle and Chase Camera

**Files:**
- Create: `src/game/controls.ts`
- Create: `src/game/upgrades.ts`
- Create: `src/game/upgrades.test.ts`
- Create: `src/scene/Vehicle.tsx`
- Create: `src/scene/FollowCamera.tsx`
- Modify: `src/scene/GameplayBubble.tsx`

- [ ] **Step 1: Write the failing vehicle-stat test**

```ts
// src/game/upgrades.test.ts
import { describe, expect, it } from 'vitest'
import { getVehicleStats } from './upgrades'

describe('vehicle upgrades', () => {
  it('increases speed, grip, and durability independently', () => {
    const base = getVehicleStats({ speed: 0, grip: 0, durability: 0 })
    const tuned = getVehicleStats({ speed: 2, grip: 1, durability: 3 })
    expect(tuned.maxSpeed).toBeGreaterThan(base.maxSpeed)
    expect(tuned.steeringGrip).toBeGreaterThan(base.steeringGrip)
    expect(tuned.maxDurability).toBeGreaterThan(base.maxDurability)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/game/upgrades.test.ts`

Expected: FAIL because upgrade calculations are missing.

- [ ] **Step 3: Implement controls, vehicle stats, car, and camera**

```ts
// src/game/upgrades.ts
import type { UpgradeLevels } from './types'

export function getVehicleStats(levels: UpgradeLevels) {
  return {
    maxSpeed: 22 + levels.speed * 4,
    acceleration: 18 + levels.speed * 2,
    steeringGrip: 3.2 + levels.grip * 0.55,
    maxDurability: 100 + levels.durability * 30,
  }
}

export function upgradeCost(level: number) {
  return 300 * (level + 1)
}
```

Implement `useControls()` with stable key state for WASD/arrows, Space, E, and
F. Implement `Vehicle` as a dynamic Rapier rigid body with locked X/Z rotation:

- Read throttle, brake/reverse, steering, and handbrake each frame.
- Apply forward velocity capped by `maxSpeed`.
- Rotate around Y based on speed and `steeringGrip`.
- Reduce lateral velocity every frame for arcade grip.
- On a collision whose relative impact speed exceeds 8 m/s, subtract
  `round((impactSpeed - 8) * 2)` durability with a 500 ms damage cooldown.
- Publish geographic location, speed, durability, and a `vehicleRef` runtime
  handle into the store.
- Render a clean low-poly car body, cabin, lights, and four wheels.

Implement `FollowCamera` to read the active vehicle/player object and smoothly
lerp to a chase position without owning physics state.

- [ ] **Step 4: Verify vehicle stats and build**

Run: `npm test -- src/game/upgrades.test.ts && npm run build`

Expected: test PASS and build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/game/controls.ts src/game/upgrades* src/scene/Vehicle.tsx src/scene/FollowCamera.tsx src/scene/GameplayBubble.tsx
git commit -m "Add arcade driving and chase camera"
```

## Task 6: Add On-Foot Movement and Vehicle Entry/Exit

**Files:**
- Create: `src/game/transitions.ts`
- Create: `src/game/transitions.test.ts`
- Create: `src/scene/Player.tsx`
- Modify: `src/scene/Vehicle.tsx`
- Modify: `src/scene/FollowCamera.tsx`
- Modify: `src/scene/GameplayBubble.tsx`

- [ ] **Step 1: Write the failing transition-rule test**

```ts
// src/game/transitions.test.ts
import { describe, expect, it } from 'vitest'
import { canEnterVehicle, canExitVehicle } from './transitions'

describe('vehicle transitions', () => {
  it('requires proximity to enter and a nearly stopped car to exit', () => {
    expect(canEnterVehicle(2.4)).toBe(true)
    expect(canEnterVehicle(4)).toBe(false)
    expect(canExitVehicle(0.6)).toBe(true)
    expect(canExitVehicle(3)).toBe(false)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/game/transitions.test.ts`

Expected: FAIL because transition rules are missing.

- [ ] **Step 3: Implement walking and physical entry/exit**

```ts
// src/game/transitions.ts
export const ENTER_DISTANCE = 3
export const EXIT_MAX_SPEED = 1.2

export const canEnterVehicle = (distance: number) => distance <= ENTER_DISTANCE
export const canExitVehicle = (speed: number) => speed <= EXIT_MAX_SPEED
```

Implement `Player` as a kinematic Rapier capsule with camera-relative WASD
movement. When driving and E is pressed below `EXIT_MAX_SPEED`, place the player
beside the car and switch to `walking`. When walking and E is pressed within
`ENTER_DISTANCE`, hide/disable the player body and switch to `driving`.
`FollowCamera` follows the current controlled body. Publish visible prompts:
`Press E to exit vehicle` and `Press E to enter vehicle`.

- [ ] **Step 4: Verify transitions and build**

Run: `npm test -- src/game/transitions.test.ts && npm run build`

Expected: test PASS and build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/game/transitions* src/scene
git commit -m "Add walking and vehicle transitions"
```

## Task 7: Add Interactive Buildings and Interiors

**Files:**
- Create: `src/game/interactions.ts`
- Create: `src/game/interactions.test.ts`
- Create: `src/scene/Interactions.tsx`
- Create: `src/scene/Interior.tsx`
- Create: `src/scene/markers.tsx`
- Modify: `src/scene/GameplayBubble.tsx`

- [ ] **Step 1: Write the failing nearest-interaction test**

```ts
// src/game/interactions.test.ts
import { describe, expect, it } from 'vitest'
import { nearestInteraction } from './interactions'

describe('nearestInteraction', () => {
  it('returns only a nearby interaction', () => {
    const points = [
      { id: 'garage', kind: 'garage' as const, x: 2, z: 0 },
      { id: 'shop', kind: 'shop' as const, x: 8, z: 0 },
    ]
    expect(nearestInteraction({ x: 0, z: 0 }, points, 3)?.id).toBe('garage')
    expect(nearestInteraction({ x: 20, z: 0 }, points, 3)).toBeNull()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/game/interactions.test.ts`

Expected: FAIL because interaction selection is missing.

- [ ] **Step 3: Implement exterior markers and reusable interiors**

Define three authored Stockholm interaction points near the start:

- `garage-norrmalm`: garage.
- `shop-gamla-stan`: shop.
- `delivery-office`: mission destination.

Implement `nearestInteraction` using squared distance. `Interactions` displays a
marker at each local position and sets a prompt while walking within three
meters. Pressing E switches to `interior`, stores the interior kind and exterior
return position, and renders `Interior` instead of the exterior bubble.

`Interior` renders one reusable room with distinct colors/signage per kind, an
interaction counter, and an exit marker. Pressing E at the exit restores the
exterior origin, player position, and `walking` mode.
The shop counter repairs the vehicle to its current maximum durability for 100
currency, with a disabled state when the player cannot afford the repair.

- [ ] **Step 4: Verify interactions and build**

Run: `npm test -- src/game/interactions.test.ts && npm run build`

Expected: test PASS and build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/game/interactions* src/scene
git commit -m "Add building interactions and interiors"
```

## Task 8: Add Taxi/Delivery Missions, HUD, and Route Guidance

**Files:**
- Create: `src/game/missions.ts`
- Create: `src/game/missions.test.ts`
- Create: `src/ui/Hud.tsx`
- Create: `src/ui/MissionPanel.tsx`
- Modify: `src/App.tsx`
- Modify: `src/map/MapLibreWorld.tsx`
- Modify: `src/scene/Interactions.tsx`

- [ ] **Step 1: Write the failing mission-state test**

```ts
// src/game/missions.test.ts
import { describe, expect, it } from 'vitest'
import { advanceMission, createMission } from './missions'

describe('missions', () => {
  it('advances a delivery through pickup and destination', () => {
    const mission = createMission('delivery', 1000)
    const carrying = advanceMission(mission, 'pickup')
    const complete = advanceMission(carrying, 'destination')
    expect(carrying.stage).toBe('deliver')
    expect(complete.stage).toBe('complete')
    expect(complete.reward).toBeGreaterThan(0)
  })

  it('ignores invalid transitions', () => {
    const mission = createMission('taxi', 1000)
    expect(advanceMission(mission, 'destination')).toEqual(mission)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/game/missions.test.ts`

Expected: FAIL because the mission state machine is missing.

- [ ] **Step 3: Implement mission flow and visible HUD**

Implement typed mission stages:

- Delivery: `pickup -> deliver -> complete`.
- Taxi: `pickup -> dropoff -> complete`.

Rewards are `200 + round(distanceMeters * 0.15)` with a maximum 25% time bonus.
On completion, credit money once and record the mission id.

`MissionPanel` offers one taxi and one delivery job. `Hud` always shows money,
speed, durability, mode, controls, current objective, connection warning, and
interaction prompt. `MapLibreWorld` adds/updates a GeoJSON route source
containing a straight route from the player location through remaining mission
points; `markers.tsx` renders the same targets in the R3F bubble.

- [ ] **Step 4: Verify missions and build**

Run: `npm test -- src/game/missions.test.ts && npm run build`

Expected: test PASS and build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/game/missions* src/ui src/App.tsx src/map/MapLibreWorld.tsx src/scene
git commit -m "Add missions and route HUD"
```

## Task 9: Add Garage Purchases and Persistent Vehicle Upgrades

**Files:**
- Create: `src/game/economy.ts`
- Create: `src/game/economy.test.ts`
- Create: `src/ui/GaragePanel.tsx`
- Create: `src/ui/SettingsPanel.tsx`
- Modify: `src/App.tsx`
- Modify: `src/game/store.ts`
- Modify: `src/scene/Interior.tsx`
- Modify: `src/scene/Vehicle.tsx`

- [ ] **Step 1: Write the failing purchase test**

```ts
// src/game/economy.test.ts
import { describe, expect, it } from 'vitest'
import { purchaseUpgrade } from './economy'

describe('purchaseUpgrade', () => {
  it('deducts money and increments the selected upgrade', () => {
    const result = purchaseUpgrade(1000, { speed: 0, grip: 0, durability: 0 }, 'speed')
    expect(result.ok).toBe(true)
    expect(result.money).toBe(700)
    expect(result.upgrades.speed).toBe(1)
  })

  it('rejects purchases without enough money', () => {
    expect(purchaseUpgrade(100, { speed: 0, grip: 0, durability: 0 }, 'speed').ok).toBe(false)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/game/economy.test.ts`

Expected: FAIL because purchase behavior is missing.

- [ ] **Step 3: Implement garage UI and upgrade persistence**

Implement `purchaseUpgrade` as a pure operation using `upgradeCost`. Cap each
upgrade at level five. Open `GaragePanel` only from the garage interior
counter. Show current level, next cost, resulting stat, and disabled reasons.
Successful purchases update the store, immediately affect `Vehicle`, and save
progress. On startup, hydrate the store from `localStorage`. Add a settings
panel with persisted `auto`/`low`/`high` quality and volume controls; quality
overrides feed `AdaptiveQuality`, and volume is stored even though the first
milestone has no required audio assets.

- [ ] **Step 4: Verify economy, persistence, and build**

Run: `npm test -- src/game/economy.test.ts src/game/persistence.test.ts src/game/upgrades.test.ts && npm run build`

Expected: tests PASS and build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/game src/ui/GaragePanel.tsx src/ui/SettingsPanel.tsx src/App.tsx src/scene
git commit -m "Add garage economy and upgrades"
```

## Task 10: Add Globe Fast Travel and Exploration Destinations

**Files:**
- Create: `src/game/destinations.ts`
- Create: `src/game/destinations.test.ts`
- Create: `src/ui/GlobePanel.tsx`
- Modify: `src/App.tsx`
- Modify: `src/game/store.ts`
- Modify: `src/map/MapLibreWorld.tsx`

- [ ] **Step 1: Write the failing destination-validation test**

```ts
// src/game/destinations.test.ts
import { describe, expect, it } from 'vitest'
import { DESTINATIONS, isValidDestination } from './destinations'

describe('fast travel destinations', () => {
  it('contains Stockholm and validates finite coordinates', () => {
    expect(DESTINATIONS.some((destination) => destination.id === 'stockholm')).toBe(true)
    expect(isValidDestination({ lng: 18.0686, lat: 59.3293 })).toBe(true)
    expect(isValidDestination({ lng: Number.NaN, lat: 59 })).toBe(false)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/game/destinations.test.ts`

Expected: FAIL because destinations are missing.

- [ ] **Step 3: Implement the MapLibre globe and travel action**

Define Stockholm, New York, Los Angeles, Tokyo, and Cape Town destinations.
`GlobePanel` creates a second MapLibre map using `projection: { type: 'globe' }`
and clickable destination markers. Fast travel:

1. Validates finite longitude/latitude in range.
2. Closes active missions and interiors.
3. Sets the new origin and player location.
4. Resets local player/vehicle transforms.
5. Marks non-Stockholm locations as `explorationOnly`.
6. Persists the new location.

In exploration-only mode, keep driving, walking, and exterior streaming active;
hide Stockholm mission and authored-interior actions.

- [ ] **Step 4: Verify destinations and build**

Run: `npm test -- src/game/destinations.test.ts && npm run build`

Expected: test PASS and build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/game/destinations* src/game/store.ts src/ui/GlobePanel.tsx src/App.tsx src/map/MapLibreWorld.tsx
git commit -m "Add globe fast travel"
```

## Task 11: Add Recenter Logic, Failure Handling, and Adaptive Quality

**Files:**
- Create: `src/geo/recenter.ts`
- Create: `src/geo/recenter.test.ts`
- Create: `src/scene/AdaptiveQuality.tsx`
- Modify: `src/scene/GameplayBubble.tsx`
- Modify: `src/scene/WorldGeometry.tsx`
- Modify: `src/map/MapLibreWorld.tsx`
- Modify: `src/ui/Hud.tsx`

- [ ] **Step 1: Write the failing recenter test**

```ts
// src/geo/recenter.test.ts
import { describe, expect, it } from 'vitest'
import { shouldRecenter, shiftForNewOrigin } from './recenter'

describe('recenter', () => {
  it('recenters after 500 meters and preserves geographic position', () => {
    expect(shouldRecenter({ x: 501, z: 0 })).toBe(true)
    expect(shouldRecenter({ x: 200, z: 200 })).toBe(false)
    expect(shiftForNewOrigin(
      { lng: 18.0686, lat: 59.3293 },
      { lng: 18.0696, lat: 59.3293 },
    ).x).toBeLessThan(0)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/geo/recenter.test.ts`

Expected: FAIL because recenter behavior is missing.

- [ ] **Step 3: Implement recentering, connection fallback, and quality scaling**

Recenter when the controlled body's local distance exceeds 500 meters. Convert
its local position to geographic coordinates, set that as the new origin, and
shift vehicle/player/camera local transforms by the inverse origin delta in the
same frame.

Retain the last valid streamed feature set during map errors. If startup has no
features, use `fallbackStockholm`. Show a non-blocking offline warning and a
retry button that calls `map.triggerRepaint()` and recenters the minimap.

`AdaptiveQuality` tracks a rolling frame-time average when quality is `auto`.
After four seconds below 45 FPS, reduce DPR to 1, disable shadows, and reduce
building render distance. After eight seconds above 55 FPS, restore normal
quality. The `low` and `high` settings force the corresponding quality tier.

- [ ] **Step 4: Run focused and full verification**

Run: `npm test -- src/geo/recenter.test.ts && npm test && npm run build`

Expected: all unit tests PASS and build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/geo/recenter* src/scene src/map/MapLibreWorld.tsx src/ui/Hud.tsx
git commit -m "Add world recentering and resilience"
```

## Task 12: Add Browser Tests and Finish the Playable Slice

**Files:**
- Create: `tests/game.spec.ts`
- Modify: `src/game/store.ts`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Modify: any implementation files exposed by browser verification

- [ ] **Step 1: Add deterministic debug hooks and write failing browser tests**

Expose a development/test-only `window.__game` object with:

```ts
type GameDebug = {
  getState: () => GameState
  teleport: (lng: number, lat: number) => void
  setMode: (mode: PlayerMode) => void
  enterInterior: (kind: InteriorKind) => void
  exitInterior: () => void
  completeMissionStep: () => void
}
```

```ts
// tests/game.spec.ts
import { expect, test } from '@playwright/test'

test('loads a playable Stockholm scene without a private token', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('STOCKHOLM DRIVE')).toBeVisible()
  await expect(page.getByText(/WASD/)).toBeVisible()
  await expect.poll(() => page.evaluate(() => window.__game.getState().worldFeatures.roads.length)).toBeGreaterThan(0)
})

test('completes a delivery and persists a garage upgrade', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /delivery/i }).click()
  await page.evaluate(() => {
    window.__game.completeMissionStep()
    window.__game.completeMissionStep()
  })
  await expect.poll(() => page.evaluate(() => window.__game.getState().money)).toBeGreaterThan(500)
  await page.evaluate(() => window.__game.getState().purchaseUpgrade('speed'))
  const level = await page.evaluate(() => window.__game.getState().upgrades.speed)
  await page.reload()
  await expect.poll(() => page.evaluate(() => window.__game.getState().upgrades.speed)).toBe(level)
})

test('leaves the car, enters a building, returns outside, and re-enters the car', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.__game.setMode('walking'))
  await expect.poll(() => page.evaluate(() => window.__game.getState().mode)).toBe('walking')
  await page.evaluate(() => window.__game.enterInterior('shop'))
  await expect.poll(() => page.evaluate(() => window.__game.getState().mode)).toBe('interior')
  await page.evaluate(() => window.__game.exitInterior())
  await page.evaluate(() => window.__game.setMode('driving'))
  await expect.poll(() => page.evaluate(() => window.__game.getState().mode)).toBe('driving')
})

test('fast travels to an exploration destination', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /globe/i }).click()
  await page.getByRole('button', { name: /new york/i }).click()
  await expect.poll(() => page.evaluate(() => window.__game.getState().explorationOnly)).toBe(true)
})

test('keeps the mobile HUD readable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByText('STOCKHOLM DRIVE')).toBeVisible()
  await expect(page.getByTestId('minimap')).toBeVisible()
  await expect(page.getByTestId('hud')).toBeVisible()
})
```

- [ ] **Step 2: Run browser tests to verify they fail**

Run: `npx playwright install chromium && npm run test:e2e`

Expected: FAIL until debug hooks, accessible buttons, and flow wiring are
complete.

- [ ] **Step 3: Complete browser-visible flows and responsive UI**

Wire the debug hooks only when `import.meta.env.DEV` or
`import.meta.env.MODE === 'test'`. Add accessible names to all buttons and
panels. Finish responsive CSS so the minimap, HUD, prompt, and panels remain
readable at 390x844 and desktop widths. Fix any browser-observed blank canvas,
console exception, mission transition, interior return, or travel reset issue
without weakening assertions.

- [ ] **Step 4: Run complete verification**

Run:

```bash
npm test
npm run test:e2e
npm run build
git diff --check
```

Expected: all unit tests PASS, all Playwright tests PASS, production build
succeeds, and `git diff --check` prints no errors.

- [ ] **Step 5: Commit**

```bash
git add tests src playwright.config.ts
git commit -m "Verify playable Stockholm Drive slice"
```

## Completion Checklist

- [ ] The app starts without a private map token.
- [ ] MapLibre displays a minimap and streams OpenMapTiles roads/buildings.
- [ ] A deterministic district remains playable when map data is unavailable.
- [ ] The player can drive, leave the vehicle, walk, and re-enter it.
- [ ] Selected Stockholm buildings open reusable interiors.
- [ ] Taxi and delivery jobs pay rewards.
- [ ] Garage purchases immediately change and persist vehicle stats.
- [ ] Globe fast travel reaches exploration-only destinations.
- [ ] World recentering does not visibly jump the controlled body or camera.
- [ ] Unit tests, browser tests, production build, and diff checks pass.
