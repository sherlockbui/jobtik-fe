import axiosClient from './Api'
export const AUTH_API = {
  ME: '/me',
  ME_PASSWORD: '/me/password'
}
/**
 * Profile Service Layer
 * Handles all profile-related API calls
 */
const profileService = {
  getProfile: async () => {
    const response = await axiosClient.get(AUTH_API.ME)
    return response
  },

  updateProfile: async data => {
    const response = await axiosClient.put(AUTH_API.ME, data)
    return response
  },

  changePassword: async data => {
    const response = await axiosClient.post(AUTH_API.ME_PASSWORD, data)
    return response
  }
}

export default profileService
