import { useMemo } from 'react'
import { Box, Cylinder } from '@react-three/drei'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import type { RoadFeature, BuildingFeature } from '../geo/features'
import { geoToLocal, type GeoPoint } from '../geo/coordinates'
import { useGameStore } from '../game/store'
import { roadYaw } from './geometry'

function toLocal(points: GeoPoint[], origin: GeoPoint): THREE.Vector3[] {
  return points.map((point) => {
    const local = geoToLocal(point, origin)
    return new THREE.Vector3(local.x, 0, local.z)
  })
}

function computeBBox(points: THREE.Vector3[]): {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
  centerX: number
  centerZ: number
  width: number
  depth: number
} {
  let minX = Infinity
  let maxX = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity

  for (const point of points) {
    if (point.x < minX) minX = point.x
    if (point.x > maxX) maxX = point.x
    if (point.z < minZ) minZ = point.z
    if (point.z > maxZ) maxZ = point.z
  }

  return {
    minX,
    maxX,
    minZ,
    maxZ,
    centerX: (minX + maxX) / 2,
    centerZ: (minZ + maxZ) / 2,
    width: maxX - minX,
    depth: maxZ - minZ,
  }
}

const GROUND_COLOR = '#d6dfe8'
const ROAD_COLOR = '#6d6f72'
const BUILDING_COLORS = ['#e8d5b7', '#f0e6d3', '#d9cfc1', '#c9bfb1']

function buildingColor(height: number): string {
  const index = Math.floor((height - 9) / 3) % BUILDING_COLORS.length
  return BUILDING_COLORS[Math.abs(index)]
}

function RoadStrip({ road, origin }: { road: RoadFeature; origin: GeoPoint }) {
  const localPath = useMemo(() => toLocal(road.path, origin), [road.path, origin])
  const segments = useMemo(() => {
    const result: { position: [number, number, number]; rotation: [number, number, number]; args: [number, number, number] }[] = []
    for (let index = 0; index < localPath.length - 1; index += 1) {
      const start = localPath[index]
      const end = localPath[index + 1]
      const midX = (start.x + end.x) / 2
      const midZ = (start.z + end.z) / 2
      const dx = end.x - start.x
      const dz = end.z - start.z
      const length = Math.sqrt(dx * dx + dz * dz)
      if (length < 0.001) continue
      const angle = roadYaw(dx, dz)
      result.push({
        position: [midX, 0.05, midZ],
        rotation: [0, angle, 0],
        args: [length, 0.1, road.width] as [number, number, number],
      })
    }
    return result
  }, [localPath, road.width])

  return (
    <group>
      {segments.map((segment, index) => (
        <mesh
          key={index}
          position={segment.position}
          rotation={segment.rotation}
          castShadow
          receiveShadow
        >
          <boxGeometry args={segment.args} />
          <meshStandardMaterial color={ROAD_COLOR} />
        </mesh>
      ))}
    </group>
  )
}

function BuildingMesh({ building, origin }: { building: BuildingFeature; origin: GeoPoint }) {
  const localFootprint = useMemo(() => toLocal(building.footprint, origin), [building.footprint, origin])
  const bbox = useMemo(() => computeBBox(localFootprint), [localFootprint])

  return (
    <group position={[bbox.centerX, building.height / 2, bbox.centerZ]}>
      <RigidBody type="fixed" colliders="cuboid">
        <Box
          args={[bbox.width, building.height, bbox.depth]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={buildingColor(building.height)} />
        </Box>
      </RigidBody>
    </group>
  )
}

export type WorldGeometryProps = {
  origin: GeoPoint
  roads: RoadFeature[]
  buildings: BuildingFeature[]
}

export default function WorldGeometry({ origin, roads, buildings }: WorldGeometryProps) {
  const groundSize = 600
  const qualityTier = useGameStore((state) => state.qualityTier)
  const visibleBuildings = useMemo(
    () =>
      qualityTier === 'high'
        ? buildings
        : buildings.filter((building) => {
            const local = toLocal(building.footprint, origin)
            const bbox = computeBBox(local)
            return Math.hypot(bbox.centerX, bbox.centerZ) <= 220
          }),
    [buildings, origin, qualityTier],
  )

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[groundSize, groundSize]} />
        <meshStandardMaterial color={GROUND_COLOR} />
      </mesh>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[groundSize / 2, 0.1, groundSize / 2]} position={[0, -0.15, 0]} />
      </RigidBody>
      {roads.map((road) => (
        <RoadStrip key={road.id} road={road} origin={origin} />
      ))}
      {visibleBuildings.map((building) => (
        <BuildingMesh key={building.id} building={building} origin={origin} />
      ))}
    </group>
  )
}
