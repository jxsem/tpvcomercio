import { Modal } from '../../components/Modal.jsx'
import { formatDateTime } from '../../lib/dates.js'
import { formatCents, formatKg, formatMoney, parseCents, parseGrams } from '../../lib/money.js'

const STORE_NAME = import.meta.env.VITE_STORE_NAME ?? 'TPV Comercio'

// SaleRead no dice si la línea es pesable: lo aporta quien muestra el ticket.
function quantityText(item, weightedIds) {
  const grams = parseGrams(item.quantity)
  return weightedIds.has(item.product_id) ? `${formatKg(grams)} kg` : String(grams / 1000)
}

export function Ticket({ sale, cashier, weightedIds = new Set() }) {
  const { payment } = sale
  return (
    <div className="ticket font-mono text-sm">
      <p className="text-center font-bold">{STORE_NAME}</p>
      <p className="text-center text-xs">
        Ticket nº {sale.id} · {formatDateTime(sale.created_at)}
      </p>
      {cashier && <p className="text-center text-xs">Le atendió: {cashier}</p>}
      <hr className="my-2 border-dashed border-slate-400" />
      <table className="w-full">
        <tbody>
          {sale.items.map((item) => (
            <tr key={item.id} className="align-top">
              <td className="py-0.5">
                {item.product_name}
                <br />
                <span className="text-xs text-slate-600">
                  {quantityText(item, weightedIds)} × {formatMoney(item.unit_price)} · IVA {Number(item.tax_rate)}%
                </span>
              </td>
              <td className="py-0.5 text-right tabular-nums">{formatMoney(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr className="my-2 border-dashed border-slate-400" />
      <p className="flex justify-between text-base font-bold">
        <span>TOTAL</span>
        <span>{formatMoney(sale.total)}</span>
      </p>
      <p className="flex justify-between">
        <span>{payment.method === 'CASH' ? 'Efectivo' : 'Tarjeta'}</span>
        <span>{formatMoney(payment.method === 'CASH' ? payment.cash_received : payment.amount)}</span>
      </p>
      {payment.method === 'CASH' && (
        <p className="flex justify-between">
          <span>Cambio</span>
          <span>{formatMoney(payment.change_given)}</span>
        </p>
      )}
      <hr className="my-2 border-dashed border-slate-400" />
      <p className="text-center text-xs">Gracias por su compra</p>
      <p className="text-center text-[10px] text-slate-500">Documento sin validez fiscal</p>
    </div>
  )
}

export function TicketDialog({ sale, cashier, weightedIds, onClose }) {
  const change = sale.payment.method === 'CASH' ? parseCents(sale.payment.change_given) : null
  return (
    <Modal title="Venta registrada" onClose={onClose} size="sm">
      {change !== null && (
        <p className="mb-4 rounded-lg bg-emerald-50 p-4 text-center print:hidden">
          <span className="block text-sm text-emerald-800">Cambio a devolver</span>
          <span className="text-4xl font-bold tabular-nums text-emerald-700">{formatCents(change)}</span>
        </p>
      )}
      <div className="max-h-[45vh] overflow-auto rounded-lg border border-slate-200 p-3 print:max-h-none print:border-0">
        <Ticket sale={sale} cashier={cashier} weightedIds={weightedIds} />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 print:hidden">
        <button className="btn" onClick={() => window.print()}>
          Imprimir
        </button>
        <button autoFocus className="btn btn-primary" onClick={onClose}>
          Nueva venta
        </button>
      </div>
    </Modal>
  )
}
