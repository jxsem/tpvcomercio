import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

export const PAGE_SIZE = 50

/**
 * Consulta paginada por limit/offset. La API no devuelve el total: si llega
 * una página completa se asume que puede haber más.
 * `filters` forma parte de la clave; al cambiarlos se vuelve a la primera página.
 */
export function usePagedQuery(key, fetcher, filters = {}) {
  const [page, setPage] = useState({ number: 0, filters: JSON.stringify(filters) })
  const filtersKey = JSON.stringify(filters)
  const number = page.filters === filtersKey ? page.number : 0

  const query = useQuery({
    queryKey: [...key, filters, number],
    queryFn: () => fetcher({ ...filters, limit: PAGE_SIZE, offset: number * PAGE_SIZE }),
    placeholderData: keepPreviousData,
  })

  return {
    query,
    rows: query.data ?? [],
    page: number,
    hasNext: (query.data?.length ?? 0) === PAGE_SIZE,
    setPage: (n) => setPage({ number: n, filters: filtersKey }),
  }
}

export function Pager({ paged }) {
  const { page, hasNext, setPage, query } = paged
  if (page === 0 && !hasNext) return null
  return (
    <div className="mt-3 flex items-center justify-end gap-2 text-sm">
      {query.isFetching && <span className="text-slate-500">Cargando…</span>}
      <button className="btn py-1" disabled={page === 0} onClick={() => setPage(page - 1)}>
        ← Anterior
      </button>
      <span className="tabular-nums text-slate-600">Página {page + 1}</span>
      <button className="btn py-1" disabled={!hasNext} onClick={() => setPage(page + 1)}>
        Siguiente →
      </button>
    </div>
  )
}
