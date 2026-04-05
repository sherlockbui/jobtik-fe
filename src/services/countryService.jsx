import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Country API Constants
 */
export const COUNTRY_API = {
  LIST: '/countries',
  DETAIL: '/countries/{id}',
  CREATE: '/countries',
  UPDATE: '/countries/{id}',
  DELETE: '/countries/{id}',
  EXPORT: '/countries/export'
}

/**
 * Country Service Layer
 * Handles all country-related API calls
 */
const countryService = {
  getCountries: async filter => {
    const apiKey = `${COUNTRY_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCountryById: async id => {
    const response = await axiosClient.get(COUNTRY_API.DETAIL.replace('{id}', id))
    return response
  },

  createCountry: async data => {
    const response = await axiosClient.post(COUNTRY_API.CREATE, data)
    return response
  },

  updateCountry: async (id, data) => {
    const response = await axiosClient.put(COUNTRY_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteCountry: async id => {
    const response = await axiosClient.delete(COUNTRY_API.DELETE.replace('{id}', id))
    return response
  },

  exportCountries: async filter => {
    const apiUrl = `${COUNTRY_API.EXPORT}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiUrl, {
      responseType: 'blob'
    })
    return response
  }
}

export default countryService
