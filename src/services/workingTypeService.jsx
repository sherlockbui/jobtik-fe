import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Working Type API Constants
 */
export const WORKING_TYPE_API = {
  LIST: '/working-types',
  DETAIL: '/working-types/{id}',
  CREATE: '/working-types',
  UPDATE: '/working-types/{id}',
  DELETE: '/working-types/{id}',
  EXPORT: '/working-types/export'
}

/**
 * Working Type Service Layer
 * Handles all working-type-related API calls
 */
const workingTypeService = {
  getWorkingTypes: async filter => {
    const apiKey = `${WORKING_TYPE_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getWorkingTypeById: async id => {
    const response = await axiosClient.get(WORKING_TYPE_API.DETAIL.replace('{id}', id))
    return response
  },

  createWorkingType: async data => {
    const response = await axiosClient.post(WORKING_TYPE_API.CREATE, data)
    return response
  },

  updateWorkingType: async (id, data) => {
    const response = await axiosClient.put(WORKING_TYPE_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteWorkingType: async id => {
    const response = await axiosClient.delete(WORKING_TYPE_API.DELETE.replace('{id}', id))
    return response
  }
}

export default workingTypeService
