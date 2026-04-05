import axiosClient from './Api'

/**
 * Dashboard API Constants
 */
export const DASHBOARD_API = {
  STATISTIC: '/dashboard/statistics',
  CHART: '/dashboard/charts'
}

/**
 * Dashboard Service Layer
 * Handles all dashboard-related API calls
 */
const dashboardService = {
  getStatistics: async () => {
    const response = await axiosClient.get(DASHBOARD_API.STATISTIC)
    return response
  },

  getCharts: async () => {
    const response = await axiosClient.get(DASHBOARD_API.CHART)
    return response
  }
}

export default dashboardService
