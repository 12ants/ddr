import type { InteriorKind } from './types'

export interface InteractionPoint {
  id: string
  kind: InteriorKind
  localPosition: { x: number; z: number }
}

export function nearestInteraction(
  origin: { x: number; z: number },
  points: InteractionPoint[],
  maxDistance: number,
): { id: string; kind: InteriorKind; distance: number } | null {
  let best: { id: string; kind: InteriorKind; distance: number } | null = null
  for (const point of points) {
    const dx = point.localPosition.x - origin.x
    const dz = point.localPosition.z - origin.z
    const squared = dx * dx + dz * dz
    if (squared > maxDistance * maxDistance) continue
    if (!best || squared < best.distance * best.distance) {
      best = { id: point.id, kind: point.kind, distance: Math.sqrt(squared) }
    }
  }
  return best
}
