// Cálculos de la pantalla de devolución. El importe definitivo lo decide el
// servidor; esto solo es la estimación que ve el empleado antes de confirmar.
import { lineSubtotalCents, parseCents, parseGrams } from '../../lib/money.js'

/**
 * Texto de cantidad → gramos (unidad interna de cantidad, 1 ud = 1000).
 * Los productos normales solo se devuelven por unidades enteras.
 * null si el texto no es una cantidad válida.
 */
export function parseReturnQuantity(text, isWeighted) {
  const value = String(text ?? '').trim()
  if (isWeighted) return parseGrams(value)
  return /^\d+$/.test(value) ? Number(value) * 1000 : null
}

/**
 * Reembolso estimado en céntimos para devolver `grams` de una línea de venta,
 * con la misma regla que el servidor: si se devuelve la línea entera, su
 * subtotal exacto; si no, cantidad × precio redondeado, sin pasar del subtotal.
 * (No conoce devoluciones previas de la línea: ahí manda el servidor.)
 */
export function estimateRefundCents(line, grams) {
  const subtotal = parseCents(line.subtotal) ?? 0
  if (!grams) return 0
  if (grams === parseGrams(line.quantity)) return subtotal
  const partial = lineSubtotalCents(parseCents(line.unit_price) ?? 0, grams, true)
  return Math.min(partial, subtotal)
}
