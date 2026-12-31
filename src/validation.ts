import type { ForkliftType, RackInstance } from './types'
import { FORKLIFT_OPTIONS } from './catalog'
import { bboxOf } from './placement'
import { checkRackStructure } from './structural'

export interface ValidationIssue {
  rackIds: string[]
  message: string
}

export const CLEARANCE_MM = 500
const AISLE_MIN_GAP_MM = 500

export function validateLayout(
  racks: RackInstance[],
  forklift: ForkliftType,
  warehouseHeight: number,
): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const option = FORKLIFT_OPTIONS.find((o) => o.value === forklift) ?? FORKLIFT_OPTIONS[0]
  const boxes = racks.map((rack) => ({ rack, b: bboxOf(rack) }))

  for (const { rack } of boxes) {
    if (rack.params.frameHeight + CLEARANCE_MM > warehouseHeight) {
      issues.push({
        rackIds: [rack.id],
        message: `"${rack.name}" supera la altura de nave con holgura de ${CLEARANCE_MM} mm`,
      })
    }
    const structure = checkRackStructure(rack.type, rack.params)
    if (!structure.ok) {
      issues.push({
        rackIds: [rack.id],
        message: `"${rack.name}" no cumple la verificación estructural simplificada (σ ${structure.stressMPa.toFixed(0)} MPa, flecha ${structure.deflectionMm.toFixed(1)} mm)`,
      })
    }
  }

  for (let i = 0; i < boxes.length; i++) {
    for (let j = 0; j < boxes.length; j++) {
      if (i === j) continue
      const a = boxes[i]
      const b = boxes[j]
      const overlapY = a.b.y < b.b.y + b.b.depth && b.b.y < a.b.y + a.b.depth
      const overlapX = a.b.x < b.b.x + b.b.width && b.b.x < a.b.x + a.b.width
      if (overlapY && b.b.x >= a.b.x) {
        const gap = b.b.x - (a.b.x + a.b.width)
        if (gap >= AISLE_MIN_GAP_MM && gap < option.minAisleWidth) {
          issues.push({
            rackIds: [a.rack.id, b.rack.id],
            message: `Pasillo entre "${a.rack.name}" y "${b.rack.name}": ${gap} mm < ${option.minAisleWidth} mm (${option.label})`,
          })
        }
      }
      if (overlapX && b.b.y >= a.b.y) {
        const gap = b.b.y - (a.b.y + a.b.depth)
        if (gap >= AISLE_MIN_GAP_MM && gap < option.minAisleWidth) {
          issues.push({
            rackIds: [a.rack.id, b.rack.id],
            message: `Pasillo entre "${a.rack.name}" y "${b.rack.name}": ${gap} mm < ${option.minAisleWidth} mm (${option.label})`,
          })
        }
      }
    }
  }

  return issues
}
