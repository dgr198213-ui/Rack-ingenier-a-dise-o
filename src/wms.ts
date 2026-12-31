import type { PalletSlot, RackInstance } from './types'
import { PALLET_DEPTH_MM, rackLevelHeights, rackTransform } from './geometry'

const BEAM_HEIGHT_MM = 120

function localToWorld(rack: RackInstance, local: [number, number, number]): [number, number, number] {
  const t = rackTransform(rack)
  const cos = Math.cos(t.rotationY)
  const sin = Math.sin(t.rotationY)
  const x = local[0] * cos + local[2] * sin
  const z = -local[0] * sin + local[2] * cos
  return [(t.position[0] + x) * 1000, local[1] * 1000, (t.position[2] + z) * 1000]
}

export function palletSlots(rack: RackInstance): PalletSlot[] {
  const p = rack.params
  const slots: PalletSlot[] = []
  const heights = rackLevelHeights(p)
  const push = (level: number, bay: number, index: number, local: [number, number, number]) => {
    slots.push({
      id: `${rack.id}-L${level + 1}-B${bay + 1}-P${index + 1}`,
      rackId: rack.id,
      rackName: rack.name,
      level: level + 1,
      bay: bay + 1,
      position: localToWorld(rack, local),
    })
  }
  heights.forEach((heightMm, level) => {
    const y = (heightMm + BEAM_HEIGHT_MM) / 1000
    for (let bay = 0; bay < p.bays; bay++) {
      if (rack.type === 'cantilever') {
        const cx = (bay * p.bayWidth + p.bayWidth / 2) / 1000
        push(level, bay, 0, [cx, y, p.armLength * 0.5 / 1000])
        push(level, bay, 1, [cx, y, p.armLength * 1.5 / 1000])
      } else if (rack.type === 'selective') {
        for (let k = 0; k < 2; k++) {
          const x = (bay * p.bayWidth + p.bayWidth * (k === 0 ? 0.25 : 0.75)) / 1000
          push(level, bay, k, [x, y, p.frameDepth / 2 / 1000])
        }
      } else {
        const x = (bay * p.bayWidth + p.bayWidth / 2) / 1000
        for (let d = 0; d < p.depthPallets; d++) {
          const z = (d * PALLET_DEPTH_MM + PALLET_DEPTH_MM / 2) / 1000
          push(level, bay, d, [x, y, z])
        }
      }
    }
  })
  return slots
}

export function exportWMS(racks: RackInstance[], format: 'json' | 'csv'): void {
  const slots = racks.flatMap(palletSlots)
  let content: string
  let filename: string
  let type: string
  if (format === 'json') {
    content = JSON.stringify({ version: 1, slots }, null, 2)
    filename = 'wms.json'
    type = 'application/json'
  } else {
    const rows = slots.map((s) =>
      [s.rackId, s.rackName, s.level, s.bay, ...s.position].join(','),
    )
    content = ['rackId,rackName,nivel,bahia,x_mm,y_mm,z_mm', ...rows].join('\n')
    filename = 'wms.csv'
    type = 'text/csv'
  }
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
