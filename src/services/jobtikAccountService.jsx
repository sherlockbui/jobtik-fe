import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Jobtik Account API Constants (backend: JobtikAccountController)
 */
export const JOBTIK_ACCOUNT_API = {
  LIST: '/jobtik-accounts',
  RESTRICTED: '/jobtik-accounts/restricted',
  EXPORT: '/jobtik-accounts/export',
  DETAIL: '/jobtik-accounts/{id}',
  UPDATE: '/jobtik-accounts/{id}',
  UPDATE_STATUS: '/jobtik-accounts/{id}/status',
  UPDATE_PASSWORD: '/jobtik-accounts/{id}/password',
  UPDATE_RESTRICT: '/jobtik-accounts/{id}/restrict',
  UPDATE_SUPER: '/jobtik-accounts/{id}/super'
}

/**
 * Jobtik Account Service - Tài khoản Jobtik (PERSONAL/BUSINESS)
 */
const jobtikAccountService = {
  getPage: async filter => {
    const apiKey = `${JOBTIK_ACCOUNT_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getRestrictPage: async filter => {
    const apiKey = `${JOBTIK_ACCOUNT_API.RESTRICTED}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getById: async id => {
    const response = await axiosClient.get(JOBTIK_ACCOUNT_API.DETAIL.replace('{id}', id))
    return response
  },

  export: async filter => {
    const apiUrl = `${JOBTIK_ACCOUNT_API.EXPORT}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiUrl, {
      responseType: 'blob'
    })
    return response
  },

  update: async (id, data) => {
    const response = await axiosClient.put(JOBTIK_ACCOUNT_API.UPDATE.replace('{id}', id), data)
    return response
  },

  updateStatus: async (id, status, note) => {
    const response = await axiosClient.patch(JOBTIK_ACCOUNT_API.UPDATE_STATUS.replace('{id}', id), {
      status,
      note
    })
    return response
  },

  updatePassword: async (id, password) => {
    const response = await axiosClient.patch(JOBTIK_ACCOUNT_API.UPDATE_PASSWORD.replace('{id}', id), { password })
    return response
  },

  updateRestrict: async (id, isRestricted, note) => {
    const response = await axiosClient.patch(JOBTIK_ACCOUNT_API.UPDATE_RESTRICT.replace('{id}', id), {
      isRestricted,
      note
    })
    return response
  },

  updateSuper: async (id, isSuper, note) => {
    const response = await axiosClient.patch(JOBTIK_ACCOUNT_API.UPDATE_SUPER.replace('{id}', id), {
      isSuper,
      note
    })
    return response
  }
}

export default jobtikAccountService
