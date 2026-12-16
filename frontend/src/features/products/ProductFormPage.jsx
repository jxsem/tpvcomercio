import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { activateProduct, createProduct, deactivateProduct, getProduct, updateProduct } from '../../api/products.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { MoneyInput } from '../../components/MoneyInput.jsx'
import { Badge, Page, QueryState } from '../../components/Page.jsx'
import { useToast } from '../../components/Toast.jsx'
import { formatDateTime } from '../../lib/dates.js'
import { centsToApi, parseCents } from '../../lib/money.js'
import { useCategories } from './ProductsPage.jsx'

const TAX_RATES = ['21.00', '10.00', '4.00', '0.00']
const EMPTY = { ean: '', name: '', categoryId: '', price: '', taxRate: '21.00', isWeighted: false, stock: '0' }

const fromProduct = (p) => ({
  ean: p.ean ?? '',
  name: p.name,
  categoryId: String(p.category_id),
  price: p.price,
  taxRate: p.tax_rate,
  isWeighted: p.is_weighted,
  stock: String(p.stock ?? 0),
})

/** Valida el formulario y devuelve { errors, values } con los valores ya en formato API. */
function validate(form, original) {
  const errors = {}
  const ean = form.ean.trim()
  if (ean && !/^[0-9]{13}$/.test(ean)) errors.ean = 'El EAN tiene 13 dígitos'
  if (!ean && original?.ean) errors.ean = 'El EAN no se puede quitar, solo cambiar'
  if (ean && form.isWeighted) errors.ean = 'Un producto a peso no lleva EAN'
  if (!form.name.trim()) errors.name = 'Obligatorio'
  if (!form.categoryId) errors.categoryId = 'Elige una categoría'
  const priceCents = parseCents(form.price)
  if (priceCents === null) errors.price = 'Importe no válido'
  const stock = /^\d+$/.test(form.stock) ? Number(form.stock) : null
  if (!original && !form.isWeighted && stock === null) errors.stock = 'Número entero ≥ 0'

  const values = {
    ean: ean || null,
    name: form.name.trim(),
    category_id: Number(form.categoryId),
    price: priceCents === null ? null : centsToApi(priceCents),
    tax_rate: form.taxRate,
  }
  return { errors, values, stock }
}

/** Solo los campos que cambian: el backend trata "omitido" como "no tocar". */
function changedFields(values, original) {
  const diff = {}
  if (values.ean !== (original.ean ?? null) && values.ean !== null) diff.ean = values.ean
  if (values.name !== original.name) diff.name = values.name
  if (values.category_id !== original.category_id) diff.category_id = values.category_id
  if (parseCents(values.price) !== parseCents(original.price)) diff.price = values.price
  if (Number(values.tax_rate) !== Number(original.tax_rate)) diff.tax_rate = values.tax_rate
  return diff
}

function Field({ label, htmlFor, error, children, className = '' }) {
  return (
    <div className={className}>
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  )
}

