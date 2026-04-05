import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * App Version API Constants
 */
export const APP_VERSION_API = {
  LIST: '/app-versions',
  DETAIL: '/app-versions/{id}',
  CREATE: '/app-versions',
  UPDATE: '/app-versions/{id}',
  DELETE: '/app-versions/{id}'
}

/**
 * App Version Service Layer
 * Handles all app version-related API calls
 */
const appVersionService = {
  getAppVersions: async filter => {
    const apiKey = `${APP_VERSION_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getAppVersionById: async id => {
    const response = await axiosClient.get(APP_VERSION_API.DETAIL.replace('{id}', id))
    return response
  },

  createAppVersion: async data => {
    const response = await axiosClient.post(APP_VERSION_API.CREATE, data)
    return response
  },

  updateAppVersion: async (id, data) => {
    const response = await axiosClient.put(APP_VERSION_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteAppVersion: async id => {
    const response = await axiosClient.delete(APP_VERSION_API.DELETE.replace('{id}', id))
    return response
  }
}

export default appVersionService
