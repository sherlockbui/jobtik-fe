import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Commune API Constants
 */
export const COMMUNE_API = {
  LIST: '/communes',
  DETAIL: '/communes/{id}',
  CREATE: '/communes',
  UPDATE: '/communes/{id}',
  DELETE: '/communes/{id}',
  EXPORT: '/communes/export'
}

/**
 * Commune Service Layer
 * Handles all commune-related API calls
 */
const communeService = {
  getCommunes: async filter => {
    const apiKey = `${COMMUNE_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCommuneById: async id => {
    const response = await axiosClient.get(COMMUNE_API.DETAIL.replace('{id}', id))
    return response
  },

  createCommune: async data => {
    const response = await axiosClient.post(COMMUNE_API.CREATE, data)
    return response
  },

  updateCommune: async (id, data) => {
    const response = await axiosClient.put(COMMUNE_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteCommune: async id => {
    const response = await axiosClient.delete(COMMUNE_API.DELETE.replace('{id}', id))
    return response
  },

  exportCommunes: async filter => {
    const apiUrl = `${COMMUNE_API.EXPORT}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiUrl, {
      responseType: 'blob'
    })
    return response
  }
}

export default communeService
