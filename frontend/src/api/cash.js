import { api } from './client.js'

// 404 si no hay caja abierta: se traduce a null para que la interfaz lo trate
// como un estado normal y no como un error.
export async function getCurrentCash() {
  try {
    return await api('/cash/current')
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

export const openCash = (opening_amount) =>
  api('/cash/open', { method: 'POST', body: { opening_amount } })

export const closeCash = (closing_amount) =>
  api('/cash/close', { method: 'POST', body: { closing_amount } })

/** Solo admin. date: "YYYY-MM-DD" (por defecto, hoy en la hora del negocio). */
export const getDailySummary = (date) => api('/cash/daily-summary', { params: { date } })
