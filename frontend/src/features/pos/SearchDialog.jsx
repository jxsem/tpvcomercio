import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { searchProducts } from '../../api/products.js'
import { Modal } from '../../components/Modal.jsx'
import { ProductPicker } from './ProductPicker.jsx'

function useDebounced(value, ms) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return debounced
}

export function SearchDialog({ initialQuery = '', onSelect, onClose }) {
  const [query, setQuery] = useState(initialQuery)
  const q = useDebounced(query.trim(), 250).slice(0, 50)

  const { data = [], isFetching, isError, error } = useQuery({
    queryKey: ['products', 'search', q],
    queryFn: () => searchProducts(q),
    enabled: q.length > 0,
    placeholderData: keepPreviousData,
  })

  return (
    <Modal title="Buscar producto" onClose={onClose} size="lg">
      <ProductPicker
        products={q ? data : []}
        filter={query}
        onFilterChange={setQuery}
        onSelect={onSelect}
        placeholder="Nombre o EAN…"
        emptyText={
          isError ? error.message : !q ? 'Escribe para buscar' : isFetching ? 'Buscando…' : 'Sin resultados'
        }
      />
    </Modal>
  )
}
