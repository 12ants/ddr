import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { CapsuleCollider, RigidBody } from '@react-three/rapier'
import { useControls } from '../game/controls'
import { useGameStore } from '../game/store'
import * as THREE from 'three'
import type { SceneBody } from './runtime'

const WALK_SPEED = 4

export default function Player({
  bodyRef,
}: {
  bodyRef: RefObject<SceneBody | null>
}) {
  const mode = useGameStore((state) => state.mode)
  const controls = useControls()

  useFrame(({ camera }, delta) => {
    const body = bodyRef.current
    if (!body || (mode !== 'walking' && mode !== 'interior')) return

    const forward = new THREE.Vector3()
    camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()

    const right = new THREE.Vector3()
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize()

    const moveDir = new THREE.Vector3(0, 0, 0)
    if (controls.forward && !controls.backward) {
      moveDir.add(forward)
    }
    if (controls.backward && !controls.forward) {
      moveDir.sub(forward)
    }
    if (controls.left && !controls.right) {
      moveDir.add(right)
    }
    if (controls.right && !controls.left) {
      moveDir.sub(right)
    }

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize().multiplyScalar(WALK_SPEED * delta)
      body.setTranslation(
        {
          x: body.translation().x + moveDir.x,
          y: body.translation().y,
          z: body.translation().z + moveDir.z,
        },
        true,
      )
    }
  })

  return (
    <RigidBody
      ref={bodyRef as never}
      type="kinematicPosition"
      position={[2.4, 1, 0]}
      colliders={false}
    >
      <CapsuleCollider args={[0.5, 0.3]} />
      <mesh castShadow receiveShadow visible={mode === 'walking' || mode === 'interior'}>
        <capsuleGeometry args={[0.3, 1, 4, 8]} />
        <meshStandardMaterial color="#4a90d9" />
      </mesh>
    </RigidBody>
  )
}
