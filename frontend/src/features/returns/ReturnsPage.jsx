import { Link } from 'react-router'

import { listReturns } from '../../api/returns.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { Badge, Page, QueryState, Table } from '../../components/Page.jsx'
import { Pager, usePagedQuery } from '../../components/Pager.jsx'
import { formatDateTime } from '../../lib/dates.js'
import { formatMoney } from '../../lib/money.js'
import { PAYMENT_LABEL, TicketLookup, useUserNames } from '../sales/SalesPage.jsx'

function ReturnsList() {
  const paged = usePagedQuery(['returns', 'list'], listReturns)
  const users = useUserNames()
  return (
    <>
      <h2 className="mb-3 mt-8 text-lg font-semibold">Últimas devoluciones</h2>
      <QueryState query={paged.query}>
        <Table
          isEmpty={paged.rows.length === 0}
          empty="No hay devoluciones"
          head={
            <>
              <th className="px-4 py-2">Nº</th>
              <th className="px-4 py-2">Fecha</th>
              <th className="px-4 py-2">Ticket original</th>
              <th className="px-4 py-2">Empleado</th>
              <th className="px-4 py-2 text-right">Líneas</th>
              <th className="px-4 py-2">Reembolso</th>
              <th className="px-4 py-2 text-right">Importe</th>
            </>
          }
        >
          {paged.rows.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-2 font-mono">#{r.id}</td>
              <td className="px-4 py-2">{formatDateTime(r.created_at)}</td>
              <td className="px-4 py-2">
                <Link to={`/ventas/${r.original_sale_id}`} className="font-mono text-sky-700 hover:underline">
                  #{r.original_sale_id}
                </Link>
              </td>
              <td className="px-4 py-2 text-slate-600">{users.get(r.user_id) ?? `#${r.user_id}`}</td>
              <td className="px-4 py-2 text-right tabular-nums">
                {r.items.length}
                {r.items.some((i) => !i.restocked) && (
                  <span className="ml-2" title="Alguna línea no volvió al stock">
                    <Badge tone="amber">sin reponer</Badge>
                  </span>
                )}
              </td>
              <td className="px-4 py-2">{PAYMENT_LABEL[r.method] ?? r.method}</td>
              <td className="px-4 py-2 text-right font-medium tabular-nums">{formatMoney(r.total)}</td>
            </tr>
          ))}
        </Table>
        <Pager paged={paged} />
      </QueryState>
    </>
  )
}

export default function ReturnsPage() {
  const { isAdmin } = useAuth()
  return (
    <Page title="Devoluciones">
      <div className="rounded-xl bg-white p-6 shadow">
        <p className="mb-3 text-slate-700">Introduce el número del ticket de compra para iniciar la devolución.</p>
        <TicketLookup to={(id) => `/devoluciones/venta/${id}`} label="Buscar venta" />
      </div>
      {isAdmin && <ReturnsList />}
    </Page>
  )
}
