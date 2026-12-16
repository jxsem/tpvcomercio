import { describe, expect, it } from 'vitest'

import { estimateRefundCents, parseReturnQuantity } from './returnLines.js'

describe('parseReturnQuantity', () => {
  it('acepta solo unidades enteras en productos normales', () => {
    expect(parseReturnQuantity('2', false)).toBe(2000)
    expect(parseReturnQuantity(' 0 ', false)).toBe(0)
    expect(parseReturnQuantity('1,5', false)).toBeNull()
    expect(parseReturnQuantity('', false)).toBeNull()
    expect(parseReturnQuantity('-1', false)).toBeNull()
  })

  it('acepta kilos con hasta 3 decimales en pesables', () => {
    expect(parseReturnQuantity('0,25', true)).toBe(250)
    expect(parseReturnQuantity('1.742', true)).toBe(1742)
    expect(parseReturnQuantity('0,1234', true)).toBeNull()
  })
})

describe('estimateRefundCents', () => {
  const line = { quantity: '3.000', unit_price: '1.20', subtotal: '3.60' }

  it('devuelve el subtotal exacto si se devuelve la línea entera', () => {
    expect(estimateRefundCents(line, 3000)).toBe(360)
  })

  it('calcula las parciales como cantidad × precio', () => {
    expect(estimateRefundCents(line, 1000)).toBe(120)
    expect(estimateRefundCents(line, 2000)).toBe(240)
  })

  it('redondea los pesables a céntimos (mitad hacia arriba)', () => {
    const weighted = { quantity: '0.742', unit_price: '2.99', subtotal: '2.22' }
    // 0,335 kg × 2,99 = 1,00165 → 1,00
    expect(estimateRefundCents(weighted, 335)).toBe(100)
    expect(estimateRefundCents(weighted, 742)).toBe(222)
  })

  it('nunca supera el subtotal de la línea', () => {
    // Subtotal redondeado a la baja: la parcial podría pasarse por un céntimo.
    const odd = { quantity: '0.500', unit_price: '0.99', subtotal: '0.49' }
    expect(estimateRefundCents(odd, 499)).toBeLessThanOrEqual(49)
  })

  it('es 0 sin cantidad', () => {
    expect(estimateRefundCents(line, 0)).toBe(0)
    expect(estimateRefundCents(line, null)).toBe(0)
  })
})
