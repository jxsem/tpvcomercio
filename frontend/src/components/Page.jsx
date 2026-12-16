import { Spinner } from './Spinner.jsx'

/** Contenedor estándar de las pantallas de gestión: título, acciones y contenido. */
export function Page({ title, actions, children, width = 'max-w-6xl' }) {
  return (
    <div className={`mx-auto ${width} p-4 sm:p-6`}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold">{title}</h1>
        {actions && <div className="ml-auto flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

/** Estado de una consulta: spinner, error con reintento o el contenido. */
export function QueryState({ query, children }) {
  if (query.isPending) return <Spinner fullScreen />
  if (query.isError) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow">
        <p className="mb-4 text-red-700">{query.error.message}</p>
        <button className="btn" onClick={() => query.refetch()}>
          Reintentar
        </button>
      </div>
    )
  }
  return children
}

/** Tabla con el estilo común. `empty` se muestra si no hay filas. */
export function Table({ head, children, empty = 'No hay resultados', isEmpty = false }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow">
      <table className="w-full text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>{head}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {isEmpty ? (
            <tr>
              <td colSpan={99} className="p-8 text-center text-slate-500">
                {empty}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  )
}

const BADGE = {
  green: 'bg-emerald-100 text-emerald-800',
  red: 'bg-red-100 text-red-800',
  amber: 'bg-amber-100 text-amber-800',
  sky: 'bg-sky-100 text-sky-800',
  slate: 'bg-slate-200 text-slate-700',
}

export function Badge({ tone = 'slate', children }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE[tone]}`}>{children}</span>
}
