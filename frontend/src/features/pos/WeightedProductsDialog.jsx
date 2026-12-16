import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { listWeightedProducts } from '../../api/products.js'
import { Modal } from '../../components/Modal.jsx'
import { ProductPicker } from './ProductPicker.jsx'

const normalize = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function WeightedProductsDialog({ onSelect, onClose }) {
  const [filter, setFilter] = useState('')
  const { data = [], isPending, isError, error } = useQuery({
    queryKey: ['products', 'weighted'],
    queryFn: listWeightedProducts,
    staleTime: 5 * 60_000,
  })
  const visible = data.filter((p) => normalize(p.name).includes(normalize(filter)))

  return (
    <Modal title="Fruta y verdura" onClose={onClose} size="lg">
      <ProductPicker
        products={visible}
        filter={filter}
        onFilterChange={setFilter}
        onSelect={onSelect}
        placeholder="Filtrar…"
        emptyText={isPending ? 'Cargando…' : isError ? error.message : 'No hay productos pesables'}
      />
    </Modal>
  )
}
