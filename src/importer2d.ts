import type { RefShape } from './types'

interface RawEntity {
  type: string
  data: Map<string, string[]>
}

function readEntities(lines: string[]): RawEntity[] {
  const entities: RawEntity[] = []
  let inEntities = false
  let i = 0
  while (i + 1 < lines.length) {
    const code = lines[i].trim()
    const value = lines[i + 1].trim()
    i += 2
    if (code === '0' && value === 'SECTION') {
      if (i + 1 < lines.length && lines[i].trim() === '2') {
        inEntities = lines[i + 1].trim().toUpperCase() === 'ENTITIES'
        i += 2
      }
      continue
    }
    if (code === '0' && value === 'ENDSEC') {
      inEntities = false
      continue
    }
    if (!inEntities) continue
    if (code !== '0') continue
    const entity: RawEntity = { type: value.toUpperCase(), data: new Map() }
    entities.push(entity)
    while (i + 1 < lines.length && lines[i].trim() !== '0') {
      const c = lines[i].trim()
      const v = lines[i + 1].trim()
      i += 2
      const arr = entity.data.get(c) ?? []
      arr.push(v)
      entity.data.set(c, arr)
    }
  }
  return entities
}

export function parseDXF(text: string): RefShape[] {
  const entities = readEntities(text.split(/\r?\n/))
  const shapes: RefShape[] = []
  let polyline: [number, number][] | null = null
  const nums = (e: RawEntity, code: string) => (e.data.get(code) ?? []).map(Number)
  for (const e of entities) {
    if (e.type === 'LINE') {
      const [x1] = nums(e, '10')
      const [y1] = nums(e, '20')
      const [x2] = nums(e, '11')
      const [y2] = nums(e, '21')
      if ([x1, y1, x2, y2].every((n) => n != null && !Number.isNaN(n))) {
        shapes.push({ id: crypto.randomUUID(), points: [[x1, y1], [x2, y2]] })
      }
    } else if (e.type === 'LWPOLYLINE') {
      const xs = nums(e, '10')
      const ys = nums(e, '20')
      const points = xs
        .map((x, idx) => [x, ys[idx]] as [number, number])
        .filter((p) => p[1] != null && !Number.isNaN(p[1]))
      if (points.length >= 2) shapes.push({ id: crypto.randomUUID(), points })
    } else if (e.type === 'POLYLINE') {
      polyline = []
    } else if (e.type === 'VERTEX' && polyline) {
      const [x] = nums(e, '10')
      const [y] = nums(e, '20')
      if (x != null && y != null && !Number.isNaN(x) && !Number.isNaN(y)) polyline.push([x, y])
    } else if (e.type === 'SEQEND' && polyline) {
      if (polyline.length >= 2) shapes.push({ id: crypto.randomUUID(), points: polyline })
      polyline = null
    } else if (e.type === 'CIRCLE') {
      const [cx] = nums(e, '10')
      const [cy] = nums(e, '20')
      const [r] = nums(e, '40')
      if (cx != null && cy != null && r != null && !Number.isNaN(cx + cy + r)) {
        const points: [number, number][] = []
        for (let k = 0; k <= 32; k++) {
          const a = (k / 32) * Math.PI * 2
          points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
        }
        shapes.push({ id: crypto.randomUUID(), points })
      }
    }
  }
  return shapes
}
