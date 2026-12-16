import { api } from './client.js'

export const createSale = (items, payment) =>
  api('/sales', { method: 'POST', body: { items, payment } })
