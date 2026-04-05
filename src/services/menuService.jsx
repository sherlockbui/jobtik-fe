import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Menu API Constants
 */
export const MENU_API = {
  LIST: '/menu-items',
  DETAIL: '/menu-items/{id}',
  ALL: '/menu-items/all'
}

/**
 * Menu Service Layer
 * Handles all menu-related API calls
 */
const menuService = {
  getMenus: async filter => {
    const apiKey = `${MENU_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getAllMenus: async () => {
    const response = await axiosClient.get(MENU_API.ALL)
    return response
  },

  getMenuById: async id => {
    const response = await axiosClient.get(MENU_API.DETAIL.replace('{id}', id))
    return response
  },

  updateMenu: async (id, data) => {
    const response = await axiosClient.put(MENU_API.DETAIL.replace('{id}', id), data)
    return response
  },

  searchParentMenus: async name => {
    const apiKey = `${MENU_API.LIST}?isParent=1&name=${name || ''}`
    const response = await axiosClient.get(apiKey)
    return response
  }
}

export default menuService
