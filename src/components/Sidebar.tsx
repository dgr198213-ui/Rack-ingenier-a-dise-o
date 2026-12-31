import type { RackInstance, RackType } from '../types'
import { RACK_TYPES, RACK_TYPE_COLORS, RACK_TYPE_LABELS } from '../catalog'

interface Props {
  racks: RackInstance[]
  selectedId: string | null
  onAdd: (type: RackType) => void
  onSelect: (id: string) => void
  onRemove: (id: string) => void
  onToggleVisibility: (id: string) => void
}

export default function Sidebar({ racks, selectedId, onAdd, onSelect, onRemove, onToggleVisibility }: Props) {
  return (
    <aside className="sidebar">
      <section>
        <h2>Catálogo</h2>
        <div className="catalog">
          {RACK_TYPES.map((type) => (
            <button key={type} className="catalog-item" onClick={() => onAdd(type)}>
              <span className="color-dot" style={{ background: RACK_TYPE_COLORS[type] }} />
              {RACK_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2>Racks ({racks.length})</h2>
        {racks.length === 0 ? (
          <p className="hint">Agrega un rack desde el catálogo.</p>
        ) : (
          <ul className="rack-list">
            {racks.map((r) => (
              <li key={r.id} className={r.id === selectedId ? 'selected' : ''}>
                <button className="rack-name" onClick={() => onSelect(r.id)}>
                  <span className="color-dot" style={{ background: RACK_TYPE_COLORS[r.type] }} />
                  {r.name}
                </button>
                <button
                  className="icon-button"
                  title={r.visible ? 'Ocultar' : 'Mostrar'}
                  style={{ opacity: r.visible ? 1 : 0.35 }}
                  onClick={() => onToggleVisibility(r.id)}
                >
                  👁
                </button>
                <button className="icon-button" title="Eliminar" onClick={() => onRemove(r.id)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  )
}
