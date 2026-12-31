import { useCallback, useMemo, useState } from 'react'
import type { ForkliftType, RackInstance, RackParams, RackType, RenderMode } from './types'
import { DEFAULT_PARAMS, RACK_TYPE_LABELS } from './catalog'
import { exportRacks, readRacksFile } from './io'
import { exportRacksGLTF } from './exporter3d'
import { findFreePosition } from './placement'
import { palletCapacity } from './geometry'
import { validateLayout } from './validation'
import Sidebar from './components/Sidebar'
import PropertiesPanel from './components/PropertiesPanel'
import FloorPlan2D from './components/FloorPlan2D'
import Viewer3D from './components/Viewer3D'
import StatusBar from './components/StatusBar'

let counter = 0

export default function App() {
  const [racks, setRacks] = useState<RackInstance[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [view, setView] = useState<'2d' | '3d' | 'split'>('2d')
  const [renderMode, setRenderMode] = useState<RenderMode>('solid')
  const [forklift, setForklift] = useState<ForkliftType>('reach')
  const [warehouseHeight, setWarehouseHeight] = useState(12000)
  const [showCatalog, setShowCatalog] = useState(() => window.innerWidth > 900)
  const [showProperties, setShowProperties] = useState(() => window.innerWidth > 900)

  const addRack = useCallback((type: RackType) => {
    counter += 1
    const params = { ...DEFAULT_PARAMS[type] }
    setRacks((prev) => {
      const pos = findFreePosition(prev, type, params)
      const rack: RackInstance = {
        id: crypto.randomUUID(),
        type,
        name: `${RACK_TYPE_LABELS[type]} ${counter}`,
        x: pos.x,
        y: pos.y,
        rotation: 0,
        visible: true,
        params,
      }
      setSelectedId(rack.id)
      return [...prev, rack]
    })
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

  const rotateRack = useCallback((id: string) => {
    setRacks((prev) => prev.map((r) => (r.id === id ? { ...r, rotation: (r.rotation + 90) % 360 } : r)))
  }, [])

  const toggleVisibility = useCallback((id: string) => {
    setRacks((prev) => prev.map((r) => (r.id === id ? { ...r, visible: !r.visible } : r)))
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

  const visibleRacks = useMemo(() => racks.filter((r) => r.visible), [racks])
  const issues = useMemo(
    () => validateLayout(visibleRacks, forklift, warehouseHeight),
    [visibleRacks, forklift, warehouseHeight],
  )
  const capacity = useMemo(
    () => visibleRacks.reduce((sum, r) => sum + palletCapacity(r.type, r.params), 0),
    [visibleRacks],
  )
  const selected = racks.find((r) => r.id === selectedId) ?? null
  const show3d = view === '3d' || view === 'split'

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
          <button className={view === 'split' ? 'active' : ''} onClick={() => setView('split')}>
            Split 2D/3D
          </button>
        </div>
        {show3d && (
          <div className="view-toggle">
            <button className={renderMode === 'solid' ? 'active' : ''} onClick={() => setRenderMode('solid')}>
              Sólido
            </button>
            <button className={renderMode === 'shaded' ? 'active' : ''} onClick={() => setRenderMode('shaded')}>
              Sombreado
            </button>
            <button className={renderMode === 'wireframe' ? 'active' : ''} onClick={() => setRenderMode('wireframe')}>
              Alámbrico
            </button>
          </div>
        )}
        <div className="view-toggle">
          <button className={showCatalog ? 'active' : ''} onClick={() => setShowCatalog((v) => !v)}>
            Catálogo
          </button>
          <button className={showProperties ? 'active' : ''} onClick={() => setShowProperties((v) => !v)}>
            Propiedades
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
          {show3d && <button onClick={() => exportRacksGLTF(visibleRacks)}>Exportar GLTF</button>}
        </div>
      </header>
      <div className="app-body">
        {showCatalog && (
          <Sidebar
            racks={racks}
            selectedId={selectedId}
            onAdd={addRack}
            onSelect={setSelectedId}
            onRemove={removeRack}
            onToggleVisibility={toggleVisibility}
          />
        )}
        <main className={`viewport ${view === 'split' ? 'split' : ''}`}>
          {(view === '2d' || view === 'split') && (
            <FloorPlan2D
              racks={visibleRacks}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onMove={moveRack}
              issues={issues}
            />
          )}
          {show3d && (
            <Viewer3D racks={visibleRacks} selectedId={selectedId} onSelect={setSelectedId} renderMode={renderMode} />
          )}
        </main>
        {showProperties && (
          <PropertiesPanel
            rack={selected}
            onRename={renameRack}
            onUpdateParams={updateParams}
            onRotate={rotateRack}
            onRemove={removeRack}
          />
        )}
      </div>
      <StatusBar
        forklift={forklift}
        onForkliftChange={setForklift}
        warehouseHeight={warehouseHeight}
        onWarehouseHeightChange={setWarehouseHeight}
        capacity={capacity}
        issues={issues}
      />
    </div>
  )
}
