import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { Box3D, RackInstance } from '../types'
import { RACK_TYPE_COLORS } from '../catalog'
import { rackBoxes } from '../geometry'

interface InstancedBoxesProps {
  boxes: Box3D[]
  color: string
  onSelect: () => void
}

function InstancedBoxes({ boxes, color, onSelect }: InstancedBoxesProps) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color }), [color])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    boxes.forEach((box, i) => {
      dummy.position.set(...box.position)
      dummy.scale.set(...box.size)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [boxes])

  useLayoutEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    onSelect()
  }

  return <instancedMesh ref={ref} args={[geometry, material, boxes.length]} onClick={handleClick} />
}

interface RackMeshProps {
  rack: RackInstance
  selected: boolean
  onSelect: () => void
}

function RackMesh({ rack, selected, onSelect }: RackMeshProps) {
  const boxes = useMemo(() => rackBoxes(rack.type, rack.params), [rack.type, rack.params])
  const color = selected ? '#f97316' : RACK_TYPE_COLORS[rack.type]
  return (
    <group position={[rack.x / 1000, 0, rack.y / 1000]}>
      <InstancedBoxes boxes={boxes} color={color} onSelect={onSelect} />
    </group>
  )
}

interface Props {
  racks: RackInstance[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export default function Viewer3D({ racks, selectedId, onSelect }: Props) {
  return (
    <div className="viewer3d">
      <Canvas camera={{ position: [14, 12, 14], fov: 45 }}>
        <color attach="background" args={['#eef2f7']} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[15, 25, 10]} intensity={0.9} />
        <gridHelper args={[60, 60, '#9ca3af', '#d1d5db']} />
        {racks.map((rack) => (
          <RackMesh
            key={rack.id}
            rack={rack}
            selected={rack.id === selectedId}
            onSelect={() => onSelect(rack.id)}
          />
        ))}
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  )
}
