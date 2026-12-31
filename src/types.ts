export type RackType = 'selective' | 'drive-in' | 'push-back' | 'pallet-shuttle' | 'cantilever'

export type ForkliftType = 'counterbalanced' | 'reach' | 'vna'

export type RenderMode = 'solid' | 'shaded' | 'wireframe'

export interface RackParams {
  levels: number
  bays: number
  bayWidth: number
  frameHeight: number
  frameDepth: number
  depthPallets: number
  armLength: number
}

export interface RackInstance {
  id: string
  type: RackType
  name: string
  x: number
  y: number
  rotation: number
  visible: boolean
  params: RackParams
}

export interface Box3D {
  position: [number, number, number]
  size: [number, number, number]
}

export interface Footprint {
  width: number
  depth: number
}
