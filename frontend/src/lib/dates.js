// Fechas siempre en la hora del negocio, sea cual sea la zona del equipo.
const dateTime = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Madrid',
})

export const formatDateTime = (iso) => (iso ? dateTime.format(new Date(iso)) : '—')
