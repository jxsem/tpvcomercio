// Cliente HTTP único: añade el token, normaliza errores y avisa si caduca la sesión.

const TOKEN_KEY = 'tpv.token'
const API_BASE = import.meta.env.VITE_API_BASE ?? '/api'

// sessionStorage: el token muere al cerrar el navegador (además de caducar
// en el servidor a los JWT_EXPIRE_MINUTES).
export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token)
    else sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // Almacenamiento bloqueado: la sesión dura lo que la pestaña.
  }
}

export class ApiError extends Error {
  constructor(status, detail) {
    super(ApiError.messageFrom(status, detail))
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }

  // FastAPI devuelve `detail` como texto (errores de negocio) o como lista
  // (validación de Pydantic). La interfaz siempre recibe un texto legible.
  static messageFrom(status, detail) {
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail) && detail.length > 0) {
      return detail
        .map((d) => (d.msg ?? '').replace(/^Value error, /, ''))
        .filter(Boolean)
        .join('. ')
    }
    if (status === 0) return 'No se puede conectar con el servidor'
    if (status >= 500) return 'Error interno del servidor'
    return `Error ${status}`
  }
}

export const AUTH_EXPIRED_EVENT = 'auth:expired'

export async function api(path, { method = 'GET', body, params, auth = true } = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== '') query.set(key, value)
  }
  const url = `${API_BASE}${path}${query.size ? `?${query}` : ''}`

  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = auth ? getToken() : null
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0)
  }

  if (res.status === 401 && token) {
    setToken(null)
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
  }
  if (res.status === 204) return null

  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.detail)
  return data
}
