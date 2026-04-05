import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Collaborator KPI Target API Constants
 */
export const COLLABORATOR_KPI_TARGET_API = {
  LIST: '/collaborator-kpi-targets',
  DETAIL: '/collaborator-kpi-targets/{id}',
  CREATE: '/collaborator-kpi-targets',
  UPDATE: '/collaborator-kpi-targets/{id}',
  DELETE: '/collaborator-kpi-targets/{id}'
}

/**
 * Collaborator KPI Target Service Layer
 * Handles all collaborator KPI target-related API calls
 */
const collaboratorKpiTargetService = {
  getCollaboratorKpiTargets: async filter => {
    const apiKey = `${COLLABORATOR_KPI_TARGET_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCollaboratorKpiTargetById: async id => {
    const response = await axiosClient.get(COLLABORATOR_KPI_TARGET_API.DETAIL.replace('{id}', id))
    return response
  },

  createCollaboratorKpiTarget: async data => {
    const response = await axiosClient.post(COLLABORATOR_KPI_TARGET_API.CREATE, data)
    return response
  },

  updateCollaboratorKpiTarget: async (id, data) => {
    const response = await axiosClient.put(COLLABORATOR_KPI_TARGET_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteCollaboratorKpiTarget: async id => {
    const response = await axiosClient.delete(COLLABORATOR_KPI_TARGET_API.DELETE.replace('{id}', id))
    return response
  }
}

export default collaboratorKpiTargetService
