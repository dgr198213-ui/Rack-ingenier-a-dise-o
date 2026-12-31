import type { RackInstance } from './types'

export function exportRacks(racks: RackInstance[]): void {
  const data = JSON.stringify({ version: 1, racks }, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'racks.json'
  a.click()
  URL.revokeObjectURL(url)
}

export function readRacksFile(file: File): Promise<RackInstance[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        const racks = Array.isArray(parsed) ? parsed : parsed.racks
        if (!Array.isArray(racks)) throw new Error('formato inválido')
        resolve(
          racks.map((r) => ({ rotation: 0, visible: true, ...r })) as RackInstance[],
        )
      } catch (e) {
        reject(e)
      }
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}
