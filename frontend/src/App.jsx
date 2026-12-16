import { Navigate, Route, Routes } from 'react-router'

import { RequireAuth, RequireOpenCash } from './auth/guards.jsx'
import { Layout } from './components/Layout.jsx'
import LoginPage from './features/auth/LoginPage.jsx'
import ProfilePage from './features/auth/ProfilePage.jsx'
import CashPage from './features/cash/CashPage.jsx'
import OpenCashPage from './features/cash/OpenCashPage.jsx'
import PosPage from './features/pos/PosPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route element={<RequireOpenCash />}>
            <Route index element={<PosPage />} />
          </Route>
          <Route path="caja" element={<CashPage />} />
          <Route path="caja/abrir" element={<OpenCashPage />} />
          <Route path="perfil" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
