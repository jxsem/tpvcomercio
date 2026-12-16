import { api } from './client.js'

/** params: { action, entity, entity_id, user_id, limit, offset } */
export const listAuditLogs = (params) => api('/audit-logs', { params })
