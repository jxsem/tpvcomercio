import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { createReturn } from '../../api/returns.js'
import { getSale } from '../../api/sales.js'
import { Page, QueryState, Table } from '../../components/Page.jsx'
import { formatDateTime } from '../../lib/dates.js'
import { formatCents, formatMoney, formatQuantity, gramsToApi, parseGrams } from '../../lib/money.js'
import { useProductsById } from '../products/useProductsById.js'
import { saleQueryKey } from '../sales/SaleDetailPage.jsx'
import { PAYMENT_LABEL } from '../sales/SalesPage.jsx'
import { estimateRefundCents, parseReturnQuantity } from './returnLines.js'

function Done({ ret }) {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-xl bg-white p-6 text-center shadow">
      <p className="text-sm text-slate-600">Devolución nº {ret.id} registrada</p>
      <p className="my-3 text-sm text-slate-600">
        A devolver en {ret.method === 'CASH' ? 'efectivo' : 'tarjeta'}
      </p>
      <p className="mb-6 text-4xl font-bold tabular-nums text-emerald-700">{formatMoney(ret.total)}</p>
      <div className="grid grid-cols-2 gap-3">
        <Link to={`/ventas/${ret.original_sale_id}`} className="btn">
          Ver ticket
        </Link>
        <Link to="/devoluciones" className="btn btn-primary">
          Otra devolución
        </Link>
      </div>
    </div>
  )
}

