import type { Box3D, Footprint, RackInstance, RackParams, RackType } from './types'

export const PALLET_DEPTH_MM = 1200

const POST_MM = 90
const BEAM_HEIGHT_MM = 120
const BEAM_THICK_MM = 50
const RAIL_MM = 80
const COLUMN_MM = 200
const ARM_HEIGHT_MM = 120
const ARM_THICK_MM = 100

const m = (mm: number) => mm / 1000

function baseFootprint(type: RackType, p: RackParams): Footprint {
  const width = p.bays * p.bayWidth
  switch (type) {
    case 'selective':
      return { width, depth: p.frameDepth }
    case 'drive-in':
    case 'push-back':
    case 'pallet-shuttle':
      return { width, depth: Math.max(p.frameDepth, p.depthPallets * PALLET_DEPTH_MM) }
    case 'cantilever':
      return { width, depth: 2 * p.armLength }
  }
}

export function rackFootprint(type: RackType, p: RackParams, rotation = 0): Footprint {
  const base = baseFootprint(type, p)
  return rotation % 180 === 0 ? base : { width: base.depth, depth: base.width }
}

export function rackTransform(rack: RackInstance): { position: [number, number, number]; rotationY: number } {
  const base = baseFootprint(rack.type, rack.params)
  const w = m(base.width)
  const d = m(base.depth)
  const x = m(rack.x)
  const z = m(rack.y)
  switch (rack.rotation % 360) {
    case 90:
      return { position: [x, 0, z + w], rotationY: Math.PI / 2 }
    case 180:
      return { position: [x + w, 0, z + d], rotationY: Math.PI }
    case 270:
      return { position: [x + d, 0, z], rotationY: -Math.PI / 2 }
    default:
      return { position: [x, 0, z], rotationY: 0 }
  }
}

export function palletCapacity(type: RackType, p: RackParams): number {
  switch (type) {
    case 'selective':
    case 'cantilever':
      return p.levels * p.bays * 2
    default:
      return p.levels * p.bays * p.depthPallets
  }
}

export function rackLevelHeights(p: RackParams): number[] {
  const spacing = p.frameHeight / (p.levels + 1)
  return Array.from({ length: p.levels }, (_, i) => (i + 1) * spacing)
}

function bayXs(p: RackParams): number[] {
  return Array.from({ length: p.bays + 1 }, (_, i) => i * p.bayWidth)
}

function frameBoxes(p: RackParams, depth: number): Box3D[] {
  const boxes: Box3D[] = []
  const h = m(p.frameHeight)
  const post = m(POST_MM)
  const d = m(depth)
  for (const xMm of bayXs(p)) {
    const x = m(xMm)
    boxes.push({ position: [x, h / 2, post / 2], size: [post, h, post] })
    boxes.push({ position: [x, h / 2, d - post / 2], size: [post, h, post] })
    boxes.push({ position: [x, h - post / 2, d / 2], size: [post, post, d] })
  }
  return boxes
}

function selectiveBoxes(p: RackParams): Box3D[] {
  const boxes: Box3D[] = frameBoxes(p, p.frameDepth)
  const beamH = m(BEAM_HEIGHT_MM)
  const beamT = m(BEAM_THICK_MM)
  const d = m(p.frameDepth)
  const len = m(p.bayWidth)
  for (const yMm of rackLevelHeights(p)) {
    const y = m(yMm)
    for (let b = 0; b < p.bays; b++) {
      const cx = m(b * p.bayWidth + p.bayWidth / 2)
      boxes.push({ position: [cx, y, beamT / 2], size: [len, beamH, beamT] })
      boxes.push({ position: [cx, y, d - beamT / 2], size: [len, beamH, beamT] })
    }
  }
  return boxes
}

function deepLaneBoxes(p: RackParams): Box3D[] {
  const boxes: Box3D[] = frameBoxes(p, p.frameDepth)
  const depth = Math.max(p.frameDepth, p.depthPallets * PALLET_DEPTH_MM)
  const rail = m(RAIL_MM)
  const d = m(depth)
  for (const yMm of rackLevelHeights(p)) {
    const y = m(yMm)
    for (let b = 0; b < p.bays; b++) {
      for (const frac of [0.25, 0.75]) {
        const cx = m(b * p.bayWidth + p.bayWidth * frac)
        boxes.push({ position: [cx, y, d / 2], size: [rail, rail, d] })
      }
    }
  }
  return boxes
}

function cantileverBoxes(p: RackParams): Box3D[] {
  const boxes: Box3D[] = []
  const h = m(p.frameHeight)
  const col = m(COLUMN_MM)
  const armL = m(p.armLength)
  const armH = m(ARM_HEIGHT_MM)
  const armT = m(ARM_THICK_MM)
  const columnZ = m(p.armLength)
  for (const xMm of bayXs(p)) {
    boxes.push({ position: [m(xMm), h / 2, columnZ], size: [col, h, col] })
  }
  for (const yMm of rackLevelHeights(p)) {
    const y = m(yMm)
    for (const xMm of bayXs(p)) {
      const x = m(xMm)
      boxes.push({ position: [x, y, m(p.armLength * 1.5)], size: [armT, armH, armL] })
      boxes.push({ position: [x, y, m(p.armLength * 0.5)], size: [armT, armH, armL] })
    }
  }
  return boxes
}

export function rackBoxes(type: RackType, p: RackParams): Box3D[] {
  switch (type) {
    case 'selective':
      return selectiveBoxes(p)
    case 'drive-in':
    case 'push-back':
    case 'pallet-shuttle':
      return deepLaneBoxes(p)
    case 'cantilever':
      return cantileverBoxes(p)
  }
}
