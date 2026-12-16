import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { createProduct, listActiveCategories } from '../../api/products.js'
import { MoneyInput } from '../../components/MoneyInput.jsx'
import { Modal } from '../../components/Modal.jsx'
import { centsToApi, parseCents } from '../../lib/money.js'

const TAX_RATES = ['21.00', '10.00', '4.00', '0.00']

/** Alta rápida (solo admin) de un producto escaneado que no existe. */
export function QuickProductDialog({ ean, onCreated, onClose }) {
  const queryClient = useQueryClient()
  const { data: categories = [], isPending: loadingCategories } = useQuery({
    queryKey: ['categories', 'active'],
    queryFn: listActiveCategories,
  })
  const [form, setForm] = useState({ name: '', categoryId: '', price: '', taxRate: '21.00', stock: '0' })
  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }))

  const priceCents = parseCents(form.price)
  const stock = /^\d+$/.test(form.stock) ? Number(form.stock) : null
  const valid = form.name.trim() && form.categoryId && priceCents !== null && stock !== null

  const mutation = useMutation({
    mutationFn: () =>
      createProduct({
        ean,
        name: form.name.trim(),
        category_id: Number(form.categoryId),
        price: centsToApi(priceCents),
        tax_rate: form.taxRate,
        initial_stock: stock,
      }),
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      onCreated(product)
    },
  })

  return (
    <Modal title="Nuevo producto" onClose={onClose}>
      <form
        className="grid grid-cols-2 gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) mutation.mutate()
        }}
      >
        <div className="col-span-2">
          <span className="label">EAN</span>
          <p className="font-mono">{ean}</p>
        </div>
        <div className="col-span-2">
          <label className="label" htmlFor="qp-name">
            Nombre
          </label>
          <input id="qp-name" autoFocus maxLength={50} className="input" value={form.name} onChange={(e) => set('name')(e.target.value)} />
        </div>
        <div className="col-span-2">
          <label className="label" htmlFor="qp-category">
            Categoría
          </label>
          <select id="qp-category" className="input" value={form.categoryId} onChange={(e) => set('categoryId')(e.target.value)}>
            <option value="">{loadingCategories ? 'Cargando…' : 'Elige una categoría'}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="qp-price">
            PVP
          </label>
          <MoneyInput id="qp-price" value={form.price} onChange={set('price')} placeholder="0,00" />
        </div>
        <div>
          <label className="label" htmlFor="qp-tax">
            IVA
          </label>
          <select id="qp-tax" className="input" value={form.taxRate} onChange={(e) => set('taxRate')(e.target.value)}>
            {TAX_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {Number(rate)} %
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="qp-stock">
            Stock inicial
          </label>
          <input id="qp-stock" inputMode="numeric" className="input text-right" value={form.stock} onChange={(e) => set('stock')(e.target.value)} />
        </div>
        {mutation.isError && <p className="col-span-2 text-sm text-red-700">{mutation.error.message}</p>}
        <button className="btn btn-primary col-span-2" disabled={!valid || mutation.isPending}>
          Crear y añadir al carrito
        </button>
      </form>
    </Modal>
  )
}
