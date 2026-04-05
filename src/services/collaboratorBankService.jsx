import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Collaborator Bank API Constants
 */
export const COLLABORATOR_BANK_API = {
  LIST: '/collaborator-banks',
  DETAIL: '/collaborator-banks/{id}',
  CREATE: '/collaborator-banks',
  UPDATE: '/collaborator-banks/{id}',
  DELETE: '/collaborator-banks/{id}'
}

/**
 * Collaborator Bank Service Layer
 * Handles all collaborator bank-related API calls
 */
const collaboratorBankService = {
  getCollaboratorBanks: async filter => {
    const apiKey = `${COLLABORATOR_BANK_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCollaboratorBankById: async id => {
    const response = await axiosClient.get(COLLABORATOR_BANK_API.DETAIL.replace('{id}', id))
    return response
  },

  createCollaboratorBank: async data => {
    const response = await axiosClient.post(COLLABORATOR_BANK_API.CREATE, data)
    return response
  },

  updateCollaboratorBank: async (id, data) => {
    const response = await axiosClient.put(COLLABORATOR_BANK_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteCollaboratorBank: async id => {
    const response = await axiosClient.delete(COLLABORATOR_BANK_API.DELETE.replace('{id}', id))
    return response
  }
}

export default collaboratorBankService
