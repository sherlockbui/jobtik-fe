import axiosClient from './Api'

export const ZNS_API = {
  ZALO_TOKEN: '/zalo-token',
  TEST_SEND_OTP: '/zalo-token/test-send-otp'
}

const znsService = {
  updateZaloToken: async ({ accessToken, refreshToken }) => {
    const response = await axiosClient.put(ZNS_API.ZALO_TOKEN, {
      accessToken,
      refreshToken
    })
    return response
  },

  testSendOtp: async ({ phoneNumber }) => {
    const response = await axiosClient.post(ZNS_API.TEST_SEND_OTP, {
      phoneNumber
    })
    return response
  }
}

export default znsService
