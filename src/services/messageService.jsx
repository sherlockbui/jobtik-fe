import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Message API Constants
 */
export const MESSAGE_API = {
  LIST: '/messages'
}

/**
 * Message Service Layer
 * Handles all message-related API calls
 */
const messageService = {
  getMessages: async filter => {
    const apiKey = `${MESSAGE_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  }
}

export default messageService
