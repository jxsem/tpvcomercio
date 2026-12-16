import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { createSale } from '../../api/sales.js'
import { MoneyInput } from '../../components/MoneyInput.jsx'
import { Modal } from '../../components/Modal.jsx'
import { centsToApi, formatCents, parseCents } from '../../lib/money.js'
import { CURRENT_CASH_KEY } from '../cash/useCurrentCash.js'
import { cartTotalCents, toSaleItems } from './cart.js'

/** Importes rápidos: el exacto y los siguientes billetes redondos por encima. */
export function quickAmounts(totalCents) {
  const amounts = new Set([totalCents])
  for (const note of [500, 1000, 2000, 5000, 10000]) {
    const rounded = Math.ceil(totalCents / note) * note
    if (rounded > totalCents) amounts.add(rounded)
  }
  return [...amounts].slice(0, 5)
}

// Los errores del backend citan el id ("Stock insuficiente para el producto 7"):
// se cambia por el nombre, que es lo que entiende el cajero.
function describeError(error, lines) {
  return error.message.replace(/producto (\d+)/, (match, id) => {
    const line = lines.find((l) => l.productId === Number(id))
    return line ? `«${line.name}»` : match
  })
}

export function PaymentDialog({ method, lines, onPaid, onClose }) {
  const queryClient = useQueryClient()
  const totalCents = cartTotalCents(lines)
  const [received, setReceived] = useState('')
  const receivedCents = parseCents(received)
  const isCash = method === 'CASH'
  const enough = !isCash || (receivedCents !== null && receivedCents >= totalCents)

  const mutation = useMutation({
    mutationFn: () =>
      createSale(toSaleItems(lines), {
        method,
        ...(isCash && { cash_received: centsToApi(receivedCents) }),
      }),
    onSuccess: onPaid,
    // Tanto si fue bien como si falló por la caja (409), el efectivo esperado
    // o el estado de la caja pueden haber cambiado.
    onSettled: () => queryClient.invalidateQueries({ queryKey: CURRENT_CASH_KEY }),
  })

  const submit = () => enough && !mutation.isPending && mutation.mutate()

  return (
    <Modal title={isCash ? 'Cobro en efectivo' : 'Cobro con tarjeta'} onClose={mutation.isPending ? undefined : onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <p className="mb-5 flex items-baseline justify-between">
          <span className="text-slate-600">Total</span>
          <span className="text-4xl font-bold tabular-nums">{formatCents(totalCents)}</span>
        </p>

        {isCash ? (
          <>
            <label className="label" htmlFor="received">
              Entregado
            </label>
            <MoneyInput
              id="received"
              autoFocus
              className="text-2xl"
              value={received}
              onChange={setReceived}
              placeholder={centsToApi(totalCents).replace('.', ',')}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {quickAmounts(totalCents).map((amount) => (
                <button
                  key={amount}
                  type="button"
                  className="btn px-3 py-1.5 tabular-nums"
                  onClick={() => setReceived(centsToApi(amount).replace('.', ','))}
                >
                  {amount === totalCents ? 'Exacto' : formatCents(amount)}
                </button>
              ))}
            </div>
            <p className="mt-5 flex items-baseline justify-between rounded-lg bg-slate-100 px-4 py-3">
              <span className="text-slate-600">Cambio</span>
              <span className="text-3xl font-bold tabular-nums text-emerald-700">
                {receivedCents !== null && receivedCents >= totalCents
                  ? formatCents(receivedCents - totalCents)
                  : '—'}
              </span>
            </p>
          </>
        ) : (
          <p className="rounded-lg bg-slate-100 p-4 text-slate-700">
            Cobra {formatCents(totalCents)} en el datáfono y confirma cuando el pago esté aprobado.
          </p>
        )}

        {mutation.isError && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {describeError(mutation.error, lines)}
          </p>
        )}

        <button
          autoFocus={!isCash}
          className="btn btn-success mt-6 w-full py-3 text-lg"
          disabled={!enough || mutation.isPending}
        >
          {mutation.isPending ? 'Registrando…' : 'Confirmar cobro (Enter)'}
        </button>
      </form>
    </Modal>
  )
}
