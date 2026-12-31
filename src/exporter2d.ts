import type { RackInstance, RefShape } from './types'
import { bboxOf } from './placement'

function line(x1: number, y1: number, x2: number, y2: number, layer: string): string {
  return `0\nLINE\n8\n${layer}\n10\n${x1}\n20\n${y1}\n30\n0\n11\n${x2}\n21\n${y2}\n31\n0\n`
}

function rectLines(x: number, y: number, width: number, depth: number, layer: string): string {
  return (
    line(x, y, x + width, y, layer) +
    line(x + width, y, x + width, y + depth, layer) +
    line(x + width, y + depth, x, y + depth, layer) +
    line(x, y + depth, x, y, layer)
  )
}

export function buildDXF(racks: RackInstance[], references: RefShape[]): string {
  let entities = ''
  for (const rack of racks) {
    const b = bboxOf(rack)
    entities += rectLines(b.x, b.y, b.width, b.depth, `rack-${rack.type}`)
  }
  for (const ref of references) {
    for (let i = 0; i + 1 < ref.points.length; i++) {
      const [x1, y1] = ref.points[i]
      const [x2, y2] = ref.points[i + 1]
      entities += line(x1, y1, x2, y2, 'referencia')
    }
  }
  return (
    '0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n0\nENDSEC\n' +
    '0\nSECTION\n2\nENTITIES\n' +
    entities +
    '0\nENDSEC\n0\nEOF\n'
  )
}

export function exportDXF(racks: RackInstance[], references: RefShape[]): void {
  const blob = new Blob([buildDXF(racks, references)], { type: 'application/dxf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'plano.dxf'
  a.click()
  URL.revokeObjectURL(url)
}
