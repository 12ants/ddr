export type BuildingDetailLevel = 'full' | 'reduced'

export type BuildingDetailInput = {
  id: string
  centerX: number
  centerZ: number
  width: number
  depth: number
  height: number
  detailLevel: BuildingDetailLevel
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
  doorAccents: DetailInstance[]
  roof: DetailInstance | null
}

type Facade = 'north' | 'east' | 'south' | 'west'

type Palette = {
  wall: string
  roof: string
  trim: string
  door: string
  window: string
  litWindow: string
}

const PALETTES: Palette[] = [
  {
    wall: '#d8a46f',
    roof: '#705b55',
    trim: '#ead8b8',
    door: '#39546a',
    window: '#c7e3ef',
    litWindow: '#ffe9a8',
  },
  {
    wall: '#e8d7b7',
    roof: '#7c7167',
    trim: '#f4ead6',
    door: '#7b3f36',
    window: '#d2e8f0',
    litWindow: '#fff0ba',
  },
  {
    wall: '#b86e58',
    roof: '#625955',
    trim: '#e2c4ad',
    door: '#36564c',
    window: '#bcdce8',
    litWindow: '#ffdf94',
  },
  {
    wall: '#d2c8b8',
    roof: '#59626a',
    trim: '#eee7d9',
    door: '#57456d',
    window: '#c5e0ea',
    litWindow: '#fff1bd',
  },
  {
    wall: '#b7c5c2',
    roof: '#53615f',
    trim: '#e5ece7',
    door: '#6d4336',
    window: '#c0dfe6',
    litWindow: '#ffe7a2',
  },
  {
    wall: '#dfb7a7',
    roof: '#765c5b',
    trim: '#f2ddd1',
    door: '#3e536f',
    window: '#c9e2ef',
    litWindow: '#ffedaf',
  },
]

const FACADES: Facade[] = ['north', 'east', 'south', 'west']
const MIN_BUILDING_SIZE = 3
const WINDOW_WIDTH = 1.35
const WINDOW_HEIGHT = 1.35
const WINDOW_DEPTH = 0.12
const WINDOW_BASE_Y = 2.6
const FLOOR_HEIGHT = 3
const SIDE_MARGIN = 1.5
const TOP_MARGIN = 0.5
const MAX_ROWS = 9
const MAX_COLUMNS = 8

