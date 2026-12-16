import { Navigate, Route, Routes } from 'react-router'

import { RequireAdmin, RequireAuth, RequireOpenCash } from './auth/guards.jsx'
import { Layout } from './components/Layout.jsx'
import AuditPage from './features/audit/AuditPage.jsx'
import LoginPage from './features/auth/LoginPage.jsx'
import ProfilePage from './features/auth/ProfilePage.jsx'
import CashPage from './features/cash/CashPage.jsx'
import DailySummaryPage from './features/cash/DailySummaryPage.jsx'
import OpenCashPage from './features/cash/OpenCashPage.jsx'
import PosPage from './features/pos/PosPage.jsx'
import CategoriesPage from './features/products/CategoriesPage.jsx'
import ProductFormPage from './features/products/ProductFormPage.jsx'
import ProductsPage from './features/products/ProductsPage.jsx'
import NewReturnPage from './features/returns/NewReturnPage.jsx'
import ReturnsPage from './features/returns/ReturnsPage.jsx'
import SaleDetailPage from './features/sales/SaleDetailPage.jsx'
import SalesPage from './features/sales/SalesPage.jsx'
import StockPage from './features/stock/StockPage.jsx'
import UsersPage from './features/users/UsersPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          {/* Vender y devolver mueven dinero: necesitan una caja abierta. */}
          <Route element={<RequireOpenCash />}>
            <Route index element={<PosPage />} />
            <Route path="devoluciones/venta/:saleId" element={<NewReturnPage />} />
          </Route>
          <Route path="caja" element={<CashPage />} />
          <Route path="caja/abrir" element={<OpenCashPage />} />
          <Route path="perfil" element={<ProfilePage />} />
          <Route path="devoluciones" element={<ReturnsPage />} />
          <Route path="ventas/:id" element={<SaleDetailPage />} />
          <Route path="productos" element={<ProductsPage />} />
          <Route path="productos/:id" element={<ProductFormPage />} />
          <Route path="stock" element={<StockPage />} />

          <Route element={<RequireAdmin />}>
            <Route path="productos/nuevo" element={<ProductFormPage />} />
            <Route path="productos/categorias" element={<CategoriesPage />} />
            <Route path="ventas" element={<SalesPage />} />
            <Route path="resumen" element={<DailySummaryPage />} />
            <Route path="usuarios" element={<UsersPage />} />
            <Route path="auditoria" element={<AuditPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
