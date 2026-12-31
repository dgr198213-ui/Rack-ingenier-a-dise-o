import type { RackInstance, RackParams } from '../types'
import { COMMON_PARAM_KEYS, PARAM_LABELS, RACK_TYPE_LABELS, TYPE_PARAM_KEYS } from '../catalog'
import { STEEL_PROFILES, checkRackStructure } from '../structural'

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
  const structure = checkRackStructure(rack.type, rack.params)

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
      <label className="field">
        {PARAM_LABELS.beamProfile}
        <select
          value={rack.params.beamProfile}
          onChange={(e) => onUpdateParams(rack.id, { beamProfile: e.target.value })}
        >
          {STEEL_PROFILES.map((profile) => (
            <option key={profile.name} value={profile.name}>
              {profile.name}
            </option>
          ))}
        </select>
      </label>
      <div className={`structural ${structure.ok ? 'ok' : 'fail'}`}>
        <strong>Verificación estructural simplificada</strong>
        <span>
          σ {structure.stressMPa.toFixed(0)} MPa · flecha {structure.deflectionMm.toFixed(1)} /{' '}
          {structure.deflectionLimitMm.toFixed(1)} mm
        </span>
        <span>
          Utilización {Math.round(structure.utilization * 100)} % · {structure.ok ? 'Cumple' : 'No cumple'}
        </span>
        <small>No sustituye un análisis FEA validado.</small>
      </div>
      <button className="secondary" onClick={() => onRotate(rack.id)}>
        Rotar 90°
      </button>
      <button className="danger" onClick={() => onRemove(rack.id)}>
        Eliminar rack
      </button>
    </aside>
  )
}