function stableHash(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function paletteFor(id: string): Palette {
  return PALETTES[stableHash(id) % PALETTES.length]
}

function isValidBuilding({ width, depth, height }: BuildingDetailInput): boolean {
  return (
    Number.isFinite(width) &&
    Number.isFinite(depth) &&
    Number.isFinite(height) &&
    width >= MIN_BUILDING_SIZE &&
    depth >= MIN_BUILDING_SIZE &&
    height >= MIN_BUILDING_SIZE
  )
}

function facadeLength(facade: Facade, input: BuildingDetailInput): number {
  return facade === 'north' || facade === 'south' ? input.width : input.depth
}

function facadeInstance(
  facade: Facade,
  input: BuildingDetailInput,
  offset: number,
  y: number,
  scale: [number, number, number],
  color: string,
): DetailInstance {
  const xEdge = input.width / 2 + WINDOW_DEPTH / 2
  const zEdge = input.depth / 2 + WINDOW_DEPTH / 2

  if (facade === 'north' || facade === 'south') {
    return {
      position: [
        input.centerX + offset,
        y,
        input.centerZ + (facade === 'north' ? -zEdge : zEdge),
      ],
      rotation: [0, 0, 0],
      scale,
      color,
    }
  }

  return {
    position: [
      input.centerX + (facade === 'west' ? -xEdge : xEdge),
      y,
      input.centerZ + offset,
    ],
    rotation: [0, Math.PI / 2, 0],
    scale,
    color,
  }
}

function createWindows(
  input: BuildingDetailInput,
  palette: Palette,
  doorFacade: Facade,
): DetailInstance[] {
  if (input.height < WINDOW_BASE_Y + WINDOW_HEIGHT / 2 + TOP_MARGIN) return []

  const rowCount = Math.min(
    MAX_ROWS,
    Math.floor(
      (input.height - TOP_MARGIN - WINDOW_HEIGHT / 2 - WINDOW_BASE_Y) /
        FLOOR_HEIGHT,
    ) + 1,
  )
  const windows: DetailInstance[] = []

  for (const facade of FACADES) {
    const length = facadeLength(facade, input)
    const usableLength = length - SIDE_MARGIN * 2
    if (usableLength < WINDOW_WIDTH) continue

    const targetSpacing = input.detailLevel === 'full' ? 4 : 6.5
    const columnCount = Math.min(
      MAX_COLUMNS,
      Math.max(1, Math.floor(usableLength / targetSpacing) + 1),
    )
    const columnSpacing = usableLength / columnCount

    for (let row = 0; row < rowCount; row += 1) {
      if (input.detailLevel === 'reduced' && row % 2 === 1) continue

      const y = WINDOW_BASE_Y + row * FLOOR_HEIGHT
      for (let column = 0; column < columnCount; column += 1) {
        if (input.detailLevel === 'reduced' && column % 2 === 1) continue

        const offset =
          -usableLength / 2 + columnSpacing * (column + 0.5)
        if (
          facade === doorFacade &&
          row === 0 &&
          Math.abs(offset) < WINDOW_WIDTH
        ) {
          continue
        }

        const windowHash = stableHash(`${input.id}:${facade}:${row}:${column}`)
        const color = windowHash % 7 === 0 ? palette.litWindow : palette.window
        windows.push(
          facadeInstance(
            facade,
            input,
            offset,
            y,
            [WINDOW_WIDTH, WINDOW_HEIGHT, WINDOW_DEPTH],
            color,
          ),
        )
      }
    }
  }

  return windows
}

function createDoor(
  input: BuildingDetailInput,
  palette: Palette,
  facade: Facade,
): DetailInstance | null {
  if (input.height < 2.6 || facadeLength(facade, input) < 3.2) return null

  return facadeInstance(
    facade,
    input,
    0,
    1.2,
    [1.6, 2.4, 0.2],
    palette.door,
  )
}

function createDoorAccents(
  input: BuildingDetailInput,
  palette: Palette,
  facade: Facade,
  door: DetailInstance | null,
): DetailInstance[] {
  if (!door) return []

  return [
    facadeInstance(
      facade,
      input,
      -0.95,
      1.25,
      [0.18, 2.5, 0.24],
      palette.trim,
    ),
    facadeInstance(
      facade,
      input,
      0.95,
      1.25,
      [0.18, 2.5, 0.24],
      palette.trim,
    ),
    facadeInstance(
      facade,
      input,
      0,
      2.55,
      [2.3, 0.18, 0.55],
      palette.roof,
    ),
  ]
}

function createRoof(
  input: BuildingDetailInput,
  palette: Palette,
  hash: number,
): DetailInstance {
  if (hash % 2 === 0) {
    return {
      position: [input.centerX, input.height + 0.15, input.centerZ],
      rotation: [0, 0, 0],
      scale: [input.width + 0.35, 0.3, input.depth + 0.35],
      color: palette.roof,
    }
  }

  return {
    position: [input.centerX, input.height + 0.65, input.centerZ],
    rotation: [0, 0, 0],
    scale: [
      Math.max(2, input.width * 0.35),
      1.3,
      Math.max(2, input.depth * 0.35),
    ],
    color: palette.roof,
  }
}

export function createBuildingDetails(
  input: BuildingDetailInput,
): BuildingDetails {
  const hash = stableHash(input.id)
  const palette = paletteFor(input.id)

  if (!isValidBuilding(input)) {
    return {
      wallColor: palette.wall,
      windows: [],
      door: null,
      doorAccents: [],
      roof: null,
    }
  }

  const doorFacade = FACADES[(hash >>> 4) % FACADES.length]
  const door = createDoor(input, palette, doorFacade)

  return {
    wallColor: palette.wall,
    windows: createWindows(input, palette, doorFacade),
    door,
    doorAccents: createDoorAccents(input, palette, doorFacade, door),
    roof: createRoof(input, palette, hash),
  }
}
