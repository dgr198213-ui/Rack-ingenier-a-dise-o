import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Group, Layer, Line, Rect, Stage, Text } from 'react-konva'
import type { RackInstance } from '../types'
import { RACK_TYPE_COLORS } from '../catalog'
import { rackFootprint } from '../geometry'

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
}

export default function FloorPlan2D({ racks, selectedId, onSelect, onMove }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { width, height } = useSize(containerRef)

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
            const fp = rackFootprint(rack.type, rack.params)
            const w = fp.width * SCALE
            const h = fp.depth * SCALE
            const selected = rack.id === selectedId
            return (
              <Group
                key={rack.id}
                x={rack.x * SCALE}
                y={rack.y * SCALE}
                draggable
                onClick={() => onSelect(rack.id)}
                onTap={() => onSelect(rack.id)}
                onDragEnd={(e) => {
                  const snappedX = Math.round(e.target.x() / GRID_PX) * GRID_PX
                  const snappedY = Math.round(e.target.y() / GRID_PX) * GRID_PX
                  e.target.position({ x: snappedX, y: snappedY })
                  onMove(rack.id, snappedX / SCALE, snappedY / SCALE)
                }}
              >
                <Rect
                  width={w}
                  height={h}
                  fill={RACK_TYPE_COLORS[rack.type]}
                  opacity={0.35}
                  stroke={selected ? '#111827' : RACK_TYPE_COLORS[rack.type]}
                  strokeWidth={selected ? 2 : 1}
                />
                <Text text={rack.name} x={4} y={4} fontSize={12} fill="#111827" listening={false} />
              </Group>
            )
          })}
        </Layer>
      </Stage>
    </div>
  )
}
