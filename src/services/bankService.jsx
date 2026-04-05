import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Bank API Constants
 */
export const BANK_API = {
  LIST: '/banks',
  DETAIL: '/banks/{id}',
  CREATE: '/banks',
  UPDATE: '/banks/{id}',
  DELETE: '/banks/{id}',
  EXPORT: '/banks/export'
}

/**
 * Bank Service Layer
 * Handles all bank-related API calls
 */
const bankService = {
  getBanks: async filter => {
    const apiKey = `${BANK_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getBankById: async id => {
    const response = await axiosClient.get(BANK_API.DETAIL.replace('{id}', id))
    return response
  },

  createBank: async data => {
    const formData = new FormData()
    formData.append('code', data.code || '')
    formData.append('fullName', data.fullName || '')
    formData.append('shortName', data.shortName || '')
    formData.append('status', data.status)

    if (data.logo && data.logo[0]?.originFileObj) {
      formData.append('logo', data.logo[0].originFileObj)
    }

    const response = await axiosClient.post(BANK_API.CREATE, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response
  },

  updateBank: async (id, data) => {
    const formData = new FormData()
    formData.append('code', data.code)
    formData.append('fullName', data.fullName)
    formData.append('shortName', data.shortName)
    formData.append('status', data.status)
    formData.append('_method', 'PUT')

    // Only append logo if it's a new file (has originFileObj)
    if (data.logo && data.logo[0]?.originFileObj) {
      formData.append('logo', data.logo[0].originFileObj)
    }

    const response = await axiosClient.post(BANK_API.UPDATE.replace('{id}', id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response
  },

  deleteBank: async id => {
    const response = await axiosClient.delete(BANK_API.DELETE.replace('{id}', id))
    return response
  }
}

export default bankService
