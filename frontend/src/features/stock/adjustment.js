export const ADJUSTMENT_TYPES = {
  PURCHASE: { label: 'Entrada de mercancía', hint: 'Suma unidades al stock.' },
  LOSS: { label: 'Pérdida / rotura', hint: 'Resta unidades del stock.' },
  ADJUSTMENT: { label: 'Corrección de inventario', hint: 'Positivo suma, negativo resta.' },
}

/**
 * Variación real que producirá el ajuste (con signo), o null si la cantidad no
 * es válida. Mismas reglas que el backend: entrada y pérdida llevan cantidad
 * positiva (el signo lo pone el tipo); la corrección admite signo; nunca 0.
 */
export function adjustmentDelta(type, text) {
  const value = String(text).trim()
  const signed = type === 'ADJUSTMENT'
  if (!(signed ? /^-?\d+$/ : /^\d+$/).test(value)) return null
  const quantity = Number(value)
  if (quantity === 0) return null
  return type === 'LOSS' ? -quantity : quantity
}
