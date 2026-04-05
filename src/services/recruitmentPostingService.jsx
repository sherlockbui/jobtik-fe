import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Recruitment Posting API Constants
 */
export const RECRUITMENT_POSTING_API = {
  LIST: '/recruitment-postings',
  SIMPLE_LIST: '/recruitment-postings/simple',
  DETAIL: '/recruitment-postings/{id}',
  CREATE: '/recruitment-postings',
  UPDATE: '/recruitment-postings/{id}',
  DELETE: '/recruitment-postings/{id}',
  CLONE: '/recruitment-postings/{id}/clone',
  CLOSE: '/recruitment-postings/{id}/close',
  EXPORT: '/recruitment-postings/export'
}

/**
 * Recruitment Posting Service Layer
 * Handles all recruitment posting-related API calls
 */
const recruitmentPostingService = {
  getRecruitmentPostings: async filter => {
    const apiKey = `${RECRUITMENT_POSTING_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getRecruitmentPostingsSimple: async filter => {
    const apiKey = `${RECRUITMENT_POSTING_API.SIMPLE_LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getRecruitmentPostingById: async id => {
    const response = await axiosClient.get(RECRUITMENT_POSTING_API.DETAIL.replace('{id}', id))
    return response
  },

  createRecruitmentPosting: async data => {
    const response = await axiosClient.post(RECRUITMENT_POSTING_API.CREATE, data)
    return response
  },

  updateRecruitmentPosting: async (id, data) => {
    const response = await axiosClient.put(RECRUITMENT_POSTING_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteRecruitmentPosting: async id => {
    const response = await axiosClient.delete(RECRUITMENT_POSTING_API.DELETE.replace('{id}', id))
    return response
  },

  cloneRecruitmentPosting: async (id, payload) => {
    const response = await axiosClient.post(RECRUITMENT_POSTING_API.CLONE.replace('{id}', id), payload)
    return response
  },

  closeRecruitmentPosting: async (id, payload) => {
    const response = await axiosClient.put(RECRUITMENT_POSTING_API.CLOSE.replace('{id}', id), payload)
    return response
  }
}

export default recruitmentPostingService
