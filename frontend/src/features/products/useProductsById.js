import { useQueries } from '@tanstack/react-query'

import { getProduct } from '../../api/products.js'

/**
 * Productos por id (nombre, si es pesable…) para pantallas cuya respuesta
 * solo trae product_id. Cada producto se cachea por separado, así que
 * repetir ids entre pantallas no repite peticiones.
 * Devuelve un Map id → producto con los que ya han llegado.
 */
export function useProductsById(ids) {
  const unique = [...new Set(ids)].filter((id) => id != null)
  return useQueries({
    queries: unique.map((id) => ({
      queryKey: ['products', 'byId', id],
      queryFn: () => getProduct(id),
      staleTime: 5 * 60_000,
    })),
    combine: (results) => {
      const map = new Map()
      for (const r of results) if (r.data) map.set(r.data.id, r.data)
      return map
    },
  })
}
