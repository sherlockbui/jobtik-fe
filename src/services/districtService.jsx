import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * District API Constants
 */
export const DISTRICT_API = {
  LIST: '/districts',
  DETAIL: '/districts/{id}',
  CREATE: '/districts',
  UPDATE: '/districts/{id}',
  DELETE: '/districts/{id}',
  EXPORT: '/districts/export'
}

/**
 * District Service Layer
 * Handles all district-related API calls
 */
const districtService = {
  getDistricts: async filter => {
    const apiKey = `${DISTRICT_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getDistrictById: async id => {
    const response = await axiosClient.get(DISTRICT_API.DETAIL.replace('{id}', id))
    return response
  },

  createDistrict: async data => {
    const response = await axiosClient.post(DISTRICT_API.CREATE, data)
    return response
  },

  updateDistrict: async (id, data) => {
    const response = await axiosClient.put(DISTRICT_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteDistrict: async id => {
    const response = await axiosClient.delete(DISTRICT_API.DELETE.replace('{id}', id))
    return response
  },

  exportDistricts: async filter => {
    const apiUrl = `${DISTRICT_API.EXPORT}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiUrl, {
      responseType: 'blob'
    })
    return response
  }
}

export default districtService
