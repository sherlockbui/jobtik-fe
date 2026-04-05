import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Level API Constants
 */
export const LEVEL_API = {
  LIST: '/levels',
  DETAIL: '/levels/{id}',
  CREATE: '/levels',
  UPDATE: '/levels/{id}',
  DELETE: '/levels/{id}',
  EXPORT: '/levels/export'
}

/**
 * Level Service Layer
 * Handles all level-related API calls
 */
const levelService = {
  getLevels: async filter => {
    const apiKey = `${LEVEL_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getLevelById: async id => {
    const response = await axiosClient.get(LEVEL_API.DETAIL.replace('{id}', id))
    return response
  },

  createLevel: async data => {
    const response = await axiosClient.post(LEVEL_API.CREATE, data)
    return response
  },

  updateLevel: async (id, data) => {
    const response = await axiosClient.put(LEVEL_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteLevel: async id => {
    const response = await axiosClient.delete(LEVEL_API.DELETE.replace('{id}', id))
    return response
  }
}

export default levelService
