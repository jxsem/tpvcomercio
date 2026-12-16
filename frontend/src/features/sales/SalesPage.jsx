import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { listSales } from '../../api/sales.js'
import { listUsers } from '../../api/users.js'
import { Badge, Page, QueryState, Table } from '../../components/Page.jsx'
import { Pager, usePagedQuery } from '../../components/Pager.jsx'
import { formatDateTime } from '../../lib/dates.js'
import { formatMoney } from '../../lib/money.js'

export const PAYMENT_LABEL = { CASH: 'Efectivo', CARD: 'Tarjeta' }

/** Map id → username. Solo admin (GET /users); a un empleado le devuelve un Map vacío. */
export function useUserNames(enabled = true) {
  const { data = [] } = useQuery({ queryKey: ['users'], queryFn: listUsers, enabled, staleTime: 60_000 })
  return new Map(data.map((u) => [u.id, u.username]))
}

/** Ir a un ticket por número: lo usan el historial y las devoluciones. */
export function TicketLookup({ to = (id) => `/ventas/${id}`, label = 'Ir al ticket' }) {
  const navigate = useNavigate()
  const [ticket, setTicket] = useState('')
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (/^\d+$/.test(ticket)) navigate(to(Number(ticket)))
      }}
    >
      <input
        inputMode="numeric"
        className="input w-40"
        placeholder="Nº de ticket"
        aria-label="Número de ticket"
        value={ticket}
        onChange={(e) => setTicket(e.target.value.replace(/\D/g, ''))}
      />
      <button className="btn whitespace-nowrap" disabled={!ticket}>
        {label}
      </button>
    </form>
  )
}

export default function SalesPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('')
  const users = useUserNames()
  const paged = usePagedQuery(['sales', 'list'], listSales, { status: status || undefined })

  return (
    <Page title="Ventas" actions={<TicketLookup />}>
      <div className="mb-4 flex gap-3">
        <select className="input w-48" aria-label="Estado" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todas</option>
          <option value="COMPLETED">Completadas</option>
          <option value="CANCELLED">Anuladas</option>
        </select>
      </div>
      <QueryState query={paged.query}>
        <Table
          isEmpty={paged.rows.length === 0}
          empty="No hay ventas"
          head={
            <>
              <th className="px-4 py-2">Ticket</th>
              <th className="px-4 py-2">Fecha</th>
              <th className="px-4 py-2">Cajero</th>
              <th className="px-4 py-2 text-right">Líneas</th>
              <th className="px-4 py-2">Pago</th>
              <th className="px-4 py-2 text-right">Total</th>
              <th className="px-4 py-2">Estado</th>
            </>
          }
        >
          {paged.rows.map((s) => (
            <tr key={s.id} className="cursor-pointer hover:bg-sky-50" onClick={() => navigate(`/ventas/${s.id}`)}>
              <td className="px-4 py-2 font-mono">
                <Link to={`/ventas/${s.id}`} onClick={(e) => e.stopPropagation()}>
                  #{s.id}
                </Link>
              </td>
              <td className="px-4 py-2">{formatDateTime(s.created_at)}</td>
              <td className="px-4 py-2 text-slate-600">{users.get(s.user_id) ?? (s.user_id ? `#${s.user_id}` : '—')}</td>
              <td className="px-4 py-2 text-right tabular-nums">{s.items.length}</td>
              <td className="px-4 py-2">{PAYMENT_LABEL[s.payment.method] ?? s.payment.method}</td>
              <td className="px-4 py-2 text-right font-medium tabular-nums">{formatMoney(s.total)}</td>
              <td className="px-4 py-2">
                {s.status === 'COMPLETED' ? <Badge tone="green">Completada</Badge> : <Badge tone="red">Anulada</Badge>}
              </td>
            </tr>
          ))}
        </Table>
        <Pager paged={paged} />
      </QueryState>
    </Page>
  )
}
