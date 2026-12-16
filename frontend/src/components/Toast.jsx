import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const ToastContext = createContext(null)

const STYLES = {
  info: 'bg-slate-800 text-white',
  success: 'bg-emerald-700 text-white',
  error: 'bg-red-700 text-white',
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  // action: { label, onClick } opcional (p. ej. "Crear producto").
  const show = useCallback(
    (message, { type = 'info', action, duration = action ? 8000 : 4000 } = {}) => {
      const id = nextId.current++
      setToasts((list) => [...list.slice(-3), { id, message, type, action }])
      setTimeout(() => dismiss(id), duration)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 print:hidden"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex max-w-lg items-center gap-4 rounded-lg px-4 py-3 shadow-lg ${STYLES[t.type]}`}
          >
            <span>{t.message}</span>
            {t.action && (
              <button
                className="rounded bg-white/20 px-3 py-1 font-semibold hover:bg-white/30"
                onClick={() => {
                  dismiss(t.id)
                  t.action.onClick()
                }}
              >
                {t.action.label}
              </button>
            )}
            <button aria-label="Cerrar aviso" className="opacity-70 hover:opacity-100" onClick={() => dismiss(t.id)}>
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>')
  return ctx
}
