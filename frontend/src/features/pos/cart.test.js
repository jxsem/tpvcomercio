import { describe, expect, it } from 'vitest'

import { cartReducer, cartTotalCents, toSaleItems, unitsInCart } from './cart.js'

const leche = { id: 1, name: 'Leche', ean: '8412345678901', price: '0.95', is_weighted: false, stock: 10 }
const platano = { id: 2, name: 'Plátano', ean: null, price: '1.99', is_weighted: true, stock: null }

const add = (lines, product, quantity) => cartReducer(lines, { type: 'add', product, quantity })

describe('cartReducer', () => {
  it('acumula unidades del mismo producto en una línea', () => {
    const lines = add(add([], leche, 1), leche, 2)
    expect(lines).toHaveLength(1)
    expect(lines[0].quantity).toBe(3)
  })

  it('cada pesada es una línea nueva', () => {
    const lines = add(add([], platano, 742), platano, 500)
    expect(lines).toHaveLength(2)
  })

  it('setQuantity a 0 elimina la línea', () => {
    const lines = add([], leche, 1)
    expect(cartReducer(lines, { type: 'setQuantity', key: lines[0].key, quantity: 0 })).toEqual([])
  })

  it('remove y clear', () => {
    const lines = add(add([], leche, 1), platano, 742)
    expect(cartReducer(lines, { type: 'remove', key: lines[0].key })).toHaveLength(1)
    expect(cartReducer(lines, { type: 'clear' })).toEqual([])
  })
})

describe('selectores', () => {
  const lines = add(add(add([], leche, 2), platano, 742), leche, 1)

  it('total con el redondeo del servidor', () => {
    // 3 × 0,95 = 2,85 ; 0,742 × 1,99 = 1,48 → 4,33
    expect(cartTotalCents(lines)).toBe(433)
  })

  it('unidades en carrito', () => {
    expect(unitsInCart(lines, 1)).toBe(3)
    expect(unitsInCart(lines, 2)).toBe(0)
  })

  it('cuerpo de la venta con cantidades en texto', () => {
    expect(toSaleItems(lines)).toEqual([
      { product_id: 1, quantity: '3' },
      { product_id: 2, quantity: '0.742' },
    ])
  })
})
