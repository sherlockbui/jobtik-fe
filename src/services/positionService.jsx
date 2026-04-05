import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Position API Constants
 */
export const POSITION_API = {
  LIST: '/positions',
  DETAIL: '/positions/{id}',
  CREATE: '/positions',
  UPDATE: '/positions/{id}',
  DELETE: '/positions/{id}',
  EXPORT: '/positions/export'
}

/**
 * Position Service Layer
 * Handles all position-related API calls
 */
const positionService = {
  getPositions: async filter => {
    const apiKey = `${POSITION_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getPositionById: async id => {
    const response = await axiosClient.get(POSITION_API.DETAIL.replace('{id}', id))
    return response
  },

  createPosition: async data => {
    const response = await axiosClient.post(POSITION_API.CREATE, data)
    return response
  },

  updatePosition: async (id, data) => {
    const response = await axiosClient.put(POSITION_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deletePosition: async id => {
    const response = await axiosClient.delete(POSITION_API.DELETE.replace('{id}', id))
    return response
  }
}

export default positionService
