import { useQuery } from '@tanstack/react-query'
import { useDeferredValue, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { listCategories } from '../../api/categories.js'
import { listProducts } from '../../api/products.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { Badge, Page, QueryState, Table } from '../../components/Page.jsx'
import { Pager, usePagedQuery } from '../../components/Pager.jsx'
import { formatMoney } from '../../lib/money.js'

export const CATEGORIES_KEY = ['categories', 'all']

export function useCategories() {
  return useQuery({ queryKey: CATEGORIES_KEY, queryFn: listCategories, staleTime: 60_000 })
}

export default function ProductsPage() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [active, setActive] = useState('true')
  const q = useDeferredValue(search.trim())

  const { data: categories = [] } = useCategories()
  const categoryName = new Map(categories.map((c) => [c.id, c.name]))

  const paged = usePagedQuery(['products', 'list'], listProducts, {
    q: q || undefined,
    category_id: categoryId || undefined,
    active: active || undefined,
  })

  return (
    <Page
      title="Productos"
      actions={
        isAdmin && (
          <>
            <Link to="/productos/categorias" className="btn">
              Categorías
            </Link>
            <Link to="/productos/nuevo" className="btn btn-primary">
              + Nuevo producto
            </Link>
          </>
        )
      }
    >
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px_160px]">
        <input
          type="search"
          autoFocus
          className="input"
          placeholder="Buscar por nombre o EAN"
          aria-label="Buscar por nombre o EAN"
          maxLength={50}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input" aria-label="Categoría" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {!c.active && ' (inactiva)'}
            </option>
          ))}
        </select>
        <select className="input" aria-label="Estado" value={active} onChange={(e) => setActive(e.target.value)}>
          <option value="true">Activos</option>
          <option value="false">Desactivados</option>
          <option value="">Todos</option>
        </select>
      </div>

      <QueryState query={paged.query}>
        <Table
          isEmpty={paged.rows.length === 0}
          empty="No hay productos con estos filtros"
          head={
            <>
              <th className="px-4 py-2">EAN</th>
              <th className="px-4 py-2">Nombre</th>
              <th className="px-4 py-2">Categoría</th>
              <th className="px-4 py-2 text-right">PVP</th>
              <th className="px-4 py-2 text-right">IVA</th>
              <th className="px-4 py-2 text-right">Stock</th>
              <th className="px-4 py-2">Estado</th>
            </>
          }
        >
          {paged.rows.map((p) => (
            <tr
              key={p.id}
              className="cursor-pointer hover:bg-sky-50"
              onClick={() => navigate(`/productos/${p.id}`)}
            >
              <td className="px-4 py-2 font-mono text-xs">{p.ean ?? '—'}</td>
              <td className="px-4 py-2 font-medium">
                <Link to={`/productos/${p.id}`} onClick={(e) => e.stopPropagation()}>
                  {p.name}
                </Link>
                {p.is_weighted && (
                  <span className="ml-2">
                    <Badge tone="sky">a peso</Badge>
                  </span>
                )}
              </td>
              <td className="px-4 py-2 text-slate-600">{categoryName.get(p.category_id) ?? `#${p.category_id}`}</td>
              <td className="px-4 py-2 text-right tabular-nums">
                {formatMoney(p.price)}
                {p.is_weighted && <span className="text-slate-500">/kg</span>}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">{Number(p.tax_rate)} %</td>
              <td className={`px-4 py-2 text-right tabular-nums ${p.stock !== null && p.stock <= 0 ? 'text-red-700' : ''}`}>
                {p.stock ?? '—'}
              </td>
              <td className="px-4 py-2">
                {p.active ? <Badge tone="green">Activo</Badge> : <Badge>Desactivado</Badge>}
              </td>
            </tr>
          ))}
        </Table>
        <Pager paged={paged} />
      </QueryState>
    </Page>
  )
}
