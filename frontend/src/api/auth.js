import { api } from './client.js'

export const login = (username, password) =>
  api('/auth/login', { method: 'POST', body: { username, password }, auth: false })

export const getMe = () => api('/auth/me')

export const logout = () => api('/auth/logout', { method: 'POST' })

export const changePassword = (current_password, new_password) =>
  api('/auth/change-password', { method: 'POST', body: { current_password, new_password } })
