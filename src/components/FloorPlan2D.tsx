import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Circle, Group, Layer, Line, Rect, Stage, Text } from 'react-konva'
import type Konva from 'konva'
import type { RackInstance, RefShape } from '../types'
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
  references: RefShape[]
  selectedId: string | null
  onSelect: (id: string) => void
  onMove: (id: string, x: number, y: number) => void
  issues: ValidationIssue[]
  measureActive: boolean
}

export default function FloorPlan2D({
  racks,
  references,
  selectedId,
  onSelect,
  onMove,
  issues,
  measureActive,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { width, height } = useSize(containerRef)
  const [measurePoints, setMeasurePoints] = useState<[number, number][]>([])
  const issueRackIds = new Set(issues.flatMap((issue) => issue.rackIds))

  useEffect(() => {
    if (!measureActive) setMeasurePoints([])
  }, [measureActive])

  const handlePointer = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!measureActive) return
    const stage = e.target.getStage()
    const pos = stage?.getPointerPosition()
    if (!pos) return
    const point: [number, number] = [pos.x / SCALE, pos.y / SCALE]
    setMeasurePoints((prev) => (prev.length >= 2 ? [point] : [...prev, point]))
  }

  const verticalLines: number[] = []
  for (let x = 0; x <= width; x += GRID_PX) verticalLines.push(x)
  const horizontalLines: number[] = []
  for (let y = 0; y <= height; y += GRID_PX) horizontalLines.push(y)

  const measureDistance =
    measurePoints.length === 2
      ? Math.hypot(measurePoints[1][0] - measurePoints[0][0], measurePoints[1][1] - measurePoints[0][1])
      : null

  return (
    <div className="floorplan" ref={containerRef} style={{ cursor: measureActive ? 'crosshair' : 'default' }}>
      <Stage width={width} height={height} onMouseDown={handlePointer} onTap={handlePointer}>
        <Layer>
          <Rect x={0} y={0} width={width} height={height} fill="#fafafa" />
          {verticalLines.map((x) => (
            <Line key={`v${x}`} points={[x, 0, x, height]} stroke="#e5e7eb" strokeWidth={1} />
          ))}
          {horizontalLines.map((y) => (
            <Line key={`h${y}`} points={[0, y, width, y]} stroke="#e5e7eb" strokeWidth={1} />
          ))}
          {references.map((ref) =>
            ref.points.length > 1 ? (
              <Line
                key={ref.id}
                points={ref.points.flatMap((p) => [p[0] * SCALE, p[1] * SCALE])}
                stroke="#6b7280"
                strokeWidth={1}
                dash={[4, 4]}
                listening={false}
              />
            ) : null,
          )}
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
                draggable={!measureActive}
                onClick={() => {
                  if (!measureActive) onSelect(rack.id)
                }}
                onTap={() => {
                  if (!measureActive) onSelect(rack.id)
                }}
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
          {measurePoints.map((p, i) => (
            <Circle key={i} x={p[0] * SCALE} y={p[1] * SCALE} radius={4} fill="#2563eb" listening={false} />
          ))}
          {measurePoints.length === 2 && measureDistance != null && (
            <>
              <Line
                points={[
                  measurePoints[0][0] * SCALE,
                  measurePoints[0][1] * SCALE,
                  measurePoints[1][0] * SCALE,
                  measurePoints[1][1] * SCALE,
                ]}
                stroke="#2563eb"
                strokeWidth={2}
                listening={false}
              />
              <Text
                text={`${Math.round(measureDistance)} mm`}
                x={(measurePoints[0][0] + measurePoints[1][0]) / 2 * SCALE}
                y={(measurePoints[0][1] + measurePoints[1][1]) / 2 * SCALE}
                fontSize={12}
                fill="#2563eb"
                listening={false}
              />
            </>
          )}
        </Layer>
      </Stage>
    </div>
  )
}
