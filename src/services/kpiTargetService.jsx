import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * KPI Target API Constants
 */
export const KPI_TARGET_API = {
  LIST: '/kpi-targets',
  DETAIL: '/kpi-targets/{id}',
  CREATE: '/kpi-targets',
  UPDATE: '/kpi-targets/{id}',
  DELETE: '/kpi-targets/{id}'
}

/**
 * KPI Target Service Layer
 * Handles all KPI target-related API calls
 */
const kpiTargetService = {
  getKpiTargets: async filter => {
    const apiKey = `${KPI_TARGET_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getKpiTargetById: async id => {
    const response = await axiosClient.get(KPI_TARGET_API.DETAIL.replace('{id}', id))
    return response
  },

  createKpiTarget: async data => {
    const response = await axiosClient.post(KPI_TARGET_API.CREATE, data)
    return response
  },

  updateKpiTarget: async (id, data) => {
    const response = await axiosClient.put(KPI_TARGET_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteKpiTarget: async id => {
    const response = await axiosClient.delete(KPI_TARGET_API.DELETE.replace('{id}', id))
    return response
  }
}

export default kpiTargetService
