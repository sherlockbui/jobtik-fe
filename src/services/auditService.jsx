import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Audit API Constants
 */
export const AUDIT_API = {
  LIST: '/audit-logs',
  DETAIL: '/audit-logs/{id}'
}

/**
 * Audit Service Layer
 */
const auditService = {
  getAudits: async filter => {
    const apiKey = `${AUDIT_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getAuditById: async id => {
    const response = await axiosClient.get(AUDIT_API.DETAIL.replace('{id}', id))
    return response
  }
}

export default auditService
