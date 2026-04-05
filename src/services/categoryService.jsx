import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Category API Constants
 */
export const CATEGORY_API = {
  LIST: '/categories',
  DETAIL: '/categories/{id}',
  CREATE: '/categories',
  UPDATE: '/categories/{id}',
  DELETE: '/categories/{id}',
  EXPORT: '/categories/export'
}

/**
 * Category Service Layer
 * Handles all category-related API calls
 */
const categoryService = {
  /**
   * Get paginated list of categories
   * @param {Object} filter - Filter parameters
   * @returns {Promise} - Promise resolving to category list data
   */
  getCategories: async filter => {
    const apiKey = `${CATEGORY_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  /**
   * Get category by ID
   * @param {number} id - Category ID
   * @returns {Promise} - Promise resolving to category data
   */
  getCategoryById: async id => {
    const response = await axiosClient.get(CATEGORY_API.DETAIL.replace('{id}', id))
    return response
  },

  /**
   * Create a new category
   * @param {Object} data - Category data
   * @returns {Promise} - Promise resolving to created category data
   */
  createCategory: async data => {
    const response = await axiosClient.post(CATEGORY_API.CREATE, data)
    return response
  },

  /**
   * Update category
   * @param {number} id - Category ID
   * @param {Object} data - Category data
   * @returns {Promise} - Promise resolving to updated category data
   */
  updateCategory: async (id, data) => {
    const response = await axiosClient.put(CATEGORY_API.UPDATE.replace('{id}', id), data)
    return response
  },

  /**
   * Delete category
   * @param {number} id - Category ID
   * @returns {Promise} - Promise resolving to deletion result
   */
  deleteCategory: async id => {
    const response = await axiosClient.delete(CATEGORY_API.DELETE.replace('{id}', id))
    return response
  }
}

export default categoryService
