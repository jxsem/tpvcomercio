import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'

import { getSale } from '../../api/sales.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { Badge, Page, QueryState, Table } from '../../components/Page.jsx'
import { formatDateTime } from '../../lib/dates.js'
import { formatMoney, formatQuantity } from '../../lib/money.js'
import { Ticket } from '../pos/TicketDialog.jsx'
import { useProductsById } from '../products/useProductsById.js'
import { PAYMENT_LABEL, useUserNames } from './SalesPage.jsx'

export const saleQueryKey = (id) => ['sales', 'byId', id]

export default function SaleDetailPage() {
  const saleId = Number(useParams().id)
  const { isAdmin, user } = useAuth()
  const query = useQuery({ queryKey: saleQueryKey(saleId), queryFn: () => getSale(saleId) })
  const sale = query.data
  const products = useProductsById(sale?.items.map((i) => i.product_id) ?? [])
  const users = useUserNames(isAdmin)
  const weightedIds = new Set([...products.values()].filter((p) => p.is_weighted).map((p) => p.id))
  const cashier = sale && (users.get(sale.user_id) ?? (sale.user_id === user.id ? user.username : null))

  return (
    <Page
      title={`Ticket nº ${saleId}`}
      width="max-w-5xl"
      actions={
        <>
          {isAdmin && (
            <Link to="/ventas" className="btn">
              ← Ventas
            </Link>
          )}
          {sale?.status === 'COMPLETED' && (
            <Link to={`/devoluciones/venta/${saleId}`} className="btn btn-primary">
              Devolver productos
            </Link>
          )}
        </>
      }
    >
      <QueryState query={query}>
        {sale && (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-x-6 gap-y-1 rounded-xl bg-white p-4 text-sm shadow">
                <span>
                  <span className="text-slate-500">Fecha:</span> {formatDateTime(sale.created_at)}
                </span>
                <span>
                  <span className="text-slate-500">Cajero:</span> {cashier ?? (sale.user_id ? `#${sale.user_id}` : '—')}
                </span>
                <span>
                  <span className="text-slate-500">Pago:</span> {PAYMENT_LABEL[sale.payment.method]}
                </span>
                <span>
                  {sale.status === 'COMPLETED' ? <Badge tone="green">Completada</Badge> : <Badge tone="red">Anulada</Badge>}
                </span>
              </div>
              <Table
                head={
                  <>
                    <th className="px-4 py-2">Producto</th>
                    <th className="px-4 py-2 text-right">Cantidad</th>
                    <th className="px-4 py-2 text-right">Precio</th>
                    <th className="px-4 py-2 text-right">IVA</th>
                    <th className="px-4 py-2 text-right">Subtotal</th>
                  </>
                }
              >
                {sale.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-2">
                      <Link to={`/productos/${item.product_id}`} className="hover:underline">
                        {item.product_name}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums">
                      {formatQuantity(item.quantity, weightedIds.has(item.product_id))}
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatMoney(item.unit_price)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{Number(item.tax_rate)} %</td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatMoney(item.subtotal)}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td className="px-4 py-2" colSpan={4}>
                    Total
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatMoney(sale.total)}</td>
                </tr>
              </Table>
            </div>
            <aside className="rounded-xl bg-white p-4 shadow">
              <Ticket sale={sale} cashier={cashier} weightedIds={weightedIds} />
              <button className="btn mt-4 w-full print:hidden" onClick={() => window.print()}>
                Reimprimir ticket
              </button>
            </aside>
          </div>
        )}
      </QueryState>
    </Page>
  )
}
