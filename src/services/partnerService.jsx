import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Partner API Constants
 */
export const PARTNER_API = {
  LIST: '/partners',
  DETAIL: '/partners/{id}',
  CREATE: '/partners',
  UPDATE: '/partners/{id}',
  DELETE: '/partners/{id}',
  EXPORT: '/partners/export'
}

/**
 * Partner Service Layer
 * Handles all partner-related API calls
 */
const partnerService = {
  /**
   * Get paginated list of partners
   * @param {Object} filter - Filter parameters
   * @returns {Promise} - Promise resolving to partner list data
   */
  getPartners: async filter => {
    const apiKey = `${PARTNER_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  /**
   * Get partner by ID
   * @param {number} id - Partner ID
   * @returns {Promise} - Promise resolving to partner data
   */
  getPartnerById: async id => {
    const response = await axiosClient.get(PARTNER_API.DETAIL.replace('{id}', id))
    return response
  },

  /**
   * Create a new partner
   * @param {Object} data - Partner data
   * @returns {Promise} - Promise resolving to created partner data
   */
  createPartner: async data => {
    const response = await axiosClient.post(PARTNER_API.CREATE, data)
    return response
  },

  /**
   * Update partner
   * @param {number} id - Partner ID
   * @param {Object} data - Partner data
   * @returns {Promise} - Promise resolving to updated partner data
   */
  updatePartner: async (id, data) => {
    const response = await axiosClient.put(PARTNER_API.UPDATE.replace('{id}', id), data)
    return response
  },

  /**
   * Delete partner
   * @param {number} id - Partner ID
   * @returns {Promise} - Promise resolving to deletion result
   */
  deletePartner: async id => {
    const response = await axiosClient.delete(PARTNER_API.DELETE.replace('{id}', id))
    return response
  }
}

export default partnerService
