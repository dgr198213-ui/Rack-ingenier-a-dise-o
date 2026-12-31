import type { RackInstance, RackParams } from '../types'
import { COMMON_PARAM_KEYS, PARAM_LABELS, RACK_TYPE_LABELS, TYPE_PARAM_KEYS } from '../catalog'

interface Props {
  rack: RackInstance | null
  onRename: (id: string, name: string) => void
  onUpdateParams: (id: string, params: Partial<RackParams>) => void
  onRotate: (id: string) => void
  onRemove: (id: string) => void
}

export default function PropertiesPanel({ rack, onRename, onUpdateParams, onRotate, onRemove }: Props) {
  if (!rack) {
    return (
      <aside className="properties">
        <h2>Propiedades</h2>
        <p className="hint">Selecciona un rack para editarlo.</p>
      </aside>
    )
  }

  const keys = [...COMMON_PARAM_KEYS, ...TYPE_PARAM_KEYS[rack.type]]

  return (
    <aside className="properties">
      <h2>Propiedades</h2>
      <label className="field">
        Nombre
        <input value={rack.name} onChange={(e) => onRename(rack.id, e.target.value)} />
      </label>
      <p className="field-type">
        Tipo: {RACK_TYPE_LABELS[rack.type]} · Rotación: {rack.rotation}°
      </p>
      {keys.map((key) => (
        <label key={key} className="field">
          {PARAM_LABELS[key]}
          <input
            type="number"
            min={1}
            value={rack.params[key]}
            onChange={(e) => {
              const value = Math.max(1, Math.round(Number(e.target.value) || 1))
              const patch: Partial<RackParams> = {}
              patch[key] = value
              onUpdateParams(rack.id, patch)
            }}
          />
        </label>
      ))}
      <button className="secondary" onClick={() => onRotate(rack.id)}>
        Rotar 90°
      </button>
      <button className="danger" onClick={() => onRemove(rack.id)}>
        Eliminar rack
      </button>
    </aside>
  )
}
