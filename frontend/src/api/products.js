import { api } from './client.js'

export const getProductByEan = (ean) => api(`/products/ean/${ean}`)

export const getProduct = (id) => api(`/products/${id}`)

export const searchProducts = (q, { limit = 20 } = {}) =>
  api('/products', { params: { q, active: true, limit } })

/** Listado paginado para administración: { q, category_id, active, limit, offset }. */
export const listProducts = (params) => api('/products', { params })

// El backend aún no filtra por is_weighted: se filtra aquí (hasta 100 activos).
export async function listWeightedProducts() {
  const products = await api('/products', { params: { active: true, limit: 100 } })
  return products.filter((p) => p.is_weighted)
}

export const createProduct = (data) => api('/products', { method: 'POST', body: data })

/** Solo se envían los campos que cambian: omitir un campo = no modificarlo. */
export const updateProduct = (id, data) => api(`/products/${id}`, { method: 'PATCH', body: data })

export const deactivateProduct = (id) => api(`/products/${id}/deactivate`, { method: 'POST' })

export const activateProduct = (id) => api(`/products/${id}/activate`, { method: 'POST' })

export const listActiveCategories = () =>
  api('/categories', { params: { active: true, limit: 100 } })
