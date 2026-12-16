import { describe, expect, it } from 'vitest'

import { adjustmentDelta } from './adjustment.js'

describe('adjustmentDelta', () => {
  it('entrada suma y pérdida resta, siempre con cantidad positiva', () => {
    expect(adjustmentDelta('PURCHASE', '12')).toBe(12)
    expect(adjustmentDelta('LOSS', '3')).toBe(-3)
    expect(adjustmentDelta('PURCHASE', '-2')).toBeNull()
    expect(adjustmentDelta('LOSS', '-2')).toBeNull()
  })

  it('la corrección admite signo', () => {
    expect(adjustmentDelta('ADJUSTMENT', '-4')).toBe(-4)
    expect(adjustmentDelta('ADJUSTMENT', '5')).toBe(5)
  })

  it('rechaza 0, decimales y texto vacío', () => {
    expect(adjustmentDelta('ADJUSTMENT', '0')).toBeNull()
    expect(adjustmentDelta('PURCHASE', '1.5')).toBeNull()
    expect(adjustmentDelta('PURCHASE', '')).toBeNull()
  })
})
