import { useCallback, useEffect, useRef, useState } from 'react'

import { getProductByEan } from '../../api/products.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { useToast } from '../../components/Toast.jsx'
import { formatCents } from '../../lib/money.js'
import { beepError } from '../../lib/sound.js'
import { CartTable } from './CartTable.jsx'
import { cartTotalCents, unitsInCart, useCart } from './cart.js'
import { PaymentDialog } from './PaymentDialog.jsx'
import { QuickProductDialog } from './QuickProductDialog.jsx'
import { ScanInput } from './ScanInput.jsx'
import { SearchDialog } from './SearchDialog.jsx'
import { TicketDialog } from './TicketDialog.jsx'
import { WeightDialog } from './WeightDialog.jsx'
import { WeightedProductsDialog } from './WeightedProductsDialog.jsx'

const INTERACTIVE = 'input, button, select, textarea, a, [role="dialog"]'

export default function PosPage() {
  const { user, isAdmin } = useAuth()
  const toast = useToast()
  const [lines, dispatch] = useCart()
  // Una sola ventana abierta a la vez: { type, ...datos } o null.
  const [dialog, setDialog] = useState(null)
  const [highlight, setHighlight] = useState(null)
  const scanRef = useRef(null)

  // Las búsquedas por EAN son asíncronas: se lee siempre el carrito actual.
  const linesRef = useRef(lines)
  linesRef.current = lines

  const totalCents = cartTotalCents(lines)
  const closeDialog = useCallback(() => setDialog(null), [])

  // El campo de escaneo recupera el foco en cuanto no hay ventana abierta,
  // para poder escanear producto tras producto sin tocar el ratón.
  useEffect(() => {
    if (!dialog) scanRef.current?.focus()
  }, [dialog])

  const fail = useCallback(
    (message, options) => {
      beepError()
      toast.show(message, { type: 'error', ...options })
    },
    [toast],
  )

  const addProduct = useCallback(
    (product, units = 1) => {
      if (!product.active) return fail(`«${product.name}» está desactivado y no se puede vender`)
      if (product.is_weighted) return setDialog({ type: 'weight', product })
      const inCart = unitsInCart(linesRef.current, product.id)
      if (product.stock !== null && inCart + units > product.stock) {
        return fail(`Stock insuficiente de «${product.name}»: quedan ${product.stock - inCart}`)
      }
      dispatch({ type: 'add', product, quantity: units })
      setHighlight(product.id)
      setDialog(null)
    },
    [dispatch, fail],
  )

  const onEan = useCallback(
    async (ean, units) => {
      try {
        addProduct(await getProductByEan(ean), units)
      } catch (error) {
        if (error.status !== 404) return fail(error.message)
        fail(`No existe ningún producto con el EAN ${ean}`, {
          action: isAdmin ? { label: 'Crear producto', onClick: () => setDialog({ type: 'newProduct', ean }) } : undefined,
        })
      }
    },
    [addProduct, fail, isAdmin],
  )

  const startPayment = useCallback(
    (method) => {
      if (linesRef.current.length === 0) return fail('El carrito está vacío')
      setDialog({ type: 'payment', method })
    },
    [fail],
  )

  const clearCart = useCallback(() => {
    if (linesRef.current.length === 0) return
    if (window.confirm('¿Vaciar el carrito?')) dispatch({ type: 'clear' })
    scanRef.current?.focus()
  }, [dispatch])

  // Atajos de teclado (solo sin ventanas abiertas: cada ventana gestiona los suyos).
  useEffect(() => {
    if (dialog) return
    const shortcuts = {
      F2: () => startPayment('CASH'),
      F3: () => startPayment('CARD'),
      F4: () => setDialog({ type: 'weighted' }),
      Escape: clearCart,
    }
    const onKeyDown = (e) => {
      const action = shortcuts[e.key]
      if (!action) return
      e.preventDefault()
      action()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dialog, startPayment, clearCart])

  function onPaid(sale) {
    const weightedIds = new Set(linesRef.current.filter((l) => l.isWeighted).map((l) => l.productId))
    dispatch({ type: 'clear' })
    setHighlight(null)
    setDialog({ type: 'ticket', sale, weightedIds })
  }

  function onWeight(grams) {
    if (dialog.line) {
      dispatch({ type: 'setQuantity', key: dialog.line.key, quantity: grams })
    } else {
      dispatch({ type: 'add', product: dialog.product, quantity: grams })
    }
    setHighlight(dialog.line?.productId ?? dialog.product.id)
    setDialog(null)
  }

  return (
    <div
      className="flex h-full gap-4 p-4"
      // Un clic en una zona vacía devuelve el foco al campo de escaneo.
      onMouseUp={(e) => {
        if (!dialog && !e.target.closest(INTERACTIVE) && !window.getSelection()?.toString()) {
          scanRef.current?.focus()
        }
      }}
    >
      <section className="flex min-w-0 flex-1 flex-col gap-3">
        <ScanInput ref={scanRef} onEan={onEan} onSearch={(q) => setDialog({ type: 'search', q })} />
        <div className="min-h-0 flex-1 overflow-auto rounded-xl bg-white shadow-sm">
          <CartTable
            lines={lines}
            highlightProductId={highlight}
            onIncrement={(line) => {
              if (line.stock !== null && unitsInCart(lines, line.productId) + 1 > line.stock) {
                return fail(`Stock insuficiente de «${line.name}»: quedan ${line.stock - line.quantity}`)
              }
              dispatch({ type: 'setQuantity', key: line.key, quantity: line.quantity + 1 })
            }}
            onDecrement={(line) => dispatch({ type: 'setQuantity', key: line.key, quantity: line.quantity - 1 })}
            onEditWeight={(line) =>
              setDialog({
                type: 'weight',
                line,
                product: { name: line.name, price: (line.priceCents / 100).toFixed(2) },
              })
            }
            onRemove={(line) => dispatch({ type: 'remove', key: line.key })}
          />
        </div>
      </section>

      <aside className="flex w-72 shrink-0 flex-col gap-3">
        <div className="rounded-xl bg-slate-900 p-5 text-white shadow-sm">
          <p className="text-sm text-slate-400">Total</p>
          <p className="text-5xl font-bold tabular-nums">{formatCents(totalCents)}</p>
          <p className="mt-1 text-sm text-slate-400">
            {lines.length} {lines.length === 1 ? 'línea' : 'líneas'}
          </p>
        </div>
        <button className="btn btn-success justify-between py-4 text-lg" disabled={!lines.length} onClick={() => startPayment('CASH')}>
          Efectivo <span className="kbd">F2</span>
        </button>
        <button className="btn btn-primary justify-between py-4 text-lg" disabled={!lines.length} onClick={() => startPayment('CARD')}>
          Tarjeta <span className="kbd">F3</span>
        </button>
        <button className="btn justify-between py-3" onClick={() => setDialog({ type: 'weighted' })}>
          Fruta y verdura <span className="kbd">F4</span>
        </button>
        <button className="btn justify-between py-3" onClick={() => setDialog({ type: 'search', q: '' })}>
          Buscar producto
        </button>
        <button className="btn mt-auto justify-between py-3 text-red-700" disabled={!lines.length} onClick={clearCart}>
          Vaciar carrito <span className="kbd">Esc</span>
        </button>
      </aside>

      {dialog?.type === 'search' && (
        <SearchDialog initialQuery={dialog.q} onSelect={(p) => addProduct(p)} onClose={closeDialog} />
      )}
      {dialog?.type === 'weighted' && (
        <WeightedProductsDialog onSelect={(p) => setDialog({ type: 'weight', product: p })} onClose={closeDialog} />
      )}
      {dialog?.type === 'weight' && (
        <WeightDialog
          product={dialog.product}
          initialGrams={dialog.line?.quantity}
          onConfirm={onWeight}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'payment' && (
        <PaymentDialog method={dialog.method} lines={lines} onPaid={onPaid} onClose={closeDialog} />
      )}
      {dialog?.type === 'ticket' && (
        <TicketDialog sale={dialog.sale} weightedIds={dialog.weightedIds} cashier={user.username} onClose={closeDialog} />
      )}
      {dialog?.type === 'newProduct' && (
        <QuickProductDialog ean={dialog.ean} onCreated={(p) => addProduct(p)} onClose={closeDialog} />
      )}
    </div>
  )
}
