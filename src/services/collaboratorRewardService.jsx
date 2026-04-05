import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Collaborator Reward API Constants
 */
export const COLLABORATOR_REWARD_API = {
  LIST: '/collaborator-rewards',
  DETAIL: '/collaborator-rewards/{id}',
  CREATE: '/collaborator-rewards',
  UPDATE: '/collaborator-rewards/{id}',
  DELETE: '/collaborator-rewards/{id}',
  EXPORT: '/collaborator-rewards/export'
}

/**
 * Collaborator Reward Service Layer
 * Handles all collaborator reward-related API calls
 */
const collaboratorRewardService = {
  getCollaboratorRewards: async filter => {
    const apiKey = `${COLLABORATOR_REWARD_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCollaboratorRewardById: async id => {
    const response = await axiosClient.get(COLLABORATOR_REWARD_API.DETAIL.replace('{id}', id))
    return response
  },

  createCollaboratorReward: async data => {
    const response = await axiosClient.post(COLLABORATOR_REWARD_API.CREATE, data)
    return response
  },

  updateCollaboratorReward: async (id, data) => {
    const response = await axiosClient.put(COLLABORATOR_REWARD_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteCollaboratorReward: async id => {
    const response = await axiosClient.delete(COLLABORATOR_REWARD_API.DELETE.replace('{id}', id))
    return response
  }
}

export default collaboratorRewardService
