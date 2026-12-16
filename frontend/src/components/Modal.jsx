// Ventana modal simple. Escape cierra y no se propaga, para que los atajos de
// la pantalla de venta (Esc = vaciar carrito) no se disparen a la vez.
export function Modal({ title, onClose, children, size = 'md' }) {
  const width = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-3xl' }[size]
  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4 print:static print:bg-transparent print:p-0"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${width} rounded-xl bg-white shadow-xl print:shadow-none`}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            onClose?.()
          }
        }}
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-3 print:hidden">
          <h2 className="text-lg font-semibold">{title}</h2>
          {onClose && (
            <button aria-label="Cerrar" className="text-slate-500 hover:text-slate-900" onClick={onClose}>
              ✕
            </button>
          )}
        </header>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
