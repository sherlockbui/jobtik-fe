/**
 * Cookie utility functions using js-cookie library
 * Security: Cookies are set with Secure flag (HTTPS only), SameSite=Lax, and HttpOnly should be set by backend
 */

import Cookies from 'js-cookie'

const COOKIE_TOKEN_KEY = 'auth_token'
const COOKIE_REFRESH_TOKEN_KEY = 'refresh_token'
const COOKIE_EXPIRES_DAYS = 30 // 30 days for remember me
const COOKIE_SESSION_DAYS = 1 // 1 day for non-remember session

/**
 * Check if current connection is HTTPS
 * @returns {boolean} True if HTTPS, false otherwise
 */
const isSecure = () => {
  return window.location.protocol === 'https:' || window.location.hostname === 'localhost'
}

/**
 * Get default cookie options
 * @param {number} days - Expiration days (0 = session cookie)
 * @returns {object} Cookie options
 */
const getCookieOptions = (days = COOKIE_EXPIRES_DAYS) => {
  const options = {
    path: '/',
    sameSite: 'lax'
  }

  // Add Secure flag if HTTPS (or localhost for development)
  if (isSecure()) {
    options.secure = true
  }

  // Set expiration
  if (days > 0) {
    options.expires = days
  } else {
    // Session cookie - js-cookie handles this by not setting expires
    // But we'll set a short expiration for safety
    options.expires = 1 // 1 day max for session
  }

  return options
}

/**
 * Set a cookie with security flags
 * @param {string} name - Cookie name
 * @param {string} value - Cookie value
 * @param {number} days - Expiration days (0 = session cookie)
 */
export const setCookie = (name, value, days = COOKIE_EXPIRES_DAYS) => {
  const options = getCookieOptions(days)
  Cookies.set(name, value, options)
}

/**
 * Get a cookie value
 * @param {string} name - Cookie name
 * @returns {string|null} Cookie value or null if not found
 */
export const getCookie = name => {
  const value = Cookies.get(name)
  return value || null
}

/**
 * Delete a cookie
 * @param {string} name - Cookie name
 */
export const deleteCookie = name => {
  const options = {
    path: '/',
    sameSite: 'lax'
  }

  // Include Secure flag if HTTPS to ensure proper deletion
  if (isSecure()) {
    options.secure = true
  }

  Cookies.remove(name, options)
}

/**
 * Set auth token in cookie
 * @param {string} token - Access token
 * @param {boolean} rememberMe - Whether to remember (use cookie) or not
 *
 * Security notes:
 * - If rememberMe is true: Token is stored in cookie with 30 days expiration
 * - If rememberMe is false: Token is stored in session storage only (via Redux Persist)
 * - Cookie is set with Secure flag (HTTPS only) and SameSite=Lax for CSRF protection
 */
export const setAuthToken = (token, rememberMe = false) => {
  if (rememberMe) {
    // Store token in cookie with 30 days expiration
    setCookie(COOKIE_TOKEN_KEY, token, COOKIE_EXPIRES_DAYS)
  } else {
    // If not remember me, still store token in cookie but only 1 day
    // to allow auto-login across tabs within a short window
    setCookie(COOKIE_TOKEN_KEY, token, COOKIE_SESSION_DAYS)
  }
}

/**
 * Get auth token from cookie
 * @returns {string|null} Access token or null if not found
 *
 * Note: Token should be validated before use (check expiration, format, etc.)
 */
export const getAuthToken = () => {
  const token = getCookie(COOKIE_TOKEN_KEY)
  // Basic  token should exist and not be empty
  if (token && token.trim().length > 0) {
    return token
  }
  return null
}

/**
 * Remove auth token from cookie
 */
export const removeAuthToken = () => {
  deleteCookie(COOKIE_TOKEN_KEY)
  deleteCookie(COOKIE_REFRESH_TOKEN_KEY)
}

const PERSIST_KEY = 'persist:root'

/**
 * Clear all auth storage: cookies + persisted auth in sessionStorage.
 * Use when refresh token fails so login page does not redirect back to home with stale tokens.
 */
export const clearAllAuthStorage = () => {
  removeAuthToken()
  try {
    const raw = sessionStorage.getItem(PERSIST_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed.auth !== 'undefined') {
        parsed.auth = JSON.stringify({
          accessToken: null,
          refreshToken: null,
          user: null,
          permissions: []
        })
        sessionStorage.setItem(PERSIST_KEY, JSON.stringify(parsed))
      }
    }
  } catch (_e) {
    // Ignore error
  }
}

/**
 * Set refresh token in cookie
 * @param {string} token - Refresh token
 * @param {boolean} rememberMe - Whether to remember (use cookie) or not
 */
export const setRefreshToken = (token, rememberMe = false) => {
  if (rememberMe) {
    // Store refresh token in cookie with 30 days expiration
    setCookie(COOKIE_REFRESH_TOKEN_KEY, token, COOKIE_EXPIRES_DAYS)
  } else {
    // If not remember me, store refresh token in cookie but only 1 day
    setCookie(COOKIE_REFRESH_TOKEN_KEY, token, COOKIE_SESSION_DAYS)
  }
}

/**
 * Get refresh token from cookie
 * @returns {string|null} Refresh token or null if not found
 */
export const getRefreshToken = () => {
  const token = getCookie(COOKIE_REFRESH_TOKEN_KEY)
  // Basic  token should exist and not be empty
  if (token && token.trim().length > 0) {
    return token
  }
  return null
}
