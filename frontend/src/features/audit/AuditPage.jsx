import { Link, useSearchParams } from 'react-router'

import { listAuditLogs } from '../../api/audit.js'
import { Badge, Page, QueryState, Table } from '../../components/Page.jsx'
import { Pager, usePagedQuery } from '../../components/Pager.jsx'
import { formatDateTime } from '../../lib/dates.js'
import { useUserNames } from '../sales/SalesPage.jsx'

const ACTIONS = {
  PRODUCT_CREATED: { label: 'Producto creado', tone: 'green' },
  PRODUCT_UPDATED: { label: 'Producto modificado', tone: 'sky' },
  PRODUCT_DEACTIVATED: { label: 'Producto desactivado', tone: 'red' },
  PRODUCT_ACTIVATED: { label: 'Producto activado', tone: 'green' },
  SALE_CREATED: { label: 'Venta', tone: 'slate' },
  RETURN_CREATED: { label: 'Devolución', tone: 'amber' },
  STOCK_ADJUSTED: { label: 'Ajuste de stock', tone: 'amber' },
  USER_CREATED: { label: 'Usuario creado', tone: 'green' },
  USER_UPDATED: { label: 'Usuario modificado', tone: 'sky' },
}

const ENTITIES = { product: 'Producto', sale: 'Venta', return: 'Devolución', user: 'Usuario' }

function entityLink(entity, id) {
  if (id == null) return null
  if (entity === 'product') return `/productos/${id}`
  if (entity === 'sale') return `/ventas/${id}`
  return null
}

function Metadata({ data }) {
  if (!data || Object.keys(data).length === 0) return <span className="text-slate-400">—</span>
  return (
    <dl className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
      {Object.entries(data).map(([key, value]) => (
        <div key={key}>
          <dt className="inline text-slate-500">{key}: </dt>
          <dd className="inline font-mono">{typeof value === 'object' ? JSON.stringify(value) : String(value)}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function AuditPage() {
  const [params, setParams] = useSearchParams()
  const filters = {
    action: params.get('action') || undefined,
    entity: params.get('entity') || undefined,
    entity_id: params.get('entity_id') || undefined,
    user_id: params.get('user_id') || undefined,
  }
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    // El id solo tiene sentido junto a su entidad.
    if (key === 'entity') next.delete('entity_id')
    setParams(next)
  }

  const users = useUserNames()
  const paged = usePagedQuery(['audit', 'list'], listAuditLogs, filters)

  return (
    <Page title="Auditoría">
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        <select className="input" aria-label="Acción" value={filters.action ?? ''} onChange={(e) => setFilter('action', e.target.value)}>
          <option value="">Todas las acciones</option>
          {Object.entries(ACTIONS).map(([v, { label }]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
        <select className="input" aria-label="Entidad" value={filters.entity ?? ''} onChange={(e) => setFilter('entity', e.target.value)}>
          <option value="">Todas las entidades</option>
          {Object.entries(ENTITIES).map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
        <input
          inputMode="numeric"
          className="input"
          placeholder="Id de la entidad"
          aria-label="Id de la entidad"
          disabled={!filters.entity}
          value={filters.entity_id ?? ''}
          onChange={(e) => setFilter('entity_id', e.target.value.replace(/\D/g, ''))}
        />
        <select className="input" aria-label="Usuario" value={filters.user_id ?? ''} onChange={(e) => setFilter('user_id', e.target.value)}>
          <option value="">Todos los usuarios</option>
          {[...users].map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <QueryState query={paged.query}>
        <Table
          isEmpty={paged.rows.length === 0}
          empty="No hay registros con estos filtros"
          head={
            <>
              <th className="px-4 py-2">Fecha</th>
              <th className="px-4 py-2">Usuario</th>
              <th className="px-4 py-2">Acción</th>
              <th className="px-4 py-2">Entidad</th>
              <th className="px-4 py-2">Detalles</th>
            </>
          }
        >
          {paged.rows.map((log) => {
            const action = ACTIONS[log.action] ?? { label: log.action, tone: 'slate' }
            const href = entityLink(log.entity, log.entity_id)
            const entityText = `${ENTITIES[log.entity] ?? log.entity}${log.entity_id != null ? ` #${log.entity_id}` : ''}`
            return (
              <tr key={log.id} className="align-top">
                <td className="whitespace-nowrap px-4 py-2">{formatDateTime(log.created_at)}</td>
                <td className="px-4 py-2 text-slate-600">
                  {log.user_id == null ? 'Sistema' : (users.get(log.user_id) ?? `#${log.user_id}`)}
                </td>
                <td className="px-4 py-2">
                  <Badge tone={action.tone}>{action.label}</Badge>
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {href ? (
                    <Link to={href} className="text-sky-700 hover:underline">
                      {entityText}
                    </Link>
                  ) : (
                    entityText
                  )}
                </td>
                <td className="px-4 py-2">
                  <Metadata data={log.metadata} />
                </td>
              </tr>
            )
          })}
        </Table>
        <Pager paged={paged} />
      </QueryState>
    </Page>
  )
}
