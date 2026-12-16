import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { createUser, listUsers, updateUser } from '../../api/users.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { Modal } from '../../components/Modal.jsx'
import { Badge, Page, QueryState, Table } from '../../components/Page.jsx'
import { useToast } from '../../components/Toast.jsx'
import { formatDateTime } from '../../lib/dates.js'

const ROLE_LABEL = { ADMIN: 'Administrador', EMPLOYEE: 'Empleado' }
const USERNAME_RE = /^[A-Za-z0-9_.-]{3,50}$/
const MIN_PASSWORD = 10

function RoleSelect({ id, value, onChange, disabled }) {
  return (
    <select id={id} className="input" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
      {Object.entries(ROLE_LABEL).map(([v, label]) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </select>
  )
}

function UserDialog({ user, isSelf, onClose }) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const isNew = !user
  const [username, setUsername] = useState('')
  const [role, setRole] = useState(user?.role ?? 'EMPLOYEE')
  const [active, setActive] = useState(user?.active ?? true)
  const [password, setPassword] = useState('')

  const passwordOk = isNew ? password.length >= MIN_PASSWORD : password === '' || password.length >= MIN_PASSWORD
  const changes = isNew
    ? null
    : {
        ...(role !== user.role && { role }),
        ...(active !== user.active && { active }),
        ...(password && { password }),
      }
  const valid = passwordOk && (isNew ? USERNAME_RE.test(username) : Object.keys(changes).length > 0)

  const mutation = useMutation({
    mutationFn: () => (isNew ? createUser({ username, password, role }) : updateUser(user.id, changes)),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.show(isNew ? `Usuario «${saved.username}» creado` : 'Usuario actualizado', { type: 'success' })
      onClose()
    },
  })

  return (
    <Modal title={isNew ? 'Nuevo usuario' : `Editar · ${user.username}`} onClose={onClose} size="sm">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) mutation.mutate()
        }}
      >
        {isNew && (
          <div>
            <label className="label" htmlFor="u-name">
              Usuario
            </label>
            <input
              id="u-name"
              autoFocus
              autoComplete="off"
              maxLength={50}
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <p className="mt-1 text-xs text-slate-500">3–50 caracteres: letras, números, punto, guion o guion bajo.</p>
          </div>
        )}
        <div>
          <label className="label" htmlFor="u-role">
            Rol
          </label>
          <RoleSelect id="u-role" value={role} onChange={setRole} disabled={isSelf} />
        </div>
        {!isNew && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={active} disabled={isSelf} onChange={(e) => setActive(e.target.checked)} />
            Activo (puede iniciar sesión)
          </label>
        )}
        {isSelf && <p className="text-xs text-slate-500">No puedes cambiar tu propio rol ni desactivarte.</p>}
        <div>
          <label className="label" htmlFor="u-pass">
            {isNew ? 'Contraseña' : 'Nueva contraseña (opcional)'}
          </label>
          <input
            id="u-pass"
            type="password"
            autoComplete="new-password"
            maxLength={128}
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {password && password.length < MIN_PASSWORD && (
            <p className="mt-1 text-xs text-red-700">Mínimo {MIN_PASSWORD} caracteres.</p>
          )}
        </div>
        {mutation.isError && <p className="text-sm text-red-700">{mutation.error.message}</p>}
        <button className="btn btn-primary w-full" disabled={!valid || mutation.isPending}>
          {mutation.isPending ? 'Guardando…' : isNew ? 'Crear usuario' : 'Guardar cambios'}
        </button>
      </form>
    </Modal>
  )
}

export default function UsersPage() {
  const { user: me } = useAuth()
  const query = useQuery({ queryKey: ['users'], queryFn: listUsers })
  // null: cerrado · 'new': alta · objeto: edición
  const [editing, setEditing] = useState(null)

  return (
    <Page
      title="Usuarios"
      width="max-w-4xl"
      actions={
        <button className="btn btn-primary" onClick={() => setEditing('new')}>
          + Nuevo usuario
        </button>
      }
    >
      <QueryState query={query}>
        <Table
          isEmpty={(query.data ?? []).length === 0}
          head={
            <>
              <th className="px-4 py-2">Usuario</th>
              <th className="px-4 py-2">Rol</th>
              <th className="px-4 py-2">Estado</th>
              <th className="px-4 py-2">Alta</th>
              <th className="px-4 py-2" />
            </>
          }
        >
          {(query.data ?? []).map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-2 font-medium">
                {u.username}
                {u.id === me.id && <span className="ml-2 text-xs text-slate-500">(tú)</span>}
              </td>
              <td className="px-4 py-2">
                <Badge tone={u.role === 'ADMIN' ? 'sky' : 'slate'}>{ROLE_LABEL[u.role] ?? u.role}</Badge>
              </td>
              <td className="px-4 py-2">{u.active ? <Badge tone="green">Activo</Badge> : <Badge tone="red">Desactivado</Badge>}</td>
              <td className="px-4 py-2 text-slate-600">{formatDateTime(u.created_at)}</td>
              <td className="px-4 py-2 text-right">
                <button className="btn py-1 text-sm" onClick={() => setEditing(u)}>
                  Editar
                </button>
              </td>
            </tr>
          ))}
        </Table>
      </QueryState>
      {editing && (
        <UserDialog
          user={editing === 'new' ? null : editing}
          isSelf={editing !== 'new' && editing.id === me.id}
          onClose={() => setEditing(null)}
        />
      )}
    </Page>
  )
}
