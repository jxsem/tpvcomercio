// Dinero en céntimos (enteros) y pesos en gramos (enteros): nunca float.
// La API envía y recibe los Decimal como texto ("12.50", "0.742").

const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
const kg = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 3, maximumFractionDigits: 3 })

/** Convierte un decimal en texto a la unidad mínima (escala 2 → céntimos, 3 → gramos). */
function parseScaled(input, scale) {
  if (input === null || input === undefined) return null
  const text = String(input).trim().replace(',', '.')
  const match = new RegExp(`^(\\d+)(?:\\.(\\d{0,${scale}}))?$`).exec(text)
  if (!match) return null
  const [, int, frac = ''] = match
  return Number(int) * 10 ** scale + Number(frac.padEnd(scale, '0'))
}

function formatScaled(value, scale) {
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)
  const base = 10 ** scale
  return `${sign}${Math.floor(abs / base)}.${String(abs % base).padStart(scale, '0')}`
}

/** "12,5" | "12.50" | 12.5 → 1250. null si no es un importe válido (≥ 0, 2 decimales). */
export const parseCents = (input) => parseScaled(input, 2)

/** Como parseCents pero admite negativos ("-3.20" → -320). */
export function parseSignedCents(input) {
  const text = String(input ?? '').trim()
  const negative = text.startsWith('-')
  const cents = parseCents(negative ? text.slice(1) : text)
  return cents === null ? null : negative ? -cents : cents
}

/** 1250 → "12.50" (formato que espera la API). */
export const centsToApi = (cents) => formatScaled(cents, 2)

/** 1250 → "12,50 €" */
export const formatCents = (cents) => eur.format(cents / 100)

/** Importe de la API ("12.50") → "12,50 €" */
export const formatMoney = (apiAmount) => formatCents(parseCents(apiAmount) ?? 0)

/** "0,742" → 742 gramos. null si no es un peso válido (≥ 0, 3 decimales). */
export const parseGrams = (input) => parseScaled(input, 3)

/** 742 → "0.742" (formato que espera la API). */
export const gramsToApi = (grams) => formatScaled(grams, 3)

/** 742 → "0,742" */
export const formatKg = (grams) => kg.format(grams / 1000)

/** Cantidad de la API ("2.000", "0.742") → "2" o "0,742 kg" según el producto. */
export function formatQuantity(apiQuantity, isWeighted) {
  const grams = parseGrams(apiQuantity) ?? 0
  return isWeighted ? `${formatKg(grams)} kg` : String(grams / 1000)
}

/**
 * Subtotal de una línea en céntimos, con el mismo redondeo que el servidor
 * (cantidad × precio, a céntimos, mitad hacia arriba).
 * `quantity` son unidades en productos normales y gramos en pesables.
 */
export function lineSubtotalCents(priceCents, quantity, isWeighted) {
  if (!isWeighted) return priceCents * quantity
  return Math.floor((priceCents * quantity + 500) / 1000)
}
