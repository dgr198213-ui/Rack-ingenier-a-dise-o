import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { Box3D, CameraPreset, RackInstance, RenderMode } from '../types'
import { RACK_TYPE_COLORS } from '../catalog'
import { rackBoxes, rackTransform } from '../geometry'

interface CameraRigProps {
  preset: CameraPreset
}

function CameraRig({ preset }: CameraRigProps) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as unknown as
    | { target: THREE.Vector3; update: () => void }
    | null
  useEffect(() => {
    camera.position.set(...preset.position)
    if (controls) {
      controls.target.set(...preset.target)
      controls.update()
    }
  }, [preset, camera, controls])
  return null
}

interface InstancedBoxesProps {
  boxes: Box3D[]
  color: string
  mode: RenderMode
  onSelect: () => void
}

function InstancedBoxes({ boxes, color, mode, onSelect }: InstancedBoxesProps) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial(
        mode === 'wireframe'
          ? { color, wireframe: true }
          : mode === 'shaded'
            ? { color, metalness: 0.6, roughness: 0.3 }
            : { color, metalness: 0.1, roughness: 0.8 },
      ),
    [color, mode],
  )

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
  mode: RenderMode
  onSelect: () => void
}

function RackMesh({ rack, selected, mode, onSelect }: RackMeshProps) {
  const boxes = useMemo(() => rackBoxes(rack.type, rack.params), [rack.type, rack.params])
  const transform = useMemo(() => rackTransform(rack), [rack])
  const color = selected ? '#f97316' : RACK_TYPE_COLORS[rack.type]
  return (
    <group position={transform.position} rotation={[0, transform.rotationY, 0]}>
      <InstancedBoxes boxes={boxes} color={color} mode={mode} onSelect={onSelect} />
    </group>
  )
}

interface Props {
  racks: RackInstance[]
  selectedId: string | null
  onSelect: (id: string) => void
  renderMode: RenderMode
  cameraPreset: CameraPreset
}

export default function Viewer3D({ racks, selectedId, onSelect, renderMode, cameraPreset }: Props) {
  return (
    <div className="viewer3d">
      <Canvas camera={{ position: [14, 12, 14], fov: 45 }}>
        <color attach="background" args={['#eef2f7']} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[15, 25, 10]} intensity={0.9} />
        <gridHelper args={[60, 60, '#9ca3af', '#d1d5db']} />
        <CameraRig preset={cameraPreset} />
        {racks.map((rack) => (
          <RackMesh
            key={rack.id}
            rack={rack}
            selected={rack.id === selectedId}
            mode={renderMode}
            onSelect={() => onSelect(rack.id)}
          />
        ))}
        <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.02} />
      </Canvas>
    </div>
  )
}
