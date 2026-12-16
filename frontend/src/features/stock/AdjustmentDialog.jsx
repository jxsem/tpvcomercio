import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { createAdjustment } from '../../api/stock.js'
import { Modal } from '../../components/Modal.jsx'
import { ADJUSTMENT_TYPES, adjustmentDelta } from './adjustment.js'

/** Ajuste manual de stock (solo admin). El motivo es obligatorio. */
export function AdjustmentDialog({ product, onClose }) {
  const queryClient = useQueryClient()
  const [type, setType] = useState('PURCHASE')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('')

  const delta = adjustmentDelta(type, quantity)
  const result = delta === null ? null : product.stock + delta
  const valid = delta !== null && reason.trim().length >= 3 && result >= 0

  const mutation = useMutation({
    mutationFn: () =>
      createAdjustment({ product_id: product.id, type, quantity: Number(quantity), reason: reason.trim() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      onClose(true)
    },
  })

  return (
    <Modal title={`Ajustar stock · ${product.name}`} onClose={() => onClose(false)}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) mutation.mutate()
        }}
      >
        <fieldset>
          <legend className="label">Tipo</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {Object.entries(ADJUSTMENT_TYPES).map(([value, { label }]) => (
              <label
                key={value}
                className={`btn cursor-pointer py-2 text-sm ${type === value ? 'border-sky-700 bg-sky-50 text-sky-800' : ''}`}
              >
                <input type="radio" name="type" className="sr-only" checked={type === value} onChange={() => setType(value)} />
                {label}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">{ADJUSTMENT_TYPES[type].hint}</p>
        </fieldset>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="adj-qty">
              Unidades
            </label>
            <input
              id="adj-qty"
              autoFocus
              inputMode={type === 'ADJUSTMENT' ? 'text' : 'numeric'}
              className="input text-right tabular-nums"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <div>
            <span className="label">Stock resultante</span>
            <p className={`py-2 text-right text-lg font-semibold tabular-nums ${result !== null && result < 0 ? 'text-red-700' : ''}`}>
              {product.stock} → {result ?? '—'}
            </p>
          </div>
        </div>
        {result !== null && result < 0 && <p className="text-sm text-red-700">El stock no puede quedar negativo.</p>}
        <div>
          <label className="label" htmlFor="adj-reason">
            Motivo
          </label>
          <input
            id="adj-reason"
            maxLength={255}
            className="input"
            placeholder="Albarán 1234, caducado, recuento…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
        {mutation.isError && <p className="text-sm text-red-700">{mutation.error.message}</p>}
        <button className="btn btn-primary w-full" disabled={!valid || mutation.isPending}>
          {mutation.isPending ? 'Guardando…' : 'Registrar ajuste'}
        </button>
      </form>
    </Modal>
  )
}
