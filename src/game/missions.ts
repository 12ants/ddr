import { localToGeo, type GeoPoint } from '../geo/coordinates'

export type MissionType = 'taxi' | 'delivery'
export type MissionStage = 'pickup' | 'deliver' | 'dropoff' | 'complete'
export type MissionAction = 'pickup' | 'destination'

export type Mission = {
  id: string
  type: MissionType
  stage: MissionStage
  distanceMeters: number
  reward: number
  startedAt: number
  pickup: GeoPoint
  destination: GeoPoint
}

const DEFAULT_START = { lng: 18.0686, lat: 59.3293 }

export function createMission(
  type: MissionType,
  distanceMeters: number,
  start: GeoPoint = DEFAULT_START,
  now = Date.now(),
): Mission {
  const distance = Math.max(100, Math.round(distanceMeters))
  return {
    id: `${type}-${now}`,
    type,
    stage: 'pickup',
    distanceMeters: distance,
    reward: 200 + Math.round(distance * 0.15),
    startedAt: now,
    pickup: localToGeo({ x: type === 'taxi' ? 55 : -55, z: -35 }, start),
    destination: localToGeo(
      {
        x: type === 'taxi' ? -Math.min(distance, 220) : Math.min(distance, 220),
        z: 75,
      },
      start,
    ),
  }
}

export function advanceMission(
  mission: Mission,
  action: MissionAction,
  now = Date.now(),
): Mission {
  if (mission.stage === 'pickup' && action === 'pickup') {
    return {
      ...mission,
      stage: mission.type === 'delivery' ? 'deliver' : 'dropoff',
    }
  }
  if (
    (mission.stage === 'deliver' || mission.stage === 'dropoff') &&
    action === 'destination'
  ) {
    const targetSeconds = Math.max(60, mission.distanceMeters / 12)
    const elapsedSeconds = Math.max(0, (now - mission.startedAt) / 1000)
    const timeBonusRatio = Math.max(
      0,
      Math.min(0.25, ((targetSeconds - elapsedSeconds) / targetSeconds) * 0.25),
    )
    return {
      ...mission,
      stage: 'complete',
      reward: mission.reward + Math.round(mission.reward * timeBonusRatio),
    }
  }
  return mission
}

export function missionTarget(mission: Mission): GeoPoint | null {
  if (mission.stage === 'pickup') return mission.pickup
  if (mission.stage === 'deliver' || mission.stage === 'dropoff') {
    return mission.destination
  }
  return null
}

export function missionObjective(mission: Mission | null): string {
  if (!mission) return 'Choose a taxi or delivery job'
  if (mission.stage === 'pickup') {
    return mission.type === 'taxi'
      ? 'Reach the passenger pickup'
      : 'Collect the delivery package'
  }
  if (mission.stage === 'deliver') return 'Deliver the package'
  if (mission.stage === 'dropoff') return 'Drive the passenger to the drop-off'
  return `Mission complete · ${mission.reward} kr earned`
}
