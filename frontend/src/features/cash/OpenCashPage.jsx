import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'

import { openCash } from '../../api/cash.js'
import { MoneyInput } from '../../components/MoneyInput.jsx'
import { Spinner } from '../../components/Spinner.jsx'
import { centsToApi, parseCents } from '../../lib/money.js'
import { CURRENT_CASH_KEY, useCurrentCash } from './useCurrentCash.js'

export default function OpenCashPage() {
  const { data: cash, isPending } = useCurrentCash()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [amount, setAmount] = useState('')

  const mutation = useMutation({
    mutationFn: (cents) => openCash(centsToApi(cents)),
    onSuccess: (session) => {
      queryClient.setQueryData(CURRENT_CASH_KEY, session)
      navigate('/', { replace: true })
    },
    // 409: alguien la abrió mientras tanto. Se recarga y se va a vender.
    onError: () => queryClient.invalidateQueries({ queryKey: CURRENT_CASH_KEY }),
  })

  if (isPending) return <Spinner fullScreen />
  if (cash) return <Navigate to="/" replace />

  const cents = parseCents(amount)

  return (
    <div className="mx-auto mt-16 max-w-sm rounded-xl bg-white p-6 shadow">
      <h1 className="mb-1 text-xl font-semibold">Abrir caja</h1>
      <p className="mb-6 text-sm text-slate-600">Cuenta el efectivo del cajón antes de empezar a vender.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (cents !== null) mutation.mutate(cents)
        }}
      >
        <label className="label" htmlFor="opening">
          Fondo de caja
        </label>
        <MoneyInput id="opening" autoFocus value={amount} onChange={setAmount} placeholder="0,00" />
        {mutation.isError && <p className="mt-3 text-sm text-red-700">{mutation.error.message}</p>}
        <button className="btn btn-primary mt-6 w-full" disabled={cents === null || mutation.isPending}>
          {mutation.isPending ? 'Abriendo…' : 'Abrir caja'}
        </button>
      </form>
    </div>
  )
}
