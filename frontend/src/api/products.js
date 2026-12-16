import { api } from './client.js'

export const getProductByEan = (ean) => api(`/products/ean/${ean}`)

export const searchProducts = (q, { limit = 20 } = {}) =>
  api('/products', { params: { q, active: true, limit } })

// El backend aún no filtra por is_weighted: se filtra aquí (hasta 100 activos).
export async function listWeightedProducts() {
  const products = await api('/products', { params: { active: true, limit: 100 } })
  return products.filter((p) => p.is_weighted)
}

export const createProduct = (data) => api('/products', { method: 'POST', body: data })

export const listActiveCategories = () =>
  api('/categories', { params: { active: true, limit: 100 } })
