import { api } from './client.js'

// Un comercio tiene pocas categorías: con el máximo de la API basta.
export const listCategories = () => api('/categories', { params: { limit: 100 } })

export const createCategory = (name) => api('/categories', { method: 'POST', body: { name } })

export const updateCategory = (id, data) => api(`/categories/${id}`, { method: 'PATCH', body: data })
