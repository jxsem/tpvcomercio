import { api } from './client.js'

/** items: [{ sale_item_id, quantity: "1.000", restock }]. El importe lo calcula el servidor. */
export const createReturn = (original_sale_id, method, items) =>
  api('/returns', { method: 'POST', body: { original_sale_id, method, items } })

/** Solo admin. params: { limit, offset } */
export const listReturns = (params) => api('/returns', { params })

export const getReturn = (id) => api(`/returns/${id}`)