function ProductForm({ product }) {
  const { isAdmin } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: categories = [] } = useCategories()
  const [form, setForm] = useState(() => (product ? fromProduct(product) : EMPTY))
  const [touched, setTouched] = useState(false)
  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }))

  const isNew = !product
  const readOnly = !isAdmin
  const { errors, values, stock } = validate(form, product)
  const diff = product ? changedFields(values, product) : null
  const valid = Object.keys(errors).length === 0

  const refresh = (saved) => {
    queryClient.invalidateQueries({ queryKey: ['products'] })
    queryClient.setQueryData(['products', 'byId', saved.id], saved)
  }

  const save = useMutation({
    mutationFn: () =>
      isNew
        ? createProduct({
            ...values,
            is_weighted: form.isWeighted,
            initial_stock: form.isWeighted ? 0 : stock,
          })
        : updateProduct(product.id, diff),
    onSuccess: (saved) => {
      refresh(saved)
      toast.show(isNew ? 'Producto creado' : 'Cambios guardados', { type: 'success' })
      if (isNew) navigate(`/productos/${saved.id}`, { replace: true })
      else setForm(fromProduct(saved))
    },
  })

  const toggle = useMutation({
    mutationFn: () => (product.active ? deactivateProduct(product.id) : activateProduct(product.id)),
    onSuccess: (saved) => {
      refresh(saved)
      toast.show(saved.active ? 'Producto activado' : 'Producto desactivado', { type: 'success' })
    },
  })

  // Categorías activas, más la actual aunque esté desactivada (para no perderla).
  const selectable = categories.filter((c) => c.active || String(c.id) === form.categoryId)
  const taxRates = TAX_RATES.includes(form.taxRate) ? TAX_RATES : [form.taxRate, ...TAX_RATES]
  const show = (field) => (touched || isNew === false) && errors[field]

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <form
        className="grid grid-cols-2 gap-4 rounded-xl bg-white p-6 shadow"
        onSubmit={(e) => {
          e.preventDefault()
          setTouched(true)
          if (valid && (isNew || Object.keys(diff).length > 0)) save.mutate()
        }}
      >
        <fieldset disabled={readOnly} className="contents">
          {isNew && (
            <label className="col-span-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isWeighted}
                onChange={(e) => setForm((f) => ({ ...f, isWeighted: e.target.checked, ean: e.target.checked ? '' : f.ean }))}
              />
              Producto a peso (precio por kg, sin EAN ni control de stock)
            </label>
          )}
          {!form.isWeighted && (
            <Field label="EAN" htmlFor="p-ean" error={show('ean')} className="col-span-2 sm:col-span-1">
              <input
                id="p-ean"
                inputMode="numeric"
                maxLength={13}
                className="input font-mono"
                placeholder="Opcional"
                value={form.ean}
                onChange={(e) => set('ean')(e.target.value.replace(/\D/g, ''))}
              />
            </Field>
          )}
          <Field label="Nombre" htmlFor="p-name" error={show('name')} className="col-span-2">
            <input id="p-name" autoFocus={isNew} maxLength={50} className="input" value={form.name} onChange={(e) => set('name')(e.target.value)} />
          </Field>
          <Field label="Categoría" htmlFor="p-category" error={show('categoryId')} className="col-span-2">
            <select id="p-category" className="input" value={form.categoryId} onChange={(e) => set('categoryId')(e.target.value)}>
              <option value="">Elige una categoría</option>
              {selectable.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {!c.active && ' (inactiva)'}
                </option>
              ))}
            </select>
          </Field>
          <Field label={form.isWeighted ? 'PVP por kg' : 'PVP'} htmlFor="p-price" error={show('price')}>
            <MoneyInput id="p-price" value={form.price} onChange={set('price')} placeholder="0,00" />
          </Field>
          <Field label="IVA" htmlFor="p-tax">
            <select id="p-tax" className="input" value={form.taxRate} onChange={(e) => set('taxRate')(e.target.value)}>
              {taxRates.map((rate) => (
                <option key={rate} value={rate}>
                  {Number(rate)} %
                </option>
              ))}
            </select>
          </Field>
          {isNew && !form.isWeighted && (
            <Field label="Stock inicial" htmlFor="p-stock" error={show('stock')}>
              <input
                id="p-stock"
                inputMode="numeric"
                className="input text-right"
                value={form.stock}
                onChange={(e) => set('stock')(e.target.value)}
              />
            </Field>
          )}
        </fieldset>

        {save.isError && <p className="col-span-2 text-sm text-red-700">{save.error.message}</p>}
        {isAdmin && (
          <div className="col-span-2 flex gap-3">
            <button
              className="btn btn-primary"
              disabled={save.isPending || (!isNew && Object.keys(diff).length === 0)}
            >
              {save.isPending ? 'Guardando…' : isNew ? 'Crear producto' : 'Guardar cambios'}
            </button>
            {!isNew && Object.keys(diff).length > 0 && (
              <button type="button" className="btn" onClick={() => setForm(fromProduct(product))}>
                Descartar
              </button>
            )}
          </div>
        )}
      </form>

      {product && (
        <aside className="space-y-4">
          <div className="rounded-xl bg-white p-4 text-sm shadow">
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-slate-600">Estado</dt>
                <dd>{product.active ? <Badge tone="green">Activo</Badge> : <Badge>Desactivado</Badge>}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Stock</dt>
                <dd className="tabular-nums">{product.is_weighted ? 'No controla' : product.stock}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Alta</dt>
                <dd>{formatDateTime(product.created_at)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Modificado</dt>
                <dd>{formatDateTime(product.updated_at)}</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-col gap-2">
            {!product.is_weighted && (
              <Link to={`/stock?producto=${product.id}`} className="btn">
                Movimientos de stock
              </Link>
            )}
            {isAdmin && (
              <>
                <Link to={`/auditoria?entity=product&entity_id=${product.id}`} className="btn">
                  Historial de cambios
                </Link>
                <button
                  className={`btn ${product.active ? 'btn-danger' : 'btn-success'}`}
                  disabled={toggle.isPending}
                  onClick={() => toggle.mutate()}
                >
                  {product.active ? 'Desactivar' : 'Activar'}
                </button>
                {product.active && (
                  <p className="text-xs text-slate-500">
                    Un producto desactivado no se puede vender, pero se conserva en las ventas anteriores.
                  </p>
                )}
                {toggle.isError && <p className="text-sm text-red-700">{toggle.error.message}</p>}
              </>
            )}
          </div>
        </aside>
      )}
    </div>
  )
}

export default function ProductFormPage() {
  const { id } = useParams()
  const productId = id ? Number(id) : null
  const query = useQuery({
    queryKey: ['products', 'byId', productId],
    queryFn: () => getProduct(productId),
    enabled: productId !== null,
  })

  const back = (
    <Link to="/productos" className="btn">
      ← Productos
    </Link>
  )

  if (productId === null) {
    return (
      <Page title="Nuevo producto" actions={back} width="max-w-4xl">
        <ProductForm />
      </Page>
    )
  }

  return (
    <Page title={query.data?.name ?? 'Producto'} actions={back} width="max-w-4xl">
      <QueryState query={query}>
        {/* key: al guardar o cambiar de producto, el formulario parte de los datos nuevos. */}
        {query.data && <ProductForm key={`${query.data.id}-${query.data.updated_at}`} product={query.data} />}
      </QueryState>
    </Page>
  )
}
