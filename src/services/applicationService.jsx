import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Application API Constants
 */
export const APPLICATION_API = {
  LIST: '/applications',
  DETAIL: '/applications/{id}',
  CREATE: '/applications',
  UPDATE: '/applications/{id}',
  UPDATE_LOCK: '/applications/{id}/lock'
}

/**
 * Application Service Layer
 * Handles all application-related API calls
 */
const applicationService = {
  getApplications: async filter => {
    const apiKey = `${APPLICATION_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getApplicationById: async id => {
    const response = await axiosClient.get(APPLICATION_API.DETAIL.replace('{id}', id))
    return response
  },

  createApplication: async data => {
    const response = await axiosClient.post(APPLICATION_API.CREATE, data)
    return response
  },

  updateApplication: async (id, data) => {
    const response = await axiosClient.put(APPLICATION_API.UPDATE.replace('{id}', id), data)
    return response
  },

  updateLock: async (id, locked) => {
    const response = await axiosClient.patch(APPLICATION_API.UPDATE_LOCK.replace('{id}', id), { locked })
    return response
  }
}

export default applicationService
