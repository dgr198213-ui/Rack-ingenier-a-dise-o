import { useCallback, useState } from 'react'
import type { RackInstance, RackParams, RackType } from './types'
import { DEFAULT_PARAMS, RACK_TYPE_LABELS } from './catalog'
import { exportRacks, readRacksFile } from './io'
import Sidebar from './components/Sidebar'
import PropertiesPanel from './components/PropertiesPanel'
import FloorPlan2D from './components/FloorPlan2D'
import Viewer3D from './components/Viewer3D'

let counter = 0

export default function App() {
  const [racks, setRacks] = useState<RackInstance[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [view, setView] = useState<'2d' | '3d'>('2d')

  const addRack = useCallback((type: RackType) => {
    counter += 1
    const rack: RackInstance = {
      id: crypto.randomUUID(),
      type,
      name: `${RACK_TYPE_LABELS[type]} ${counter}`,
      x: 1000 + (counter - 1) * 600,
      y: 1000,
      params: { ...DEFAULT_PARAMS[type] },
    }
    setRacks((prev) => [...prev, rack])
    setSelectedId(rack.id)
  }, [])

  const updateParams = useCallback((id: string, params: Partial<RackParams>) => {
    setRacks((prev) => prev.map((r) => (r.id === id ? { ...r, params: { ...r.params, ...params } } : r)))
  }, [])

  const renameRack = useCallback((id: string, name: string) => {
    setRacks((prev) => prev.map((r) => (r.id === id ? { ...r, name } : r)))
  }, [])

  const moveRack = useCallback((id: string, x: number, y: number) => {
    setRacks((prev) => prev.map((r) => (r.id === id ? { ...r, x, y } : r)))
  }, [])

  const removeRack = useCallback((id: string) => {
    setRacks((prev) => prev.filter((r) => r.id !== id))
    setSelectedId((prev) => (prev === id ? null : prev))
  }, [])

  const onImportFile = useCallback((file: File) => {
    readRacksFile(file)
      .then((imported) => {
        setRacks(imported)
        setSelectedId(null)
      })
      .catch(() => alert('No se pudo importar el archivo JSON'))
  }, [])

  const selected = racks.find((r) => r.id === selectedId) ?? null

  return (
    <div className="app">
      <header className="app-header">
        <h1>Rack Ingeniería — Diseñador 2D/3D</h1>
        <div className="view-toggle">
          <button className={view === '2d' ? 'active' : ''} onClick={() => setView('2d')}>
            Planta 2D
          </button>
          <button className={view === '3d' ? 'active' : ''} onClick={() => setView('3d')}>
            Vista 3D
          </button>
        </div>
        <div className="io-actions">
          <button onClick={() => exportRacks(racks)}>Exportar JSON</button>
          <label className="file-label">
            Importar JSON
            <input
              type="file"
              accept="application/json"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onImportFile(file)
                e.target.value = ''
              }}
            />
          </label>
        </div>
      </header>
      <div className="app-body">
        <Sidebar
          racks={racks}
          selectedId={selectedId}
          onAdd={addRack}
          onSelect={setSelectedId}
          onRemove={removeRack}
        />
        <main className="viewport">
          {view === '2d' ? (
            <FloorPlan2D racks={racks} selectedId={selectedId} onSelect={setSelectedId} onMove={moveRack} />
          ) : (
            <Viewer3D racks={racks} selectedId={selectedId} onSelect={setSelectedId} />
          )}
        </main>
        <PropertiesPanel rack={selected} onRename={renameRack} onUpdateParams={updateParams} onRemove={removeRack} />
      </div>
    </div>
  )
}
