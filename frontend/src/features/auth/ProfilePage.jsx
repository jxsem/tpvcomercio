import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'

import { changePassword } from '../../api/auth.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { useToast } from '../../components/Toast.jsx'

const MIN_LENGTH = 10

export default function ProfilePage() {
  const { user } = useAuth()
  const toast = useToast()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [repeat, setRepeat] = useState('')

  const mutation = useMutation({
    mutationFn: () => changePassword(current, next),
    onSuccess: () => {
      toast.show('Contraseña cambiada', { type: 'success' })
      setCurrent('')
      setNext('')
      setRepeat('')
    },
  })

  const problem =
    next && next.length < MIN_LENGTH
      ? `La nueva contraseña necesita al menos ${MIN_LENGTH} caracteres`
      : repeat && next !== repeat
        ? 'Las contraseñas no coinciden'
        : null

  return (
    <div className="mx-auto mt-10 max-w-sm rounded-xl bg-white p-6 shadow">
      <h1 className="text-xl font-semibold">{user.username}</h1>
      <p className="mb-6 text-sm text-slate-600">{user.role === 'ADMIN' ? 'Administrador' : 'Empleado'}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!problem) mutation.mutate()
        }}
      >
        <h2 className="mb-3 font-medium">Cambiar contraseña</h2>
        <label className="label" htmlFor="current">
          Contraseña actual
        </label>
        <input id="current" type="password" className="input mb-3" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        <label className="label" htmlFor="new">
          Nueva contraseña
        </label>
        <input id="new" type="password" className="input mb-3" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        <label className="label" htmlFor="repeat">
          Repite la nueva contraseña
        </label>
        <input id="repeat" type="password" className="input" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
        {(problem || mutation.isError) && (
          <p className="mt-3 text-sm text-red-700">{problem ?? mutation.error.message}</p>
        )}
        <button
          className="btn btn-primary mt-6 w-full"
          disabled={!current || !next || next !== repeat || !!problem || mutation.isPending}
        >
          Guardar
        </button>
      </form>
    </div>
  )
}
