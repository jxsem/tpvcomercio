import { describe, expect, it } from 'vitest'

import { todayIso } from './dates.js'

describe('todayIso', () => {
  it('usa la hora de Madrid, no la UTC', () => {
    // 23:30 UTC del 31/12 ya es 1 de enero en Madrid (UTC+1 en invierno).
    expect(todayIso(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01')
    expect(todayIso(new Date('2026-06-15T10:00:00Z'))).toBe('2026-06-15')
  })
})
