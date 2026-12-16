import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { listMovements, listStock } from '../../api/stock.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { Badge, Page, QueryState, Table } from '../../components/Page.jsx'
import { Pager, usePagedQuery } from '../../components/Pager.jsx'
import { useToast } from '../../components/Toast.jsx'
import { formatDateTime } from '../../lib/dates.js'
import { useProductsById } from '../products/useProductsById.js'
import { AdjustmentDialog } from './AdjustmentDialog.jsx'

const MOVEMENT_TYPES = {
  INITIAL: { label: 'Stock inicial', tone: 'slate' },
  PURCHASE: { label: 'Entrada', tone: 'green' },
  SALE: { label: 'Venta', tone: 'sky' },
  RETURN: { label: 'Devolución', tone: 'amber' },
  LOSS: { label: 'Pérdida', tone: 'red' },
  ADJUSTMENT: { label: 'Corrección', tone: 'slate' },
}

const LOW_STOCK = 5

function Inventory() {
  const { isAdmin } = useAuth()
  const toast = useToast()
  const [lowOnly, setLowOnly] = useState(false)
  const [adjusting, setAdjusting] = useState(null)
  const paged = usePagedQuery(['stock', 'list'], listStock, { max_stock: lowOnly ? LOW_STOCK : undefined })

  return (
    <>
      <label className="mb-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
        Solo stock bajo (≤ {LOW_STOCK} uds)
      </label>
      <QueryState query={paged.query}>
        <Table
          isEmpty={paged.rows.length === 0}
          empty={lowOnly ? 'Ningún producto con stock bajo' : 'No hay productos con control de stock'}
          head={
            <>
              <th className="px-4 py-2">Producto</th>
              <th className="px-4 py-2 text-right">Stock</th>
              <th className="px-4 py-2" />
            </>
          }
        >
          {paged.rows.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-2">
                <Link to={`/productos/${p.id}`} className="font-medium hover:underline">
                  {p.name}
                </Link>
              </td>
              <td className="px-4 py-2 text-right tabular-nums">
                <span className={p.stock <= 0 ? 'font-semibold text-red-700' : p.stock <= LOW_STOCK ? 'text-amber-700' : ''}>
                  {p.stock}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-2 text-right">
                <Link to={`/stock?producto=${p.id}`} className="btn mr-2 py-1 text-sm">
                  Movimientos
                </Link>
                {isAdmin && (
                  <button className="btn py-1 text-sm" onClick={() => setAdjusting(p)}>
                    Ajustar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </Table>
        <Pager paged={paged} />
      </QueryState>
      {adjusting && (
        <AdjustmentDialog
          product={adjusting}
          onClose={(saved) => {
            if (saved) toast.show(`Stock de «${adjusting.name}» actualizado`, { type: 'success' })
            setAdjusting(null)
          }}
        />
      )}
    </>
  )
}

function Movements({ productId }) {
  const [type, setType] = useState('')
  const paged = usePagedQuery(['stock', 'movements'], listMovements, {
    product_id: productId ?? undefined,
    type: type || undefined,
  })
  const products = useProductsById(paged.rows.map((m) => m.product_id))

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <select className="input w-56" aria-label="Tipo de movimiento" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Todos los tipos</option>
          {Object.entries(MOVEMENT_TYPES).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {productId && (
          <span className="flex items-center gap-2 text-sm">
            Producto: <strong>{products.get(productId)?.name ?? `#${productId}`}</strong>
            <Link to="/stock?vista=movimientos" className="text-sky-700 hover:underline">
              quitar filtro
            </Link>
          </span>
        )}
      </div>
      <QueryState query={paged.query}>
        <Table
          isEmpty={paged.rows.length === 0}
          empty="No hay movimientos"
          head={
            <>
              <th className="px-4 py-2">Fecha</th>
              <th className="px-4 py-2">Producto</th>
              <th className="px-4 py-2">Tipo</th>
              <th className="px-4 py-2 text-right">Cantidad</th>
              <th className="px-4 py-2">Motivo / referencia</th>
            </>
          }
        >
          {paged.rows.map((m) => {
            const t = MOVEMENT_TYPES[m.type] ?? { label: m.type, tone: 'slate' }
            return (
              <tr key={m.id}>
                <td className="whitespace-nowrap px-4 py-2">{formatDateTime(m.created_at)}</td>
                <td className="px-4 py-2">
                  <Link to={`/productos/${m.product_id}`} className="hover:underline">
                    {products.get(m.product_id)?.name ?? `#${m.product_id}`}
                  </Link>
                </td>
                <td className="px-4 py-2">
                  <Badge tone={t.tone}>{t.label}</Badge>
                </td>
                <td className={`px-4 py-2 text-right font-medium tabular-nums ${m.quantity < 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                  {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                </td>
                <td className="px-4 py-2 text-slate-600">
                  {m.reason}
                  {m.type === 'SALE' && m.reference_id && (
                    <Link to={`/ventas/${m.reference_id}`} className="font-mono text-sky-700 hover:underline">
                      Ticket #{m.reference_id}
                    </Link>
                  )}
                  {m.type === 'RETURN' && m.reference_id && <span className="font-mono">Devolución #{m.reference_id}</span>}
                </td>
              </tr>
            )
          })}
        </Table>
        <Pager paged={paged} />
      </QueryState>
    </>
  )
}

export default function StockPage() {
  const [params, setParams] = useSearchParams()
  const productId = params.get('producto') ? Number(params.get('producto')) : null
  const view = productId || params.get('vista') === 'movimientos' ? 'movements' : 'inventory'

  const tab = (value, label) => (
    <button
      role="tab"
      aria-selected={view === value}
      className={`border-b-2 px-4 py-2 text-sm font-medium ${view === value ? 'border-sky-700 text-sky-800' : 'border-transparent text-slate-600 hover:text-slate-900'}`}
      onClick={() => setParams(value === 'movements' ? { vista: 'movimientos' } : {})}
    >
      {label}
    </button>
  )

  return (
    <Page title="Stock">
      <div role="tablist" className="mb-4 flex border-b border-slate-200">
        {tab('inventory', 'Inventario')}
        {tab('movements', 'Movimientos')}
      </div>
      {view === 'inventory' ? <Inventory /> : <Movements key={productId} productId={productId} />}
    </Page>
  )
}
