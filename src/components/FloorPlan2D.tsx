import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Group, Layer, Line, Rect, Stage, Text } from 'react-konva'
import type { RackInstance } from '../types'
import { RACK_TYPE_COLORS } from '../catalog'
import { rackFootprint } from '../geometry'
import { snapPosition } from '../placement'
import type { ValidationIssue } from '../validation'

const SCALE = 0.05
const GRID_MM = 500
const GRID_PX = GRID_MM * SCALE

function useSize(ref: RefObject<HTMLDivElement>) {
  const [size, setSize] = useState({ width: 800, height: 600 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      setSize({ width: el.clientWidth, height: el.clientHeight })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return size
}

interface Props {
  racks: RackInstance[]
  selectedId: string | null
  onSelect: (id: string) => void
  onMove: (id: string, x: number, y: number) => void
  issues: ValidationIssue[]
}

export default function FloorPlan2D({ racks, selectedId, onSelect, onMove, issues }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { width, height } = useSize(containerRef)
  const issueRackIds = new Set(issues.flatMap((issue) => issue.rackIds))

  const verticalLines: number[] = []
  for (let x = 0; x <= width; x += GRID_PX) verticalLines.push(x)
  const horizontalLines: number[] = []
  for (let y = 0; y <= height; y += GRID_PX) horizontalLines.push(y)

  return (
    <div className="floorplan" ref={containerRef}>
      <Stage width={width} height={height}>
        <Layer>
          <Rect x={0} y={0} width={width} height={height} fill="#fafafa" />
          {verticalLines.map((x) => (
            <Line key={`v${x}`} points={[x, 0, x, height]} stroke="#e5e7eb" strokeWidth={1} />
          ))}
          {horizontalLines.map((y) => (
            <Line key={`h${y}`} points={[0, y, width, y]} stroke="#e5e7eb" strokeWidth={1} />
          ))}
          {racks.map((rack) => {
            const fp = rackFootprint(rack.type, rack.params, rack.rotation)
            const w = fp.width * SCALE
            const h = fp.depth * SCALE
            const selected = rack.id === selectedId
            const hasIssue = issueRackIds.has(rack.id)
            const stroke = hasIssue ? '#dc2626' : selected ? '#111827' : RACK_TYPE_COLORS[rack.type]
            return (
              <Group
                key={rack.id}
                x={rack.x * SCALE}
                y={rack.y * SCALE}
                draggable
                onClick={() => onSelect(rack.id)}
                onTap={() => onSelect(rack.id)}
                onDragEnd={(e) => {
                  const snapped = snapPosition(rack, racks, e.target.x() / SCALE, e.target.y() / SCALE)
                  e.target.position({ x: snapped.x * SCALE, y: snapped.y * SCALE })
                  onMove(rack.id, snapped.x, snapped.y)
                }}
              >
                <Rect
                  width={w}
                  height={h}
                  fill={RACK_TYPE_COLORS[rack.type]}
                  opacity={0.35}
                  stroke={stroke}
                  strokeWidth={hasIssue || selected ? 2 : 1}
                />
                <Text
                  text={`${rack.name}\n${fp.width} × ${fp.depth} mm`}
                  x={4}
                  y={4}
                  width={Math.max(w - 8, 10)}
                  fontSize={11}
                  fill="#111827"
                  listening={false}
                  ellipsis
                  lineHeight={1.2}
                />
              </Group>
            )
          })}
        </Layer>
      </Stage>
    </div>
  )
}
