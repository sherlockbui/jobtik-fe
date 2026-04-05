import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Collaborator KPI History API Constants (read-only)
 */
export const COLLABORATOR_KPI_HISTORY_API = {
  LIST: '/collaborator-kpi-histories',
  DETAIL: '/collaborator-kpi-histories/{id}'
}

/**
 * Collaborator KPI History Service Layer
 * Handles all collaborator KPI history-related API calls (read-only)
 */
const collaboratorKpiHistoryService = {
  getCollaboratorKpiHistories: async filter => {
    const apiKey = `${COLLABORATOR_KPI_HISTORY_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCollaboratorKpiHistoryById: async id => {
    const response = await axiosClient.get(COLLABORATOR_KPI_HISTORY_API.DETAIL.replace('{id}', id))
    return response
  }
}

export default collaboratorKpiHistoryService
