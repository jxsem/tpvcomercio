export function Spinner({ fullScreen = false }) {
  const spinner = (
    <div
      role="status"
      aria-label="Cargando"
      className="size-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-700"
    />
  )
  if (!fullScreen) return spinner
  return <div className="grid min-h-[50vh] place-items-center">{spinner}</div>
}
