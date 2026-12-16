import { api } from './client.js'

export const createSale = (items, payment) =>
  api('/sales', { method: 'POST', body: { items, payment } })

/** Solo admin. params: { status, limit, offset } */
export const listSales = (params) => api('/sales', { params })

export const getSale = (id) => api(`/sales/${id}`)
