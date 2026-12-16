import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import * as authApi from '../api/auth.js'
import { AUTH_EXPIRED_EVENT, getToken, setToken } from '../api/client.js'
import { useToast } from '../components/Toast.jsx'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const toast = useToast()
  // loading: comprobando un token guardado al arrancar.
  const [state, setState] = useState(() => ({
    status: getToken() ? 'loading' : 'anonymous',
    user: null,
  }))

  useEffect(() => {
    if (state.status !== 'loading') return
    authApi
      .getMe()
      .then((user) => setState({ status: 'authenticated', user }))
      .catch(() => {
        setToken(null)
        setState({ status: 'anonymous', user: null })
      })
  }, [state.status])

  // El cliente HTTP emite este evento ante un 401: token caducado o usuario
  // desactivado. El carrito sobrevive en sessionStorage.
  useEffect(() => {
    const onExpired = () => {
      setState((prev) => {
        if (prev.status === 'authenticated') {
          toast.show('La sesión ha caducado. Vuelve a iniciar sesión.', { type: 'error' })
        }
        return { status: 'anonymous', user: null }
      })
      queryClient.clear()
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired)
  }, [queryClient, toast])

  const login = useCallback(async (username, password) => {
    const { access_token } = await authApi.login(username, password)
    setToken(access_token)
    const user = await authApi.getMe()
    setState({ status: 'authenticated', user })
    return user
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Da igual si falla: el token se descarta en el cliente de todos modos.
    }
    setToken(null)
    queryClient.clear()
    setState({ status: 'anonymous', user: null })
  }, [queryClient])

  const value = useMemo(
    () => ({
      ...state,
      isAdmin: state.user?.role === 'ADMIN',
      login,
      logout,
    }),
    [state, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
