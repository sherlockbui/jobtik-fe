import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Department API Constants
 */
export const DEPARTMENT_API = {
  LIST: '/departments',
  DETAIL: '/departments/{id}',
  CREATE: '/departments',
  UPDATE: '/departments/{id}',
  DELETE: '/departments/{id}',
  EXPORT: '/departments/export'
}

/**
 * Department Service Layer
 * Handles all department-related API calls
 */
const departmentService = {
  getDepartments: async filter => {
    const apiKey = `${DEPARTMENT_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getDepartment: async id => {
    const apiKey = DEPARTMENT_API.DETAIL.replace('{id}', id)
    const response = await axiosClient.get(apiKey)
    return response
  },

  createDepartment: async form => {
    const response = await axiosClient.post(DEPARTMENT_API.CREATE, form)
    return response
  },

  updateDepartment: async (id, form) => {
    const apiKey = DEPARTMENT_API.UPDATE.replace('{id}', id)
    const response = await axiosClient.put(apiKey, form)
    return response
  },

  deleteDepartment: async id => {
    const apiKey = DEPARTMENT_API.DELETE.replace('{id}', id)
    const response = await axiosClient.delete(apiKey)
    return response
  }
}

export default departmentService
