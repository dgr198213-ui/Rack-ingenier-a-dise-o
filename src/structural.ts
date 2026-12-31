import type { RackParams, RackType } from './types'

export interface SteelProfile {
  name: string
  ixCm4: number
  welCm3: number
}

export const STEEL_PROFILES: SteelProfile[] = [
  { name: 'IPE100', ixCm4: 171, welCm3: 34.2 },
  { name: 'IPE120', ixCm4: 332, welCm3: 55.4 },
  { name: 'IPE140', ixCm4: 541, welCm3: 77.3 },
  { name: 'IPE160', ixCm4: 869, welCm3: 109 },
  { name: 'IPE180', ixCm4: 1317, welCm3: 146 },
  { name: 'IPE200', ixCm4: 1943, welCm3: 194 },
]

const E_MODULO = 210000
const FY = 275

export interface StructuralResult {
  profile: string
  stressMPa: number
  deflectionMm: number
  deflectionLimitMm: number
  utilization: number
  ok: boolean
}

export function checkRackStructure(type: RackType, p: RackParams): StructuralResult {
  const profile = STEEL_PROFILES.find((s) => s.name === p.beamProfile) ?? STEEL_PROFILES[1]
  const inertia = profile.ixCm4 * 1e4
  const sectionModulus = profile.welCm3 * 1e3
  let stress: number
  let deflection: number
  let span: number
  if (type === 'cantilever') {
    span = p.armLength
    const force = p.maxLoadPerArmKg * 9.80665
    stress = (force * span) / sectionModulus
    deflection = (force * span ** 3) / (3 * E_MODULO * inertia)
  } else {
    span = p.bayWidth
    const force = (p.maxLoadPerLevelKg / 2) * 9.80665
    const q = force / span
    stress = ((q * span * span) / 8) / sectionModulus
    deflection = (5 * q * span ** 4) / (384 * E_MODULO * inertia)
  }
  const deflectionLimit = span / 200
  return {
    profile: profile.name,
    stressMPa: stress,
    deflectionMm: deflection,
    deflectionLimitMm: deflectionLimit,
    utilization: stress / FY,
    ok: stress <= FY && deflection <= deflectionLimit,
  }
}
