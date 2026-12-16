// Campo de importe: admite coma o punto y como mucho 2 decimales.
export function MoneyInput({ value, onChange, className = '', ...props }) {
  return (
    <div className={`relative ${className}`}>
      <input
        inputMode="decimal"
        autoComplete="off"
        className="input pr-8 text-right tabular-nums"
        value={value}
        onChange={(e) => {
          const next = e.target.value
          if (/^\d*([.,]\d{0,2})?$/.test(next)) onChange(next)
        }}
        {...props}
      />
      <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-slate-500">€</span>
    </div>
  )
}
