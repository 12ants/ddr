# Building Facade Variety Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add deterministic building colors, windows, doors, and roof details to the streamed world without increasing draw calls per facade element.

**Architecture:** A pure `buildingDetails` module converts building IDs and axis-aligned dimensions into stable palette and detail descriptors. `WorldGeometry` aggregates those descriptors for visible buildings and renders shared instanced meshes while retaining the existing per-building collision boxes.

**Tech Stack:** TypeScript, React Three Fiber, Three.js, React Three Rapier, Vitest

---

### Task 1: Define And Test Deterministic Facade Generation

**Files:**
- Create: `src/scene/buildingDetails.test.ts`
- Create: `src/scene/buildingDetails.ts`

- [ ] **Step 1: Write failing tests for deterministic palettes and valid details**

Create tests that call:

```ts
const details = createBuildingDetails({
  id: 'building-a',
  centerX: 10,
  centerZ: 20,
  width: 18,
  depth: 14,
  height: 18,
  detailLevel: 'full',
})
```

Assert that repeated calls are equal, different IDs select more than one
palette across a sample, a valid building has one door and one roof detail,
and window positions remain within the building's width, depth, and height.

- [ ] **Step 2: Run the focused test and confirm the expected failure**

Run: `npm test -- src/scene/buildingDetails.test.ts`

Expected: FAIL because `createBuildingDetails` and its types do not exist.

- [ ] **Step 3: Implement the minimal pure facade generator**

Create:

```ts
export type BuildingDetailInput = {
  id: string
  centerX: number
  centerZ: number
  width: number
  depth: number
  height: number
  detailLevel: 'full' | 'reduced'
}

export type DetailInstance = {
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
}

export type BuildingDetails = {
  wallColor: string
  windows: DetailInstance[]
  door: DetailInstance | null
  roof: DetailInstance | null
}

export function createBuildingDetails(input: BuildingDetailInput): BuildingDetails
```

Use a stable string hash, bounded floor/column counts, coordinated palettes,
one deterministic door facade, windows on eligible facades, and one roof cap
or penthouse descriptor. Return no instances for non-positive dimensions.

- [ ] **Step 4: Run the focused test and confirm it passes**

Run: `npm test -- src/scene/buildingDetails.test.ts`

Expected: PASS.

### Task 2: Add Quality Scaling Tests And Behavior

**Files:**
- Modify: `src/scene/buildingDetails.test.ts`
- Modify: `src/scene/buildingDetails.ts`

- [ ] **Step 1: Write failing tests for reduced and tiny-building output**

Assert that reduced detail generates fewer windows than full detail while
preserving a door and roof detail. Assert that tiny and invalid buildings
return bounded empty detail arrays rather than overlapping geometry.

- [ ] **Step 2: Run the focused test and confirm the expected failure**

Run: `npm test -- src/scene/buildingDetails.test.ts`

Expected: FAIL on reduced-density or tiny-building assertions.

- [ ] **Step 3: Implement detail-density and size guards**

Increase window spacing for `detailLevel: 'reduced'`, clamp rows and columns,
and omit windows or doors when their facade cannot fit the minimum margins.

- [ ] **Step 4: Run the focused test and confirm it passes**

Run: `npm test -- src/scene/buildingDetails.test.ts`

Expected: PASS.

### Task 3: Render Instanced Facade Details

**Files:**
- Create: `src/scene/DetailInstances.tsx`
- Modify: `src/scene/WorldGeometry.tsx`

- [ ] **Step 1: Add the reusable instanced-detail renderer**

Implement `DetailInstances` with an `instancedMesh`, a shared box geometry,
per-instance transforms, and per-instance colors. Update instance matrices and
colors in an effect and mark both buffers dirty.

- [ ] **Step 2: Aggregate building detail descriptors in `WorldGeometry`**

For each visible building, calculate its existing local bounding box once,
call `createBuildingDetails`, use the returned wall color for the collision
box, and collect windows, doors, and roof instances. Render one
`DetailInstances` component per detail type.

- [ ] **Step 3: Preserve quality and collision behavior**

Map `qualityTier === 'high'` to full detail and all other tiers to reduced
detail. Keep the existing visible-building distance filter, fixed rigid
bodies, road geometry, and ground collider unchanged.

- [ ] **Step 4: Run unit tests and build**

Run: `npm test`

Expected: all tests PASS.

Run: `npm run build`

Expected: TypeScript and Vite build PASS.

### Task 4: Final Verification

**Files:**
- Review: `src/scene/buildingDetails.ts`
- Review: `src/scene/DetailInstances.tsx`
- Review: `src/scene/WorldGeometry.tsx`

- [ ] **Step 1: Check formatting and accidental changes**

Run: `git diff --check`

Expected: no output.

- [ ] **Step 2: Re-run the complete verification set**

Run: `npm test && npm run build && git diff --check`

Expected: all tests and build PASS with no diff whitespace errors.

- [ ] **Step 3: Compare implementation with the design**

Confirm deterministic colors, windows, doors, roof variety, reduced-quality
density, instanced rendering, unchanged collision behavior, and no changes to
map ingestion or gameplay contracts.
