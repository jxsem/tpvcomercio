import { api } from './client.js'

export const listUsers = () => api('/users', { params: { limit: 100 } })

export const createUser = ({ username, password, role }) =>
  api('/users', { method: 'POST', body: { username, password, role } })

/** data: { role?, active?, password? }: solo lo que cambia. */
export const updateUser = (id, data) => api(`/users/${id}`, { method: 'PATCH', body: data })
