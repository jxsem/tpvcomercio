import { useState } from 'react'

import { formatMoney } from '../../lib/money.js'

/** Lista navegable con flechas; Enter elige el producto resaltado. */
export function ProductPicker({ products, onSelect, filter, onFilterChange, placeholder, emptyText }) {
  const [index, setIndex] = useState(0)
  const current = Math.min(index, Math.max(products.length - 1, 0))

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIndex(Math.min(current + 1, products.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndex(Math.max(current - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (products[current]) onSelect(products[current])
    }
  }

  return (
    <div>
      <input
        autoFocus
        className="input mb-3"
        placeholder={placeholder}
        value={filter}
        onChange={(e) => {
          setIndex(0)
          onFilterChange(e.target.value)
        }}
        onKeyDown={onKeyDown}
      />
      <ul className="max-h-[55vh] overflow-auto rounded-lg border border-slate-200" role="listbox">
        {products.length === 0 && <li className="p-4 text-center text-slate-500">{emptyText}</li>}
        {products.map((p, i) => (
          <li key={p.id} role="option" aria-selected={i === current}>
            <button
              type="button"
              className={`flex w-full items-center justify-between gap-4 px-4 py-2 text-left ${
                i === current ? 'bg-sky-50' : 'hover:bg-slate-50'
              }`}
              onMouseEnter={() => setIndex(i)}
              onClick={() => onSelect(p)}
            >
              <span>
                <span className="font-medium">{p.name}</span>
                <span className="block text-xs text-slate-500">
                  {p.is_weighted ? 'Pesable' : `EAN ${p.ean ?? '—'} · Stock ${p.stock}`}
                </span>
              </span>
              <span className="tabular-nums">
                {formatMoney(p.price)}
                {p.is_weighted && <span className="text-xs text-slate-500"> /kg</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
