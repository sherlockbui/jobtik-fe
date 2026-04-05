import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Permission API Constants
 */
export const PERMISSION_API = {
  LIST: '/permissions',
  DETAIL: '/permissions/{id}',
  ALL: '/permissions/all'
}

/**
 * Group Permission API Constants
 */
export const GROUP_PERMISSION_API = {
  LIST: '/group-permissions',
  DETAIL: '/group-permissions/{id}',
  ALL: '/group-permissions/all'
}

/**
 * Permission Service Layer
 * Handles all permission-related API calls
 */
const permissionService = {
  getPermissions: async filter => {
    const apiKey = `${PERMISSION_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getAllPermissions: async dataFilter => {
    const response = await axiosClient.get(`${PERMISSION_API.ALL}?${parseFilter(dataFilter || {})}`)
    return response
  },

  getPermissionById: async id => {
    const response = await axiosClient.get(PERMISSION_API.DETAIL.replace('{id}', id))
    return response
  },

  getGroupPermissions: async filter => {
    const apiKey = `${GROUP_PERMISSION_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getAllGroupPermissions: async () => {
    const response = await axiosClient.get(GROUP_PERMISSION_API.ALL)
    return response
  },

  getGroupPermissionById: async id => {
    const response = await axiosClient.get(GROUP_PERMISSION_API.DETAIL.replace('{id}', id))
    return response
  }
}

export default permissionService
