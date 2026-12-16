import { describe, expect, it } from 'vitest'

import {
  centsToApi,
  formatCents,
  gramsToApi,
  lineSubtotalCents,
  parseCents,
  parseGrams,
  parseSignedCents,
} from './money.js'

describe('parseCents', () => {
  it.each([
    ['12.50', 1250],
    ['12,5', 1250],
    ['0', 0],
    ['0.07', 7],
    [' 20 ', 2000],
    [19.99, 1999],
  ])('%s → %s', (input, expected) => expect(parseCents(input)).toBe(expected))

  it.each(['', 'abc', '-1', '1.234', '1,2,3', null])('rechaza %s', (input) =>
    expect(parseCents(input)).toBeNull(),
  )
})

describe('parseGrams', () => {
  it('admite hasta 3 decimales', () => {
    expect(parseGrams('0,742')).toBe(742)
    expect(parseGrams('1.5')).toBe(1500)
    expect(parseGrams('0.0005')).toBeNull()
  })
})

describe('formato hacia la API', () => {
  it('centsToApi', () => {
    expect(centsToApi(1250)).toBe('12.50')
    expect(centsToApi(7)).toBe('0.07')
  })
  it('gramsToApi', () => {
    expect(gramsToApi(742)).toBe('0.742')
    expect(gramsToApi(2000)).toBe('2.000')
  })
  it('formatCents usa formato español', () => {
    expect(formatCents(123456)).toMatch(/1\.?234,56\s€/)
  })
})

describe('lineSubtotalCents', () => {
  it('unidades: precio × cantidad', () => {
    expect(lineSubtotalCents(95, 3, false)).toBe(285)
  })
  it('pesables: redondeo a céntimos, mitad hacia arriba', () => {
    // 0,742 kg × 1,99 € = 1,47658 → 1,48
    expect(lineSubtotalCents(199, 742, true)).toBe(148)
    // 0,500 kg × 0,01 € = 0,005 → 0,01 (mitad hacia arriba)
    expect(lineSubtotalCents(1, 500, true)).toBe(1)
    // 0,499 kg × 0,01 € = 0,00499 → 0,00
    expect(lineSubtotalCents(1, 499, true)).toBe(0)
  })
})

describe('parseSignedCents', () => {
  it('admite negativos', () => {
    expect(parseSignedCents('-3.20')).toBe(-320)
    expect(parseSignedCents('0.00')).toBe(0)
    expect(parseSignedCents('x')).toBeNull()
  })
})
