import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * User API Constants
 */
export const USER_API = {
  LIST: '/users',
  DETAIL: '/users/{id}',
  CREATE: '/users',
  UPDATE: '/users/{id}',
  DELETE: '/users/{id}',
  UPDATE_STATUS: '/users/{id}/status',
  UPDATE_PASSWORD: '/users/{id}/password',
  ATTACH_PERMISSION: '/users/{id}/permissions',
  ATTACH_PERMISSION_DATA: '/users/{id}/permissions',
  REVOKE_TOKEN: '/users/{id}/revoke-token',
  COMPANY_PORTAL: '/users/company',
  EXPORT: '/users/export'
}

/**
 * Permission API Constants (used by userService)
 */
export const PERMISSION_API = {
  ALL: '/permissions/all'
}

/**
 * User Service Layer
 * Handles all user-related API calls
 */
const userService = {
  /**
   * Get paginated list of users
   * @param {Object} filter - Filter parameters
   * @returns {Promise} - Promise resolving to user list data
   */
  getUsers: async filter => {
    const apiKey = `${USER_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  /**
   * Get user by ID
   * @param {number} id - User ID
   * @returns {Promise} - Promise resolving to user data
   */
  getUserById: async id => {
    const response = await axiosClient.get(USER_API.DETAIL.replace('{id}', id))
    return response
  },

  /**
   * Create a new user
   * @param {Object} data - User data
   * @returns {Promise} - Promise resolving to created user data
   */
  createUser: async data => {
    const response = await axiosClient.post(USER_API.CREATE, data)
    return response
  },

  /**
   * Update user
   * @param {number} id - User ID
   * @param {Object} data - User data
   * @returns {Promise} - Promise resolving to updated user data
   */
  updateUser: async (id, data) => {
    const response = await axiosClient.put(USER_API.DETAIL.replace('{id}', id), data)
    return response
  },

  /**
   * Delete user
   * @param {number} id - User ID
   * @returns {Promise} - Promise resolving to deletion result
   */
  deleteUser: async id => {
    const response = await axiosClient.delete(USER_API.DETAIL.replace('{id}', id))
    return response
  },

  /**
   * Update user status
   * @param {number} id - User ID
   * @param {number} status - Status (0 or 1)
   * @returns {Promise} - Promise resolving to updated user data
   */
  updateUserStatus: async (id, status) => {
    const response = await axiosClient.patch(USER_API.UPDATE_STATUS.replace('{id}', id), { status })
    return response
  },

  /**
   * Update user password
   * @param {number} id - User ID
   * @param {string} password - New password
   * @returns {Promise} - Promise resolving to updated user data
   */
  updateUserPassword: async (id, password) => {
    const response = await axiosClient.patch(USER_API.UPDATE_PASSWORD.replace('{id}', id), {
      password
    })
    return response
  },

  /**
   * Grant permissions to user
   * @param {number} id - User ID
   * @param {Array<number>} permissionIds - Array of permission IDs
   * @returns {Promise} - Promise resolving to updated user data
   */
  grantPermissions: async (id, permissionIds) => {
    const response = await axiosClient.patch(USER_API.ATTACH_PERMISSION.replace('{id}', id), {
      permissionIds
    })
    return response
  },

  /**
   * Get all permissions (for permission selection)
   * @returns {Promise} - Promise resolving to permissions list
   */
  getAllPermissions: async () => {
    const response = await axiosClient.get(PERMISSION_API.ALL)
    return response
  },

  /**
   * Export users to CSV
   * @param {Object} filter - Filter parameters
   * @returns {Promise} - Promise resolving to blob data
   */
  exportUsers: async filter => {
    const apiUrl = `${USER_API.EXPORT}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiUrl, {
      responseType: 'blob'
    })
    return response
  }
}

export default userService
