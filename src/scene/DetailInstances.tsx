import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import type { DetailInstance } from './buildingDetails'

export type DetailInstancesProps = {
  instances: DetailInstance[]
  castShadow?: boolean
  unlit?: boolean
}

export default function DetailInstances({
  instances,
  castShadow = false,
  unlit = false,
}: DetailInstancesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const transform = useMemo(() => new THREE.Object3D(), [])
  const color = useMemo(() => new THREE.Color(), [])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return

    instances.forEach((instance, index) => {
      transform.position.set(...instance.position)
      transform.rotation.set(...instance.rotation)
      transform.scale.set(...instance.scale)
      transform.updateMatrix()
      mesh.setMatrixAt(index, transform.matrix)
      mesh.setColorAt(index, color.set(instance.color))
    })

    mesh.count = instances.length
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [color, instances, transform])

  if (instances.length === 0) return null

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, instances.length]}
      castShadow={castShadow}
      receiveShadow
    >
      <boxGeometry />
      {unlit ? (
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      ) : (
        <meshStandardMaterial color="#ffffff" roughness={0.65} />
      )}
    </instancedMesh>
  )
}
