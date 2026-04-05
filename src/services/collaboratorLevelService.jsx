import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Collaborator Level API Constants
 */
export const COLLABORATOR_LEVEL_API = {
  LIST: '/collaborator-levels',
  DETAIL: '/collaborator-levels/{id}',
  CREATE: '/collaborator-levels',
  UPDATE: '/collaborator-levels/{id}',
  DELETE: '/collaborator-levels/{id}'
}

/**
 * Collaborator Level Service Layer
 * Handles all collaborator level-related API calls
 */
const collaboratorLevelService = {
  getCollaboratorLevels: async filter => {
    const apiKey = `${COLLABORATOR_LEVEL_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCollaboratorLevelById: async id => {
    const response = await axiosClient.get(COLLABORATOR_LEVEL_API.DETAIL.replace('{id}', id))
    return response
  },

  createCollaboratorLevel: async data => {
    const response = await axiosClient.post(COLLABORATOR_LEVEL_API.CREATE, data)
    return response
  },

  updateCollaboratorLevel: async (id, data) => {
    const response = await axiosClient.put(COLLABORATOR_LEVEL_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteCollaboratorLevel: async id => {
    const response = await axiosClient.delete(COLLABORATOR_LEVEL_API.DELETE.replace('{id}', id))
    return response
  }
}

export default collaboratorLevelService
