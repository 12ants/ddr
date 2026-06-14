import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../game/store'
import type { SceneBody } from './runtime'

type FollowCameraProps = {
  vehicleRef: RefObject<SceneBody | null>
  playerRef: RefObject<SceneBody | null>
}

export default function FollowCamera({
  vehicleRef,
  playerRef,
}: FollowCameraProps) {
  const mode = useGameStore((state) => state.mode)

  useFrame((state, delta) => {
    const body = mode === 'driving' ? vehicleRef.current : playerRef.current
    if (!body) return
    const position = body.translation()
    const rotation = body.rotation()
    const heading = new THREE.Quaternion(
      rotation.x,
      rotation.y,
      rotation.z,
      rotation.w,
    )
    const offset =
      mode === 'interior'
        ? new THREE.Vector3(0, 5, 7)
        : new THREE.Vector3(0, 5, 11).applyQuaternion(heading)
    const targetPosition = new THREE.Vector3(
      position.x + offset.x,
      position.y + offset.y,
      position.z + offset.z,
    )

    state.camera.position.lerp(targetPosition, 1 - Math.exp(-6 * delta))
    state.camera.lookAt(position.x, position.y + 1, position.z)
  })

  return null
}