function ReturnForm({ sale, onDone }) {
  const queryClient = useQueryClient()
  const products = useProductsById(sale.items.map((i) => i.product_id))
  const isWeighted = (item) => products.get(item.product_id)?.is_weighted ?? false
  // Por línea: texto de cantidad ('' = no se devuelve) y si vuelve al stock.
  const [lines, setLines] = useState(() =>
    Object.fromEntries(sale.items.map((i) => [i.id, { qty: '', restock: true }])),
  )
  const [method, setMethod] = useState(sale.payment.method)
  const setLine = (id, patch) => setLines((all) => ({ ...all, [id]: { ...all[id], ...patch } }))

  const parsed = sale.items.map((item) => {
    const { qty, restock } = lines[item.id]
    const sold = parseGrams(item.quantity)
    const grams = qty.trim() === '' ? 0 : parseReturnQuantity(qty, isWeighted(item))
    const error = grams === null ? 'Cantidad no válida' : grams > sold ? 'Más de lo vendido' : null
    return { item, grams: error ? 0 : grams, restock, error }
  })
  const selected = parsed.filter((p) => p.grams > 0)
  const hasErrors = parsed.some((p) => p.error)
  const estimate = selected.reduce((sum, p) => sum + estimateRefundCents(p.item, p.grams), 0)

  const mutation = useMutation({
    mutationFn: () =>
      createReturn(
        sale.id,
        method,
        selected.map((p) => ({ sale_item_id: p.item.id, quantity: gramsToApi(p.grams), restock: p.restock })),
      ),
    onSuccess: (ret) => {
      for (const key of [['returns'], ['cash'], ['stock'], ['products']]) {
        queryClient.invalidateQueries({ queryKey: key })
      }
      onDone(ret)
    },
  })

  const fillAll = () =>
    setLines((all) =>
      Object.fromEntries(
        sale.items.map((i) => {
          const sold = parseGrams(i.quantity)
          return [i.id, { ...all[i.id], qty: isWeighted(i) ? gramsToApi(sold) : String(sold / 1000) }]
        }),
      ),
    )

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (selected.length > 0 && !hasErrors) mutation.mutate()
      }}
    >
      <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-slate-600">
        <span>Venta del {formatDateTime(sale.created_at)}</span>
        <span>Pagada con {PAYMENT_LABEL[sale.payment.method].toLowerCase()}</span>
        <span>Total {formatMoney(sale.total)}</span>
        <button type="button" className="btn ml-auto py-1 text-sm" onClick={fillAll}>
          Devolver todo
        </button>
      </div>

      <Table
        head={
          <>
            <th className="px-4 py-2">Producto</th>
            <th className="px-4 py-2 text-right">Vendido</th>
            <th className="px-4 py-2 text-right">Subtotal</th>
            <th className="w-40 px-4 py-2">A devolver</th>
            <th className="px-4 py-2">Vuelve a stock</th>
            <th className="px-4 py-2 text-right">Reembolso</th>
          </>
        }
      >
        {parsed.map(({ item, grams, restock, error }) => {
          const weighted = isWeighted(item)
          return (
            <tr key={item.id} className={grams > 0 ? 'bg-sky-50' : ''}>
              <td className="px-4 py-2">{item.product_name}</td>
              <td className="px-4 py-2 text-right tabular-nums">{formatQuantity(item.quantity, weighted)}</td>
              <td className="px-4 py-2 text-right tabular-nums">{formatMoney(item.subtotal)}</td>
              <td className="px-4 py-2">
                <div className="relative">
                  <input
                    inputMode={weighted ? 'decimal' : 'numeric'}
                    aria-label={`Cantidad a devolver de ${item.product_name}`}
                    className={`input py-1 text-right tabular-nums ${weighted ? 'pr-9' : ''} ${error ? 'border-red-500' : ''}`}
                    placeholder="0"
                    value={lines[item.id].qty}
                    onChange={(e) => setLine(item.id, { qty: e.target.value })}
                  />
                  {weighted && (
                    <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-xs text-slate-500">
                      kg
                    </span>
                  )}
                </div>
                {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
              </td>
              <td className="px-4 py-2">
                {weighted ? (
                  <span className="text-xs text-slate-500">Sin stock</span>
                ) : (
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={restock}
                      onChange={(e) => setLine(item.id, { restock: e.target.checked })}
                    />
                    <span className="text-xs text-slate-600">{restock ? 'Sí' : 'No (dañado)'}</span>
                  </label>
                )}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">
                {grams > 0 ? formatCents(estimateRefundCents(item, grams)) : '—'}
              </td>
            </tr>
          )
        })}
      </Table>

      <div className="mt-4 flex flex-wrap items-end gap-4 rounded-xl bg-white p-4 shadow">
        <fieldset>
          <legend className="label">Reembolso en</legend>
          <div className="flex gap-2">
            {['CASH', 'CARD'].map((m) => (
              <label
                key={m}
                className={`btn cursor-pointer py-1.5 ${method === m ? 'border-sky-700 bg-sky-50 text-sky-800' : ''}`}
              >
                <input type="radio" className="sr-only" name="method" checked={method === m} onChange={() => setMethod(m)} />
                {PAYMENT_LABEL[m]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="ml-auto text-right">
          <p className="text-sm text-slate-600">Reembolso estimado</p>
          <p className="text-2xl font-bold tabular-nums">{formatCents(estimate)}</p>
        </div>
        <button className="btn btn-primary px-6 py-3" disabled={selected.length === 0 || hasErrors || mutation.isPending}>
          {mutation.isPending ? 'Registrando…' : 'Confirmar devolución'}
        </button>
      </div>
      {mutation.isError && <p className="mt-3 text-sm text-red-700">{mutation.error.message}</p>}
      <p className="mt-3 text-xs text-slate-500">
        El importe definitivo lo calcula el servidor y descuenta lo ya devuelto de esta venta.
      </p>
    </form>
  )
}

export default function NewReturnPage() {
  const saleId = Number(useParams().saleId)
  const query = useQuery({ queryKey: saleQueryKey(saleId), queryFn: () => getSale(saleId) })
  const [done, setDone] = useState(null)

  if (done) return <Done ret={done} />

  return (
    <Page
      title={`Devolución del ticket nº ${saleId}`}
      width="max-w-5xl"
      actions={
        <Link to="/devoluciones" className="btn">
          ← Devoluciones
        </Link>
      }
    >
      <QueryState query={query}>
        {query.data?.status === 'COMPLETED' ? (
          <ReturnForm sale={query.data} onDone={setDone} />
        ) : (
          <p className="rounded-xl bg-white p-8 text-center text-slate-600 shadow">
            Esta venta está anulada: no admite devoluciones.
          </p>
        )}
      </QueryState>
    </Page>
  )
}
