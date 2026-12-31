import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import type { RackInstance } from './types'
import { rackBoxes, rackTransform } from './geometry'
import { RACK_TYPE_COLORS } from './catalog'

export function exportRacksGLTF(racks: RackInstance[]): void {
  const scene = new THREE.Scene()
  for (const rack of racks) {
    const group = new THREE.Group()
    const transform = rackTransform(rack)
    group.position.set(...transform.position)
    group.rotation.y = transform.rotationY
    const material = new THREE.MeshStandardMaterial({ color: RACK_TYPE_COLORS[rack.type] })
    for (const box of rackBoxes(rack.type, rack.params)) {
      const geometry = new THREE.BoxGeometry(...box.size)
      const mesh = new THREE.Mesh(geometry, material)
      mesh.position.set(...box.position)
      group.add(mesh)
    }
    scene.add(group)
  }
  const exporter = new GLTFExporter()
  exporter.parse(
    scene,
    (result) => {
      const blob = new Blob([result as ArrayBuffer], { type: 'model/gltf-binary' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'almacen.glb'
      a.click()
      URL.revokeObjectURL(url)
    },
    () => alert('No se pudo exportar el archivo GLTF'),
    { binary: true },
  )
}
