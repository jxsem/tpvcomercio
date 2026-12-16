import { NavLink, Outlet } from 'react-router'

import { useAuth } from '../auth/AuthProvider.jsx'
import { useCurrentCash } from '../features/cash/useCurrentCash.js'

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-white/15 text-white' : 'text-slate-300 hover:text-white'}`

export function Layout() {
  const { user, isAdmin, logout } = useAuth()
  const { data: cash } = useCurrentCash()

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-2 bg-slate-900 px-4 py-2 print:hidden">
        <span className="mr-4 font-semibold text-white">TPV Comercio</span>
        <nav className="flex gap-1">
          <NavLink to="/" end className={linkClass}>
            Venta
          </NavLink>
          <NavLink to="/caja" className={linkClass}>
            Caja
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <NavLink
            to="/caja"
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              cash ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
            }`}
          >
            {cash ? 'Caja abierta' : 'Caja cerrada'}
          </NavLink>
          <NavLink to="/perfil" className="text-slate-300 hover:text-white">
            {user.username}
            {isAdmin && <span className="ml-1 text-xs text-sky-300">(admin)</span>}
          </NavLink>
          <button className="text-slate-300 hover:text-white" onClick={logout}>
            Salir
          </button>
        </div>
      </header>
      <main className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
