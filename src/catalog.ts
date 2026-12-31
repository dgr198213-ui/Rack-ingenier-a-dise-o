import type { ForkliftType, NumericParamKey, RackParams, RackType } from './types'

export const RACK_TYPES: RackType[] = ['selective', 'drive-in', 'push-back', 'pallet-shuttle', 'cantilever']

export const RACK_TYPE_LABELS: Record<RackType, string> = {
  selective: 'Selectivo',
  'drive-in': 'Drive-in',
  'push-back': 'Push-back',
  'pallet-shuttle': 'Pallet shuttle',
  cantilever: 'Cantilever',
}

export const RACK_TYPE_COLORS: Record<RackType, string> = {
  selective: '#3b82f6',
  'drive-in': '#10b981',
  'push-back': '#f59e0b',
  'pallet-shuttle': '#8b5cf6',
  cantilever: '#ef4444',
}

export const DEFAULT_PARAMS: Record<RackType, RackParams> = {
  selective: { levels: 4, bays: 2, bayWidth: 2700, frameHeight: 10000, frameDepth: 1100, depthPallets: 1, armLength: 1200, beamProfile: 'IPE120', maxLoadPerLevelKg: 3000, maxLoadPerArmKg: 750 },
  'drive-in': { levels: 4, bays: 2, bayWidth: 2700, frameHeight: 10000, frameDepth: 1100, depthPallets: 4, armLength: 1200, beamProfile: 'IPE120', maxLoadPerLevelKg: 3000, maxLoadPerArmKg: 750 },
  'push-back': { levels: 3, bays: 2, bayWidth: 2700, frameHeight: 8000, frameDepth: 1100, depthPallets: 3, armLength: 1200, beamProfile: 'IPE120', maxLoadPerLevelKg: 3000, maxLoadPerArmKg: 750 },
  'pallet-shuttle': { levels: 4, bays: 2, bayWidth: 2700, frameHeight: 12000, frameDepth: 1100, depthPallets: 8, armLength: 1200, beamProfile: 'IPE120', maxLoadPerLevelKg: 3000, maxLoadPerArmKg: 750 },
  cantilever: { levels: 3, bays: 2, bayWidth: 3000, frameHeight: 8000, frameDepth: 1200, depthPallets: 1, armLength: 1800, beamProfile: 'IPE180', maxLoadPerLevelKg: 3000, maxLoadPerArmKg: 750 },
}

export const FORKLIFT_OPTIONS: { value: ForkliftType; label: string; minAisleWidth: number }[] = [
  { value: 'counterbalanced', label: 'Contrabalanceado', minAisleWidth: 3500 },
  { value: 'reach', label: 'Reach truck', minAisleWidth: 2700 },
  { value: 'vna', label: 'VNA', minAisleWidth: 1800 },
]

export const PARAM_LABELS: Record<keyof RackParams, string> = {
  levels: 'Niveles',
  bays: 'Bahías',
  bayWidth: 'Ancho bahía (mm)',
  frameHeight: 'Alto marcos (mm)',
  frameDepth: 'Prof. marcos (mm)',
  depthPallets: 'Palets en profundidad',
  armLength: 'Largo brazos (mm)',
  beamProfile: 'Perfil de acero',
  maxLoadPerLevelKg: 'Carga por nivel (kg)',
  maxLoadPerArmKg: 'Carga por brazo (kg)',
}

export const COMMON_PARAM_KEYS: NumericParamKey[] = ['levels', 'bays', 'bayWidth', 'frameHeight', 'frameDepth']

export const TYPE_PARAM_KEYS: Record<RackType, NumericParamKey[]> = {
  selective: ['maxLoadPerLevelKg'],
  'drive-in': ['depthPallets', 'maxLoadPerLevelKg'],
  'push-back': ['depthPallets', 'maxLoadPerLevelKg'],
  'pallet-shuttle': ['depthPallets', 'maxLoadPerLevelKg'],
  cantilever: ['maxLoadPerArmKg'],
}
