import { useEffect, useReducer } from 'react'

import { gramsToApi, lineSubtotalCents, parseCents } from '../../lib/money.js'

// Línea del carrito. `quantity` son unidades enteras, o gramos en los pesables.
// El precio es una copia para mostrar la vista previa: el total que cuenta es
// el que calcula el servidor al registrar la venta.

let seq = 0
const newKey = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`

export function lineFromProduct(product, quantity) {
  return {
    key: newKey(),
    productId: product.id,
    name: product.name,
    ean: product.ean,
    priceCents: parseCents(product.price),
    isWeighted: product.is_weighted,
    stock: product.stock,
    quantity,
  }
}

export function cartReducer(lines, action) {
  switch (action.type) {
    case 'add': {
      const { product, quantity } = action
      // Las unidades del mismo producto se acumulan en una línea; cada pesada
      // de un pesable es una línea distinta (como en una báscula).
      const existing = !product.is_weighted && lines.find((l) => l.productId === product.id)
      if (existing) {
        return lines.map((l) =>
          l === existing ? { ...l, quantity: l.quantity + quantity, stock: product.stock } : l,
        )
      }
      return [...lines, lineFromProduct(product, quantity)]
    }
    case 'setQuantity':
      if (action.quantity <= 0) return lines.filter((l) => l.key !== action.key)
      return lines.map((l) => (l.key === action.key ? { ...l, quantity: action.quantity } : l))
    case 'remove':
      return lines.filter((l) => l.key !== action.key)
    case 'clear':
      return []
    default:
      throw new Error(`Acción de carrito desconocida: ${action.type}`)
  }
}

export const lineTotalCents = (line) => lineSubtotalCents(line.priceCents, line.quantity, line.isWeighted)

export const cartTotalCents = (lines) => lines.reduce((sum, l) => sum + lineTotalCents(l), 0)

export const unitsInCart = (lines, productId) =>
  lines.filter((l) => l.productId === productId && !l.isWeighted).reduce((sum, l) => sum + l.quantity, 0)

/** Cuerpo `items` de POST /sales: solo producto y cantidad (texto decimal). */
export const toSaleItems = (lines) =>
  lines.map((l) => ({
    product_id: l.productId,
    quantity: l.isWeighted ? gramsToApi(l.quantity) : String(l.quantity),
  }))

// El carrito sobrevive a recargas y a una sesión caducada (sessionStorage:
// muere al cerrar la pestaña).
const STORAGE_KEY = 'tpv.cart'

function load() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function useCart() {
  const [lines, dispatch] = useReducer(cartReducer, undefined, load)
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      // Sin almacenamiento: el carrito vive solo en memoria.
    }
  }, [lines])
  return [lines, dispatch]
}
