import axios, { AxiosError } from 'axios'
export const ADMIN_BASE_API = `${import.meta.env.VITE_APP_API_URL}/admin/`
export const LOGOUT_API = 'logout'
import {
  getAuthToken,
  setAuthToken,
  getRefreshToken as getRefreshTokenFromCookie,
  setRefreshToken,
  removeAuthToken,
  clearAllAuthStorage
} from '../utils/cookie'

/** Clear all auth storage, Redux, then redirect to login. Call when refresh token fails to break redirect loop. */
const clearAuthAndRedirectToLogin = () => {
  clearAllAuthStorage()
  store.dispatch(clearToken())
  const loginUrl = `${ROUTE_PATH.LOGIN_PAGE + (ROUTE_PATH.LOGIN_PAGE.includes('?') ? '&' : '?')}session_expired=1`
  window.location.href = loginUrl
}
import { ROUTE_PATH } from '../routes/routePath'
import store from '../store'
import { setTokens, clearToken } from '../store/authSlice'
/* eslint-disable */
export const login = (username, password) => {
  const apiUrl = import.meta.env.VITE_APP_API_URL
  return axios.post(
    `${apiUrl}/oauth/token`,
    {
      grant_type: 'password',

      client_id: import.meta.env.VITE_APP_CLIENT_ID,

      client_secret: import.meta.env.VITE_APP_CLIENT_SECRET,
      username,
      password
    },
    {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      timeout: 30000,
      validateStatus: status => status < 500 // Don't throw on 4xx errors
    }
  )
}

export const forgotPassword = data => {
  return axios.post(`${ADMIN_BASE_API}forgot-password`, data, {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    timeout: 30000,
    validateStatus: status => status < 500
  })
}

export const resetPassword = data => {
  return axios.post(`${ADMIN_BASE_API}reset-password`, data, {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    timeout: 30000,
    validateStatus: status => status < 500
  })
}

export const logout = () => {
  // Get token from cookie or session storage
  const tokenFromCookie = getAuthToken()
  const sessionStorageData = sessionStorage.getItem('persist:root')
  let accessToken = tokenFromCookie

  if (!accessToken && sessionStorageData) {
    try {
      const parsed = JSON.parse(sessionStorageData)
      const authData = parsed.auth ? JSON.parse(parsed.auth) : null
      accessToken = authData?.accessToken
    } catch (_e) {
      // Error parsing session storage - token may not be available
    }
  }

  return axios.post(
    ADMIN_BASE_API + LOGOUT_API,
    {},
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    }
  )
}

const axiosClient = axios.create({
  baseURL: ADMIN_BASE_API,
  headers: {
    Accept: 'application/json'
  },
  timeout: 30000
})

// Helper function to get token from cookie or session storage
const getToken = () => {
  // First try to get from cookie (Remember Me)
  const tokenFromCookie = getAuthToken()
  if (tokenFromCookie) {
    return tokenFromCookie
  }

  // Then try to get from session storage (Redux persist)
  const sessionStorageData = sessionStorage.getItem('persist:root')
  if (sessionStorageData) {
    try {
      const parsed = JSON.parse(sessionStorageData)
      const authData = parsed.auth ? JSON.parse(parsed.auth) : null
      if (authData?.accessToken) {
        return authData.accessToken
      }
    } catch (_e) {
      // Error parsing session storage - token may not be available
      // This is expected if user hasn't logged in yet
    }
  }

  return null
}

// Helper function to get refresh token from cookie or Redux state
const getRefreshToken = () => {
  // First try to get from cookie (Remember Me)
  const tokenFromCookie = getRefreshTokenFromCookie()
  if (tokenFromCookie) {
    return tokenFromCookie
  }

  // Then try to get from session storage (Redux persist)
  const sessionStorageData = sessionStorage.getItem('persist:root')
  if (sessionStorageData) {
    try {
      const parsed = JSON.parse(sessionStorageData)
      const authData = parsed.auth ? JSON.parse(parsed.auth) : null
      if (authData?.refreshToken) {
        return authData.refreshToken
      }
    } catch (_e) {
      // Error parsing session storage
    }
  }
  return null
}

// Function to refresh access token
const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    throw new Error('No refresh token available')
  }

  const apiUrl = import.meta.env.VITE_APP_API_URL
  try {
    const response = await axios.post(
      `${apiUrl}/oauth/token`,
      {
        grant_type: 'refresh_token',
        client_id: import.meta.env.VITE_APP_CLIENT_ID,
        client_secret: import.meta.env.VITE_APP_CLIENT_SECRET,
        refresh_token: refreshToken
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        timeout: 30000
      }
    )

    if (response.status === 200 && response.data?.access_token) {
      const newAccessToken = response.data.access_token
      const newRefreshToken = response.data.refresh_token || refreshToken

      // Update tokens in Redux
      store.dispatch(setTokens({ accessToken: newAccessToken, refreshToken: newRefreshToken }))

      // Update tokens in cookie if exists (Remember Me)
      const tokenFromCookie = getAuthToken()
      const refreshTokenFromCookie = getRefreshTokenFromCookie()
      if (tokenFromCookie || refreshTokenFromCookie) {
        // User has Remember Me enabled, update both tokens in cookie
        setAuthToken(newAccessToken, true)
        setRefreshToken(newRefreshToken, true)
      }

      return newAccessToken
    }
    throw new Error('Failed to refresh token')
  } catch (error) {
    clearAuthAndRedirectToLogin()
    throw error
  }
}

// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

axiosClient.interceptors.request.use(
  config => {
    // Get fresh token on each request
    const token = getToken()
    // CRITICAL FIX: Don't override Authorization header if it's already set (e.g., after token refresh)
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`
    }

    if (!config.headers.getContentType()) {
      config.headers = { ...config.headers, 'Content-Type': 'application/json' }
    }
    return config
  },
  error => Promise.reject(error)
)

axiosClient.interceptors.response.use(
  response => {
    return response.data instanceof Blob
      ? response
      : {
          ...response.data,
          status: 200
        }
  },
  async error => {
    const originalRequest = error.config
    if (error instanceof AxiosError && error?.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return axiosClient(originalRequest)
          })
          .catch(err => {
            return Promise.reject(err)
          })
      }
      originalRequest._retry = true
      isRefreshing = true

      try {
        const newToken = await refreshAccessToken()
        processQueue(null, newToken)
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return axiosClient(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        clearAuthAndRedirectToLogin()
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    if (error instanceof AxiosError && error.response?.status === 403) {
      if (window.location.pathname === ROUTE_PATH.LOGIN_PAGE) {
        removeAuthToken()
        return Promise.reject(error)
      }
      return (window.location.href = ROUTE_PATH.UNAUTHORIZED)
    }

    const errors = handleError(error?.response?.data?.error)
    return {
      status: error?.response?.status,
      errors
    }
  }
)
const handleError = errResponse => {
  if (!errResponse) {
    return 'validation:errors.system'
  }

  return `validation:${errResponse}`
}
export default axiosClient
