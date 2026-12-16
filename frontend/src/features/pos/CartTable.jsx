import { formatCents, formatKg } from '../../lib/money.js'
import { lineTotalCents } from './cart.js'

export function CartTable({ lines, highlightProductId, onIncrement, onDecrement, onEditWeight, onRemove }) {
  if (lines.length === 0) {
    return (
      <div className="grid h-full place-items-center text-slate-400">
        <p>Escanea un producto para empezar</p>
      </div>
    )
  }

  return (
    <table className="w-full">
      <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
        <tr>
          <th className="px-4 py-2 font-medium">Producto</th>
          <th className="px-4 py-2 text-center font-medium">Cantidad</th>
          <th className="px-4 py-2 text-right font-medium">Precio</th>
          <th className="px-4 py-2 text-right font-medium">Importe</th>
          <th className="w-10" />
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {lines.map((line) => (
          <tr key={line.key} className={line.productId === highlightProductId ? 'bg-sky-50' : ''}>
            <td className="px-4 py-2">
              <span className="font-medium">{line.name}</span>
              {line.ean && <span className="block font-mono text-xs text-slate-500">{line.ean}</span>}
            </td>
            <td className="px-4 py-2 text-center">
              {line.isWeighted ? (
                <button
                  className="rounded px-2 py-1 tabular-nums underline decoration-dotted hover:bg-slate-100"
                  title="Cambiar peso"
                  onClick={() => onEditWeight(line)}
                >
                  {formatKg(line.quantity)} kg
                </button>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <button className="btn size-8 p-0" aria-label={`Quitar una unidad de ${line.name}`} onClick={() => onDecrement(line)}>
                    −
                  </button>
                  <span className="w-10 tabular-nums">{line.quantity}</span>
                  <button className="btn size-8 p-0" aria-label={`Añadir una unidad de ${line.name}`} onClick={() => onIncrement(line)}>
                    +
                  </button>
                </span>
              )}
            </td>
            <td className="px-4 py-2 text-right tabular-nums text-slate-600">
              {formatCents(line.priceCents)}
              {line.isWeighted && '/kg'}
            </td>
            <td className="px-4 py-2 text-right font-semibold tabular-nums">{formatCents(lineTotalCents(line))}</td>
            <td className="pr-3">
              <button
                className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-700"
                aria-label={`Eliminar ${line.name}`}
                onClick={() => onRemove(line)}
              >
                ✕
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
