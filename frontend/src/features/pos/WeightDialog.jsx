import { useState } from 'react'

import { Modal } from '../../components/Modal.jsx'
import { formatCents, formatKg, lineSubtotalCents, parseCents, parseGrams } from '../../lib/money.js'

const MAX_GRAMS = 9_999_999 // 9999,999 kg: el máximo que admite el backend

export function WeightDialog({ product, initialGrams, onConfirm, onClose }) {
  const [value, setValue] = useState(initialGrams ? formatKg(initialGrams) : '')
  const grams = parseGrams(value)
  const valid = grams !== null && grams > 0 && grams <= MAX_GRAMS
  const priceCents = parseCents(product.price)

  return (
    <Modal title={product.name} onClose={onClose} size="sm">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) onConfirm(grams)
        }}
      >
        <p className="mb-4 text-slate-600">{formatCents(priceCents)} / kg</p>
        <label className="label" htmlFor="weight">
          Peso
        </label>
        <div className="relative">
          <input
            id="weight"
            autoFocus
            inputMode="decimal"
            autoComplete="off"
            placeholder="0,000"
            className="input pr-10 text-right text-2xl tabular-nums"
            value={value}
            onChange={(e) => /^\d*([.,]\d{0,3})?$/.test(e.target.value) && setValue(e.target.value)}
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-slate-500">kg</span>
        </div>
        <p className="mt-4 flex justify-between text-lg">
          <span>Importe</span>
          <strong className="tabular-nums">
            {valid ? formatCents(lineSubtotalCents(priceCents, grams, true)) : '—'}
          </strong>
        </p>
        <button className="btn btn-primary mt-6 w-full" disabled={!valid}>
          {initialGrams ? 'Actualizar peso' : 'Añadir'}
        </button>
      </form>
    </Modal>
  )
}
