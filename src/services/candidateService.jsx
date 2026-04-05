import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Candidate Management API Constants
 */
export const CANDIDATE_MANAGEMENT_API = {
  LIST: '/candidates',
  DETAIL: '/candidates/{id}',
  CREATE: '/candidates',
  UPDATE: '/candidates/{id}',
  DELETE: '/candidates/{id}',
  EXPORT: '/candidates/export'
}

/**
 * Candidate API Constants
 */
export const CANDIDATE_API = {
  LIST: '/candidates',
  DETAIL: '/candidates/{id}',
  APPLICATIONS: '/candidates/{id}/applications',
  PARSE_CV: '/candidates/parse-cv',
  PARSE_CCCD: '/candidates/parse-cccd'
}

/**
 * Candidate Service Layer
 * Handles all candidate-related API calls
 */
const candidateService = {
  getCandidates: async filter => {
    const apiKey = `${CANDIDATE_MANAGEMENT_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCandidateById: async id => {
    const response = await axiosClient.get(CANDIDATE_MANAGEMENT_API.DETAIL.replace('{id}', id))
    return response
  },

  createCandidate: async data => {
    const response = await axiosClient.post(CANDIDATE_MANAGEMENT_API.CREATE, data)
    return response
  },

  updateCandidate: async (id, data) => {
    const response = await axiosClient.put(CANDIDATE_MANAGEMENT_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteCandidate: async id => {
    const response = await axiosClient.delete(CANDIDATE_MANAGEMENT_API.DELETE.replace('{id}', id))
    return response
  },

  getCandidateApplications: async id => {
    const response = await axiosClient.get(CANDIDATE_API.APPLICATIONS.replace('{id}', id))
    return response
  },

  parseCV: async data => {
    const response = await axiosClient.post(CANDIDATE_API.PARSE_CV, data)
    return response
  },

  parseCCCD: async data => {
    const response = await axiosClient.post(CANDIDATE_API.PARSE_CCCD, data)
    return response
  }
}

export default candidateService
