import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Policy API Constants
 */
export const POLICY_API = {
  LIST: '/policies',
  DETAIL: '/policies/{id}',
  CREATE: '/policies',
  UPDATE: '/policies/{id}',
  DELETE: '/policies/{id}',
  EXPORT: '/policies/export'
}

/**
 * Policy Service Layer
 * Handles all policy-related API calls
 */
const policyService = {
  getPolicies: async filter => {
    const apiKey = `${POLICY_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getPolicyById: async id => {
    const response = await axiosClient.get(POLICY_API.DETAIL.replace('{id}', id))
    return response
  },

  createPolicy: async data => {
    const formData = new FormData()
    formData.append('name', data.name)
    formData.append('type', data.type)
    formData.append('description', data.description || '')
    formData.append('contentType', data.contentType)
    formData.append('status', data.status)

    if (data.contentType === 'richtext') {
      formData.append('content', data.content || '')
    } else if (data.contentType === 'file' && data.documentFile && data.documentFile[0]?.originFileObj) {
      formData.append('document', data.documentFile[0].originFileObj)
    }

    const response = await axiosClient.post(POLICY_API.CREATE, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response
  },

  updatePolicy: async (id, data) => {
    const formData = new FormData()
    formData.append('name', data.name)
    formData.append('type', data.type)
    formData.append('description', data.description || '')
    formData.append('contentType', data.contentType)
    formData.append('status', data.status)
    formData.append('_method', 'PUT')

    if (data.contentType === 'richtext') {
      formData.append('content', data.content || '')
    } else if (data.contentType === 'file') {
      // Only append file if it's a new file (has originFileObj)
      if (data.documentFile && data.documentFile[0]?.originFileObj) {
        formData.append('document', data.documentFile[0].originFileObj)
      }
    }

    const response = await axiosClient.post(POLICY_API.UPDATE.replace('{id}', id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response
  },

  deletePolicy: async id => {
    const response = await axiosClient.delete(POLICY_API.DELETE.replace('{id}', id))
    return response
  }
}

export default policyService
