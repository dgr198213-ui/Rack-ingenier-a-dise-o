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
  beamProfile: string
  maxLoadPerLevelKg: number
  maxLoadPerArmKg: number
}

export type NumericParamKey = {
  [K in keyof RackParams]: RackParams[K] extends number ? K : never
}[keyof RackParams]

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

export interface RefShape {
  id: string
  points: [number, number][]
}

export interface PalletSlot {
  id: string
  rackId: string
  rackName: string
  level: number
  bay: number
  position: [number, number, number]
}

export interface CameraPreset {
  nonce: number
  position: [number, number, number]
  target: [number, number, number]
}

export interface Box3D {
  position: [number, number, number]
  size: [number, number, number]
}

export interface Footprint {
  width: number
  depth: number
}
