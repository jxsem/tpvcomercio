import { Navigate, Outlet, useLocation } from 'react-router'

import { Spinner } from '../components/Spinner.jsx'
import { useCurrentCash } from '../features/cash/useCurrentCash.js'
import { useAuth } from './AuthProvider.jsx'

export function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <Spinner fullScreen />
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

export function RequireAdmin() {
  const { isAdmin } = useAuth()
  return isAdmin ? <Outlet /> : <Navigate to="/" replace />
}

/** Sin caja abierta no se puede vender: se redirige a la apertura. */
export function RequireOpenCash() {
  const { data: cash, isPending, isError, error, refetch } = useCurrentCash()
  if (isPending) return <Spinner fullScreen />
  if (isError) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-red-700">{error.message}</p>
        <button className="btn" onClick={() => refetch()}>
          Reintentar
        </button>
      </div>
    )
  }
  if (cash === null) return <Navigate to="/caja/abrir" replace />
  return <Outlet />
}
