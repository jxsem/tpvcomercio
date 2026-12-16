// Fechas siempre en la hora del negocio, sea cual sea la zona del equipo.
const BUSINESS_TZ = 'Europe/Madrid'

const dateTime = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: BUSINESS_TZ,
})

const longDate = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full', timeZone: BUSINESS_TZ })

// en-CA da el formato YYYY-MM-DD que esperan la API y <input type="date">.
const isoDate = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: BUSINESS_TZ,
})

export const formatDateTime = (iso) => (iso ? dateTime.format(new Date(iso)) : '—')

/** "2026-12-16" → "miércoles, 16 de diciembre de 2026" */
export const formatLongDate = (day) => longDate.format(new Date(`${day}T12:00:00Z`))

/** Día de hoy en la hora del negocio, como "YYYY-MM-DD". */
export const todayIso = (now = new Date()) => isoDate.format(now)
