import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Role API Constants
 */
export const ROLE_API = {
  LIST: '/roles',
  DETAIL: '/roles/{id}',
  CREATE: '/roles',
  UPDATE: '/roles/{id}',
  DELETE: '/roles/{id}',
  ATTACH_MENU: '/roles/{id}/menus',
  ATTACH_PERMISSION: '/roles/{id}/permissions',
  REVOKE_TOKENS: '/roles/{id}/revoke-tokens',
  COMPANY_PORTAL: '/roles/company'
}

/**
 * Role Service Layer
 * Handles all role-related API calls
 */
const roleService = {
  getRoles: async filter => {
    const apiKey = `${ROLE_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getRoleById: async id => {
    const response = await axiosClient.get(ROLE_API.DETAIL.replace('{id}', id))
    return response
  },

  createRole: async data => {
    const response = await axiosClient.post(ROLE_API.CREATE, data)
    return response
  },

  updateRole: async (id, data) => {
    const response = await axiosClient.put(ROLE_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteRole: async id => {
    const response = await axiosClient.delete(ROLE_API.DELETE.replace('{id}', id))
    return response
  },

  attachMenus: async (id, menuItemIds) => {
    const response = await axiosClient.patch(ROLE_API.ATTACH_MENU.replace('{id}', id), {
      menuItemIds
    })
    return response
  },

  attachPermissions: async (id, permissionIds) => {
    const response = await axiosClient.patch(ROLE_API.ATTACH_PERMISSION.replace('{id}', id), {
      permissionIds
    })
    return response
  },

  revokeTokens: async id => {
    const response = await axiosClient.post(ROLE_API.REVOKE_TOKENS.replace('{id}', id))
    return response
  }
}

export default roleService
