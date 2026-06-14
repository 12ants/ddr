import type { InteriorKind } from '../game/types'
import type { GeoPoint } from '../geo/coordinates'
import { geoToLocal } from '../geo/coordinates'
import type { InteractionPoint } from '../game/interactions'

export type AuthoredInteraction = {
  id: string
  kind: InteriorKind
  location: GeoPoint
}

export const AUTHORED_INTERACTIONS: AuthoredInteraction[] = [
  {
    id: 'garage-norrmalm',
    kind: 'garage',
    location: { lng: 18.0689, lat: 59.3295 },
  },
  {
    id: 'shop-gamla-stan',
    kind: 'shop',
    location: { lng: 18.0675, lat: 59.3288 },
  },
  {
    id: 'delivery-office',
    kind: 'destination',
    location: { lng: 18.0691, lat: 59.3291 },
  },
]

export function createAuthoredPoints(origin: GeoPoint): InteractionPoint[] {
  return AUTHORED_INTERACTIONS.map(({ id, kind, location }) => ({
    id,
    kind,
    localPosition: geoToLocal(location, origin),
  }))
}

export default function InteractionMarkers({
  points,
}: {
  points: InteractionPoint[]
}) {
  return (
    <group>
      {points.map((point) => (
        <group
          key={point.id}
          position={[point.localPosition.x, 1.1, point.localPosition.z]}
        >
          <mesh>
            <cylinderGeometry args={[0.45, 0.45, 0.15, 16]} />
            <meshStandardMaterial
              color={
                point.kind === 'garage'
                  ? '#22c55e'
                  : point.kind === 'shop'
                    ? '#38bdf8'
                    : '#f97316'
              }
              emissive="#ffffff"
              emissiveIntensity={0.2}
            />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <coneGeometry args={[0.35, 0.7, 8]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>
      ))}
    </group>
  )
}
