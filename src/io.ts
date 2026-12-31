import type { RackInstance, RackType, RefShape } from './types'
import { DEFAULT_PARAMS } from './catalog'

export interface ProjectData {
  racks: RackInstance[]
  references: RefShape[]
}

export function exportProject(racks: RackInstance[], references: RefShape[]): void {
  const data = JSON.stringify({ version: 2, racks, references }, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'proyecto.json'
  a.click()
  URL.revokeObjectURL(url)
}

export function readProjectFile(file: File): Promise<ProjectData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        const racks = Array.isArray(parsed) ? parsed : parsed.racks
        if (!Array.isArray(racks)) throw new Error('formato inválido')
        const normalized = racks.map((r) => ({
          rotation: 0,
          visible: true,
          ...r,
          params: { ...DEFAULT_PARAMS[r.type as RackType], ...r.params },
        })) as RackInstance[]
        const references = (Array.isArray(parsed) ? [] : (parsed.references ?? [])) as RefShape[]
        resolve({ racks: normalized, references })
      } catch (e) {
        reject(e)
      }
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}
