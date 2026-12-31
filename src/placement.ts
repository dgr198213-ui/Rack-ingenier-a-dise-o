import type { RackInstance, RackParams, RackType } from './types'
import { rackFootprint } from './geometry'

export interface Rect {
  x: number
  y: number
  width: number
  depth: number
}

export function bboxOf(rack: RackInstance): Rect {
  const fp = rackFootprint(rack.type, rack.params, rack.rotation)
  return { x: rack.x, y: rack.y, width: fp.width, depth: fp.depth }
}

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.depth && b.y < a.y + a.depth
}

function expanded(r: Rect, margin: number): Rect {
  return { x: r.x - margin, y: r.y - margin, width: r.width + 2 * margin, depth: r.depth + 2 * margin }
}

const PLACEMENT_MARGIN = 1000
const MAX_X = 20000

export function findFreePosition(
  racks: RackInstance[],
  type: RackType,
  params: RackParams,
  rotation = 0,
): { x: number; y: number } {
  const fp = rackFootprint(type, params, rotation)
  const positions: { x: number; y: number }[] = [{ x: 1000, y: 1000 }]
  for (const r of racks) {
    const b = bboxOf(r)
    positions.push({ x: b.x + b.width + PLACEMENT_MARGIN, y: b.y })
    positions.push({ x: b.x, y: b.y + b.depth + PLACEMENT_MARGIN })
    positions.push({ x: 1000, y: b.y + b.depth + PLACEMENT_MARGIN })
  }
  for (const p of positions) {
    if (p.x + fp.width > MAX_X) continue
    const rect: Rect = { x: p.x, y: p.y, width: fp.width, depth: fp.depth }
    if (!racks.some((r) => overlaps(rect, expanded(bboxOf(r), PLACEMENT_MARGIN / 2)))) return p
  }
  return { x: 1000, y: 1000 + racks.length * (fp.depth + PLACEMENT_MARGIN) }
}

const GRID_MM = 500
const SNAP_THRESHOLD_MM = 400

export function snapPosition(
  rack: RackInstance,
  others: RackInstance[],
  x: number,
  y: number,
): { x: number; y: number } {
  const fp = rackFootprint(rack.type, rack.params, rack.rotation)
  let bestX = Math.round(x / GRID_MM) * GRID_MM
  let bestY = Math.round(y / GRID_MM) * GRID_MM
  let distX = Math.abs(bestX - x)
  let distY = Math.abs(bestY - y)
  const anchorsX = [0, fp.width / 2, fp.width]
  const anchorsY = [0, fp.depth / 2, fp.depth]
  for (const o of others) {
    if (o.id === rack.id || !o.visible) continue
    const ob = bboxOf(o)
    const targetsX = [ob.x, ob.x + ob.width / 2, ob.x + ob.width]
    const targetsY = [ob.y, ob.y + ob.depth / 2, ob.y + ob.depth]
    for (const t of targetsX) {
      for (const a of anchorsX) {
        const candidate = t - a
        const d = Math.abs(candidate - x)
        if (d < distX && d <= SNAP_THRESHOLD_MM) {
          distX = d
          bestX = candidate
        }
      }
    }
    for (const t of targetsY) {
      for (const a of anchorsY) {
        const candidate = t - a
        const d = Math.abs(candidate - y)
        if (d < distY && d <= SNAP_THRESHOLD_MM) {
          distY = d
          bestY = candidate
        }
      }
    }
  }
  return { x: Math.round(bestX), y: Math.round(bestY) }
}
