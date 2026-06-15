import { useEffect, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

import { localToGeo } from '../geo/coordinates'
import { useControls } from '../game/controls'
import { useGameStore } from '../game/store'
import { canEnterVehicle, canExitVehicle } from '../game/transitions'
import { getVehicleStats } from '../game/upgrades'
import type { SceneBody } from './runtime'

const DAMAGE_COOLDOWN_MS = 500

export default function Vehicle({
  bodyRef,
  playerRef,
}: {
  bodyRef: RefObject<SceneBody | null>
  playerRef: RefObject<SceneBody | null>
}) {
  const controls = useControls()
  const interactPressed = useRef(false)
  const lastDamageAt = useRef(0)
  const lastLocationUpdateAt = useRef(0)
  const heading = useRef(0)
  const mode = useGameStore((state) => state.mode)
  const upgrades = useGameStore((state) => state.upgrades)
  const durability = useGameStore((state) => state.durability)
  const { maxSpeed, acceleration, steeringGrip } = getVehicleStats(upgrades)

  useEffect(() => {
    useGameStore.getState().setVehicleRef(bodyRef.current)
    return () => useGameStore.getState().setVehicleRef(null)
  }, [bodyRef])

  useFrame(({ clock }, delta) => {
    const body = bodyRef.current
    if (!body) return

    const velocity = body.linvel()
    const horizontalSpeed = Math.hypot(velocity.x, velocity.z)
    const state = useGameStore.getState()
    state.setSpeed(horizontalSpeed)

    if (mode === 'driving') {
      const throttle = Number(controls.forward) - Number(controls.backward)
      const steering = Number(controls.left) - Number(controls.right)
      const forward = new THREE.Vector3(
        -Math.sin(heading.current),
        0,
        -Math.cos(heading.current),
      )
      const forwardSpeed = velocity.x * forward.x + velocity.z * forward.z
      const targetSpeed =
        throttle >= 0 ? throttle * maxSpeed : throttle * maxSpeed * 0.45
      const speedDelta = THREE.MathUtils.clamp(
        targetSpeed - forwardSpeed,
        -acceleration * delta,
        acceleration * delta,
      )
      const retainedSpeed = controls.handbrake ? 0.9 : 0.985
      const nextForwardSpeed =
        THREE.MathUtils.clamp(
          forwardSpeed + speedDelta,
          -maxSpeed * 0.45,
          maxSpeed,
        ) * retainedSpeed

      if (Math.abs(forwardSpeed) > 0.2 && steering !== 0) {
        const direction = forwardSpeed >= 0 ? 1 : -1
        heading.current +=
          steering *
          direction *
          steeringGrip *
          delta *
          THREE.MathUtils.clamp(Math.abs(forwardSpeed) / 8, 0.25, 1)
      }

      body.setRotation(
        new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 1, 0),
          heading.current,
        ),
        true,
      )
      body.setLinvel(
        {
          x: forward.x * nextForwardSpeed,
          y: velocity.y,
          z: forward.z * nextForwardSpeed,
        },
        true,
      )
    }

    const vehiclePosition = body.translation()
    state.setVehiclePosition(vehiclePosition)
    const playerPosition = playerRef.current?.translation()
    const playerDistance = playerPosition
      ? Math.hypot(
          playerPosition.x - vehiclePosition.x,
          playerPosition.z - vehiclePosition.z,
        )
      : Number.POSITIVE_INFINITY

    if (mode === 'driving') {
      state.setPrompt(
        canExitVehicle(horizontalSpeed) ? 'Press E to exit vehicle' : null,
      )
    } else if (mode === 'walking' && canEnterVehicle(playerDistance)) {
      state.setPrompt('Press E to enter vehicle')
    }

    if (controls.interact && !interactPressed.current) {
      interactPressed.current = true
      if (mode === 'driving' && canExitVehicle(horizontalSpeed)) {
        playerRef.current?.setTranslation(
          { x: vehiclePosition.x + 2.4, y: 1, z: vehiclePosition.z },
          true,
        )
        state.setMode('walking')
      } else if (mode === 'walking' && canEnterVehicle(playerDistance)) {
        playerRef.current?.setTranslation(
          { x: vehiclePosition.x, y: -100, z: vehiclePosition.z },
          true,
        )
        state.setMode('driving')
      }
    } else if (!controls.interact) {
      interactPressed.current = false
    }

    const elapsed = clock.getElapsedTime()
    if (elapsed - lastLocationUpdateAt.current > 0.25) {
      lastLocationUpdateAt.current = elapsed
      state.setLocation(
        localToGeo(
          { x: vehiclePosition.x, z: vehiclePosition.z },
          state.origin,
        ),
      )
    }
  })

  return (
    <RigidBody
      ref={bodyRef as never}
      type="dynamic"
      position={[0, 1, 0]}
      colliders={false}
      mass={120}
      linearDamping={0.15}
      angularDamping={1}
      enabledRotations={[false, true, false]}
      onCollisionEnter={(event) => {
        const now = performance.now()
        const velocity = bodyRef.current?.linvel() ?? { x: 0, y: 0, z: 0 }
        const otherVelocity = event.other.rigidBody?.linvel() ?? { x: 0, y: 0, z: 0 }
        const impactSpeed = Math.hypot(
          velocity.x - otherVelocity.x,
          velocity.y - otherVelocity.y,
          velocity.z - otherVelocity.z,
        )
        if (impactSpeed <= 8 || now - lastDamageAt.current < DAMAGE_COOLDOWN_MS) return
        lastDamageAt.current = now
        useGameStore
          .getState()
          .setDurability(
            Math.max(0, durability - Math.round((impactSpeed - 8) * 2)),
          )
      }}
    >
      <CuboidCollider args={[0.9, 0.45, 1.8]} />
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.65, 3.6]} />
          <meshStandardMaterial color="#d94f4f" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.62, -0.2]} castShadow>
          <boxGeometry args={[1.45, 0.7, 1.75]} />
          <meshStandardMaterial color="#b9d9e7" metalness={0.2} roughness={0.2} />
        </mesh>
        {[-0.55, 0.55].map((x) => (
          <mesh key={`headlight-${x}`} position={[x, 0.05, -1.82]}>
            <boxGeometry args={[0.3, 0.18, 0.08]} />
            <meshStandardMaterial color="#fff7cc" emissive="#fff7cc" />
          </mesh>
        ))}
        {[-0.55, 0.55].map((x) => (
          <mesh key={`taillight-${x}`} position={[x, 0.05, 1.82]}>
            <boxGeometry args={[0.3, 0.18, 0.08]} />
            <meshStandardMaterial color="#ef4444" emissive="#7f1d1d" />
          </mesh>
        ))}
        {[
          [-1, -0.35, -1.15],
          [1, -0.35, -1.15],
          [-1, -0.35, 1.15],
          [1, -0.35, 1.15],
        ].map((position, index) => (
          <mesh
            key={index}
            position={position as [number, number, number]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.38, 0.38, 0.25, 12]} />
            <meshStandardMaterial color="#1f2933" />
          </mesh>
        ))}
      </group>
    </RigidBody>
  )
}
