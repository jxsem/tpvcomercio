import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'

import { createCategory, updateCategory } from '../../api/categories.js'
import { Badge, Page, QueryState, Table } from '../../components/Page.jsx'
import { useToast } from '../../components/Toast.jsx'
import { CATEGORIES_KEY, useCategories } from './ProductsPage.jsx'

function CategoryRow({ category }) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [name, setName] = useState(category.name)
  const [editing, setEditing] = useState(false)

  const mutation = useMutation({
    mutationFn: (data) => updateCategory(category.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      setEditing(false)
    },
    onError: (error) => toast.show(error.message, { type: 'error' }),
  })

  return (
    <tr>
      <td className="px-4 py-2">
        {editing ? (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (name.trim() && name.trim() !== category.name) mutation.mutate({ name: name.trim() })
              else setEditing(false)
            }}
          >
            <input
              autoFocus
              aria-label="Nombre de la categoría"
              maxLength={50}
              className="input py-1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setName(category.name)
                  setEditing(false)
                }
              }}
            />
            <button className="btn btn-primary py-1" disabled={mutation.isPending}>
              Guardar
            </button>
          </form>
        ) : (
          <span className="font-medium">{category.name}</span>
        )}
      </td>
      <td className="px-4 py-2">
        {category.active ? <Badge tone="green">Activa</Badge> : <Badge>Inactiva</Badge>}
      </td>
      <td className="px-4 py-2 text-right whitespace-nowrap">
        {!editing && (
          <button className="btn mr-2 py-1 text-sm" onClick={() => setEditing(true)}>
            Renombrar
          </button>
        )}
        <button
          className="btn py-1 text-sm"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ active: !category.active })}
        >
          {category.active ? 'Desactivar' : 'Activar'}
        </button>
      </td>
    </tr>
  )
}

export default function CategoriesPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const query = useCategories()
  const [name, setName] = useState('')

  const create = useMutation({
    mutationFn: () => createCategory(name.trim()),
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.setQueryData(CATEGORIES_KEY, (list = []) => [...list, category])
      toast.show(`Categoría «${category.name}» creada`, { type: 'success' })
      setName('')
    },
  })

  return (
    <Page
      title="Categorías"
      width="max-w-3xl"
      actions={
        <Link to="/productos" className="btn">
          ← Productos
        </Link>
      }
    >
      <form
        className="mb-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim()) create.mutate()
        }}
      >
        <input
          className="input"
          placeholder="Nueva categoría"
          aria-label="Nueva categoría"
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="btn btn-primary whitespace-nowrap" disabled={!name.trim() || create.isPending}>
          + Añadir
        </button>
      </form>
      {create.isError && <p className="mb-4 text-sm text-red-700">{create.error.message}</p>}
      <p className="mb-3 text-sm text-slate-500">
        Una categoría inactiva no se ofrece al dar de alta productos; los que ya la tienen la conservan.
      </p>

      <QueryState query={query}>
        <Table
          isEmpty={(query.data ?? []).length === 0}
          empty="Aún no hay categorías"
          head={
            <>
              <th className="px-4 py-2">Nombre</th>
              <th className="px-4 py-2">Estado</th>
              <th className="px-4 py-2" />
            </>
          }
        >
          {(query.data ?? []).map((c) => (
            <CategoryRow key={`${c.id}-${c.name}-${c.active}`} category={c} />
          ))}
        </Table>
      </QueryState>
    </Page>
  )
}
