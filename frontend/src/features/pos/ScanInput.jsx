import { forwardRef } from 'react'

// "3*8412345678901" añade 3 unidades de golpe.
const SCAN = /^(?:(\d{1,4})\s*[*xX]\s*)?(\d{13})$/

/**
 * Campo del lector de códigos. El lector teclea el EAN y pulsa Enter, así que
 * no hace falta integración con el dispositivo. Un texto que no es EAN abre
 * la búsqueda por nombre.
 */
export const ScanInput = forwardRef(function ScanInput({ onEan, onSearch, disabled }, ref) {
  function onKeyDown(e) {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const text = e.currentTarget.value.trim()
    e.currentTarget.value = ''
    if (!text) return
    const match = SCAN.exec(text)
    if (match) onEan(match[2], match[1] ? Number(match[1]) : 1)
    else onSearch(text)
  }

  return (
    <input
      ref={ref}
      aria-label="Escanear producto"
      placeholder="Escanear producto o escribir nombre…  (3*EAN para varias unidades)"
      autoComplete="off"
      spellCheck={false}
      disabled={disabled}
      className="input py-3 font-mono text-lg"
      onKeyDown={onKeyDown}
    />
  )
})
