import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Application Log API Constants
 */
export const APPLICATION_LOG_API = {
  LIST: '/application-logs'
}

/**
 * Application Log Service Layer
 * Handles all application log-related API calls
 */
const applicationLogService = {
  getApplicationLogs: async filter => {
    const apiKey = `${APPLICATION_LOG_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  }
}

export default applicationLogService
