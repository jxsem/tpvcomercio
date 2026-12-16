import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'

import { closeCash } from '../../api/cash.js'
import { MoneyInput } from '../../components/MoneyInput.jsx'
import { Spinner } from '../../components/Spinner.jsx'
import { formatDateTime } from '../../lib/dates.js'
import { centsToApi, formatCents, formatMoney, parseCents, parseSignedCents } from '../../lib/money.js'
import { CURRENT_CASH_KEY, useCurrentCash } from './useCurrentCash.js'

function Row({ label, children, strong = false }) {
  return (
    <div className={`flex justify-between py-2 ${strong ? 'text-lg font-semibold' : ''}`}>
      <dt className="text-slate-600">{label}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  )
}

function ClosedSummary({ session }) {
  const diff = parseSignedCents(session.difference)
  const tone = diff === 0 ? 'text-emerald-700' : diff < 0 ? 'text-red-700' : 'text-amber-700'
  const label = diff === 0 ? 'Cuadra' : diff < 0 ? 'Falta dinero' : 'Sobra dinero'
  return (
    <div className="mx-auto mt-10 max-w-md rounded-xl bg-white p-6 shadow">
      <h1 className="mb-4 text-xl font-semibold">Caja cerrada</h1>
      <dl className="divide-y divide-slate-200">
        <Row label="Apertura">{formatDateTime(session.opened_at)}</Row>
        <Row label="Cierre">{formatDateTime(session.closed_at)}</Row>
        <Row label="Fondo inicial">{formatMoney(session.opening_amount)}</Row>
        <Row label="Efectivo esperado">{formatMoney(session.expected_amount)}</Row>
        <Row label="Efectivo contado">{formatMoney(session.closing_amount)}</Row>
        <Row label={label} strong>
          <span className={tone}>{formatCents(diff)}</span>
        </Row>
      </dl>
      <Link to="/caja/abrir" className="btn btn-primary mt-6 w-full">
        Abrir nueva caja
      </Link>
    </div>
  )
}

export default function CashPage() {
  const { data: cash, isPending, isError, error } = useCurrentCash()
  const queryClient = useQueryClient()
  const [counted, setCounted] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [closed, setClosed] = useState(null)

  const mutation = useMutation({
    mutationFn: (cents) => closeCash(centsToApi(cents)),
    onSuccess: (session) => {
      setClosed(session)
      queryClient.setQueryData(CURRENT_CASH_KEY, null)
    },
    onError: () => queryClient.invalidateQueries({ queryKey: CURRENT_CASH_KEY }),
  })

  if (closed) return <ClosedSummary session={closed} />
  if (isPending) return <Spinner fullScreen />
  if (isError) return <p className="p-8 text-center text-red-700">{error.message}</p>
  if (!cash) {
    return (
      <div className="mx-auto mt-16 max-w-sm rounded-xl bg-white p-6 text-center shadow">
        <p className="mb-4 text-slate-700">No hay ninguna caja abierta.</p>
        <Link to="/caja/abrir" className="btn btn-primary">
          Abrir caja
        </Link>
      </div>
    )
  }

  const cents = parseCents(counted)

  return (
    <div className="mx-auto mt-10 max-w-md rounded-xl bg-white p-6 shadow">
      <h1 className="mb-4 text-xl font-semibold">Caja abierta</h1>
      <dl className="mb-6 divide-y divide-slate-200">
        <Row label="Abierta desde">{formatDateTime(cash.opened_at)}</Row>
        <Row label="Fondo inicial">{formatMoney(cash.opening_amount)}</Row>
        <Row label="Efectivo esperado ahora" strong>
          {formatMoney(cash.current_expected)}
        </Row>
      </dl>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (cents === null) return
          if (!confirming) setConfirming(true)
          else mutation.mutate(cents)
        }}
      >
        <label className="label" htmlFor="closing">
          Efectivo contado en el cajón
        </label>
        <MoneyInput
          id="closing"
          value={counted}
          onChange={(v) => {
            setCounted(v)
            setConfirming(false)
          }}
          placeholder="0,00"
        />
        {mutation.isError && <p className="mt-3 text-sm text-red-700">{mutation.error.message}</p>}
        {confirming && (
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            Tras cerrar no se podrá vender hasta abrir una caja nueva. Pulsa otra vez para confirmar.
          </p>
        )}
        <button
          className={`btn mt-4 w-full ${confirming ? 'btn-danger' : 'btn-primary'}`}
          disabled={cents === null || mutation.isPending}
        >
          {mutation.isPending ? 'Cerrando…' : confirming ? 'Confirmar cierre' : 'Cerrar caja'}
        </button>
      </form>
    </div>
  )
}
