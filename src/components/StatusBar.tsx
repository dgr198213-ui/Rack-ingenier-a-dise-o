import type { ForkliftType } from '../types'
import { FORKLIFT_OPTIONS } from '../catalog'
import type { ValidationIssue } from '../validation'

interface Props {
  forklift: ForkliftType
  onForkliftChange: (forklift: ForkliftType) => void
  warehouseHeight: number
  onWarehouseHeightChange: (height: number) => void
  capacity: number
  issues: ValidationIssue[]
}

export default function StatusBar({
  forklift,
  onForkliftChange,
  warehouseHeight,
  onWarehouseHeightChange,
  capacity,
  issues,
}: Props) {
  return (
    <footer className="statusbar">
      <div className="statusbar-controls">
        <label>
          Montacargas
          <select value={forklift} onChange={(e) => onForkliftChange(e.target.value as ForkliftType)}>
            {FORKLIFT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label} (≥ {o.minAisleWidth} mm)
              </option>
            ))}
          </select>
        </label>
        <label>
          Alto nave (mm)
          <input
            type="number"
            min={1000}
            step={500}
            value={warehouseHeight}
            onChange={(e) => onWarehouseHeightChange(Math.max(1000, Number(e.target.value) || 12000))}
          />
        </label>
        <span>Capacidad aprox: {capacity} palets</span>
        <span className={issues.length > 0 ? 'alert-count error' : 'alert-count'}>
          {issues.length} alerta(s)
        </span>
      </div>
      {issues.length > 0 && (
        <ul className="statusbar-alerts">
          {issues.map((issue, i) => (
            <li key={i}>{issue.message}</li>
          ))}
        </ul>
      )}
    </footer>
  )
}
