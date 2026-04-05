import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Collaborator Violation API Constants
 */
export const COLLABORATOR_VIOLATION_API = {
  LIST: '/collaborator-violations',
  DETAIL: '/collaborator-violations/{id}',
  CREATE: '/collaborator-violations',
  UPDATE: '/collaborator-violations/{id}',
  DELETE: '/collaborator-violations/{id}'
}

/**
 * Collaborator Violation Service Layer
 * Handles all collaborator violation-related API calls
 */
const collaboratorViolationService = {
  getCollaboratorViolations: async filter => {
    const apiKey = `${COLLABORATOR_VIOLATION_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCollaboratorViolationById: async id => {
    const response = await axiosClient.get(COLLABORATOR_VIOLATION_API.DETAIL.replace('{id}', id))
    return response
  },

  createCollaboratorViolation: async data => {
    const response = await axiosClient.post(COLLABORATOR_VIOLATION_API.CREATE, data)
    return response
  },

  updateCollaboratorViolation: async (id, data) => {
    const response = await axiosClient.put(COLLABORATOR_VIOLATION_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteCollaboratorViolation: async id => {
    const response = await axiosClient.delete(COLLABORATOR_VIOLATION_API.DELETE.replace('{id}', id))
    return response
  }
}

export default collaboratorViolationService
