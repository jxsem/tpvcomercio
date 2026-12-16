import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { getDailySummary } from '../../api/cash.js'
import { Page, QueryState } from '../../components/Page.jsx'
import { formatLongDate, todayIso } from '../../lib/dates.js'
import { formatMoney } from '../../lib/money.js'

function Stat({ label, value, tone = '' }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow">
      <p className="text-sm text-slate-600">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tabular-nums ${tone}`}>{value}</p>
    </div>
  )
}

function Row({ label, children, strong }) {
  return (
    <div className={`flex justify-between py-2 ${strong ? 'font-semibold' : ''}`}>
      <dt className="text-slate-600">{label}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  )
}

export default function DailySummaryPage() {
  const today = todayIso()
  const [day, setDay] = useState(today)
  const query = useQuery({
    queryKey: ['cash', 'daily-summary', day],
    queryFn: () => getDailySummary(day),
    placeholderData: keepPreviousData,
  })
  const s = query.data

  return (
    <Page
      title="Resumen del día"
      width="max-w-4xl"
      actions={
        <input
          type="date"
          className="input w-44"
          aria-label="Día"
          max={today}
          value={day}
          onChange={(e) => e.target.value && setDay(e.target.value)}
        />
      }
    >
      <p className="-mt-2 mb-4 text-sm capitalize text-slate-500">{formatLongDate(day)}</p>
      <QueryState query={query}>
        {s && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Ventas" value={s.sales_count} />
              <Stat label="Total neto" value={formatMoney(s.net_total)} tone="text-emerald-700" />
              <Stat label="Productos vendidos" value={s.items_sold} />
              <Stat label="Devoluciones" value={formatMoney(s.refunds_total)} tone={Number(s.refunds_total) > 0 ? 'text-red-700' : ''} />
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <section className="rounded-xl bg-white p-5 shadow">
                <h2 className="mb-2 font-semibold">Cobros</h2>
                <dl className="divide-y divide-slate-200">
                  <Row label="Efectivo">{formatMoney(s.cash_sales)}</Row>
                  <Row label="Tarjeta">{formatMoney(s.card_sales)}</Row>
                  <Row label="Total vendido" strong>
                    {formatMoney(s.sales_total)}
                  </Row>
                </dl>
              </section>
              <section className="rounded-xl bg-white p-5 shadow">
                <h2 className="mb-2 font-semibold">Devoluciones</h2>
                <dl className="divide-y divide-slate-200">
                  <Row label="En efectivo">{formatMoney(s.cash_refunds)}</Row>
                  <Row label="A tarjeta">{formatMoney(s.card_refunds)}</Row>
                  <Row label="Total devuelto" strong>
                    {formatMoney(s.refunds_total)}
                  </Row>
                </dl>
              </section>
              <section className="rounded-xl bg-white p-5 shadow">
                <h2 className="mb-2 font-semibold">Caja</h2>
                <dl className="divide-y divide-slate-200">
                  <Row label="Movimiento de efectivo esperado" strong>
                    {formatMoney(s.expected_cash_movement)}
                  </Row>
                </dl>
                <p className="mt-2 text-xs text-slate-500">Efectivo cobrado menos efectivo devuelto, sin contar el fondo de caja.</p>
              </section>
              <section className="rounded-xl bg-white p-5 shadow">
                <h2 className="mb-2 font-semibold">Producto más vendido</h2>
                {s.top_product ? (
                  <p>
                    <span className="text-lg font-medium">{s.top_product.name}</span>
                    <span className="ml-2 text-slate-600">{s.top_product.units} uds</span>
                  </p>
                ) : (
                  <p className="text-slate-500">Sin ventas este día</p>
                )}
              </section>
            </div>
          </>
        )}
      </QueryState>
    </Page>
  )
}
