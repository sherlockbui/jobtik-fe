import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Province API Constants
 */
export const PROVINCE_API = {
  LIST: '/provinces',
  DETAIL: '/provinces/{id}',
  CREATE: '/provinces',
  UPDATE: '/provinces/{id}',
  DELETE: '/provinces/{id}',
  EXPORT: '/provinces/export'
}

/**
 * Province Service Layer
 * Handles all province-related API calls
 */
const provinceService = {
  getProvinces: async filter => {
    const apiKey = `${PROVINCE_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getProvinceById: async id => {
    const response = await axiosClient.get(PROVINCE_API.DETAIL.replace('{id}', id))
    return response
  },

  createProvince: async data => {
    const response = await axiosClient.post(PROVINCE_API.CREATE, data)
    return response
  },

  updateProvince: async (id, data) => {
    const response = await axiosClient.put(PROVINCE_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteProvince: async id => {
    const response = await axiosClient.delete(PROVINCE_API.DELETE.replace('{id}', id))
    return response
  },

  exportProvinces: async filter => {
    const apiUrl = `${PROVINCE_API.EXPORT}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiUrl, {
      responseType: 'blob'
    })
    return response
  }
}

export default provinceService
