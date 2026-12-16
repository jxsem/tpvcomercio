import { api } from './client.js'

/** Inventario (sin pesables). params: { max_stock, limit, offset } */
export const listStock = (params) => api('/stock', { params })

/** params: { product_id, type, limit, offset } */
export const listMovements = (params) => api('/stock/movements', { params })

/** Solo admin. type: PURCHASE | LOSS | ADJUSTMENT. */
export const createAdjustment = ({ product_id, type, quantity, reason }) =>
  api('/stock/adjustments', { method: 'POST', body: { product_id, type, quantity, reason } })
