import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * KPI Target API Constants
 */
export const VIOLATION_TYPE_API = {
  LIST: '/violation-types',
  DETAIL: '/violation-types/{id}',
  CREATE: '/violation-types',
  UPDATE: '/violation-types/{id}',
  DELETE: '/violation-types/{id}'
}

/**
 * Violation Type Service Layer
 * Handles all KPI target-related API calls
 */
const violationTypeService = {
  getViolationTypes: async filter => {
    const apiKey = `${VIOLATION_TYPE_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getViolationTypeById: async id => {
    const response = await axiosClient.get(VIOLATION_TYPE_API.DETAIL.replace('{id}', id))
    return response
  },

  createViolationType: async data => {
    const response = await axiosClient.post(VIOLATION_TYPE_API.CREATE, data)
    return response
  },

  updateViolationType: async (id, data) => {
    const response = await axiosClient.put(VIOLATION_TYPE_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteViolationType: async id => {
    const response = await axiosClient.delete(VIOLATION_TYPE_API.DELETE.replace('{id}', id))
    return response
  }
}

export default violationTypeService
