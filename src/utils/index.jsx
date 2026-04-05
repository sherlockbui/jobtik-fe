import dayjs from 'dayjs'
import { useLayoutEffect, useState } from 'react'
import { stringify } from 'querystring'
import axiosClient from '../services/Api'
import { DATETIME_FORMATS } from './constants'
import * as d3 from 'd3-format'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
// Keep original formatDate for backward compatibility
export const formatDate = (element, dateFormat = DATETIME_FORMATS.DEFAULT) => {
  return element ? dayjs(element).format(dateFormat) : null
}

export const useWindowSize = () => {
  const [size, setSize] = useState([0, 0])
  useLayoutEffect(() => {
    function updateSize() {
      setSize([window.innerWidth, window.innerHeight])
    }

    window.addEventListener('resize', updateSize)
    updateSize()
    return () => window.removeEventListener('resize', updateSize)
  }, [])
  return size
}
export const parseFilter = obj => {
  return stringify(obj)
}

export const getBase64 = file =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = error => reject(error)
  })

export const normFile = e => {
  if (Array.isArray(e)) {
    return e
  }
  return e?.fileList
}
export const formatNumber = value => {
  const format = d3.format(',')
  return value ? format(value) : 0
}
export const downloadMedia = (url, fileName, onFinally, onError) => {
  axiosClient
    .get(url, {
      responseType: 'blob'
    })
    .then(response => {
      if (response.status === 200) {
        const url = window.URL.createObjectURL(new Blob([response.data]))
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', fileName)
        document.body.appendChild(link)
        link.click()
      } else {
        onError && onError(response.errors)
      }
    })
    .finally(() => {
      onFinally && onFinally()
    })
}

export const hasPermission = (permissions, permissionKey) => {
  return permissions && permissions.includes(permissionKey)
}

export function isNumeric(value) {
  return !isNaN(parseFloat(value)) && isFinite(value)
}

/**
 * Parse a range input string "x - y" (số - số) into { from, to }.
 * @param {string} value - Input string (e.g. "2 - 5", "2-5")
 * @returns {{ from: number, to: number } | null} - Parsed range or null if empty/invalid
 */
export function parseRangeInput(value) {
  const s = String(value ?? '').trim()
  if (!s) return null
  const parts = s.split(/\s*-\s*/)
  if (parts.length !== 2) return null
  const from = parseInt(parts[0].trim(), 10)
  const to = parseInt(parts[1].trim(), 10)
  if (Number.isNaN(from) || Number.isNaN(to)) return null
  return { from, to }
}

export function parseObjectToNumbersSafe(obj) {
  const result = {}
  if (obj) {
    for (const [key, value] of Object.entries(obj)) {
      if (isNumeric(value)) {
        result[key] = parseFloat(value)
      } else {
        result[key] = value
      }
    }
  }
  return result
}

export function formatUploadFile(fileName, fileUrlOrObject) {
  if (!fileUrlOrObject) return []

  return [
    {
      uid: '1',
      name: fileName,
      status: 'done',
      url: fileUrlOrObject
    }
  ]
}

/**
 * Convert media URL to absolute URL with API base URL
 * @param {string} url - Relative or absolute media URL
 * @returns {string} Absolute URL
 */
export const getAbsoluteMediaUrl = url => {
  if (!url) return null
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  const apiUrl = import.meta.env.VITE_APP_API_URL || ''
  // Remove leading slash from url if it exists to avoid double slashes
  const cleanUrl = url.startsWith('/') ? url : `/${url}`
  return `${apiUrl}${cleanUrl}`
}

/**
 * Fetch image as blob URL with authentication token
 * This is used for private media files that require authentication
 * @param {string} url - Media URL (can be relative or absolute)
 * @returns {Promise<string>} Blob URL that can be used in img src
 */
export const fetchImageAsBlobUrl = async url => {
  if (!url) return null

  try {
    const absoluteUrl = getAbsoluteMediaUrl(url)
    const response = await axiosClient.get(absoluteUrl, {
      responseType: 'blob'
    })

    if (response.status === 200 && response.data instanceof Blob) {
      return URL.createObjectURL(response.data)
    }
    return null
  } catch (error) {
    console.error('Error fetching image:', error)
    return null
  }
}

export const VIEW_MODE = {
  VIEW: 'view',
  EDIT: 'edit',
  CREATE: 'create'
}

export const getViewMode = pathname => {
  if (pathname.split('/').pop().endsWith(VIEW_MODE.VIEW)) return VIEW_MODE.VIEW
  if (pathname.split('/').pop().endsWith(VIEW_MODE.EDIT)) return VIEW_MODE.EDIT
  if (pathname.split('/').pop().endsWith(VIEW_MODE.CREATE)) return VIEW_MODE.CREATE
  return null
}

export const getDocumentTitleViewMode = pathname => {
  if (pathname.split('/').pop().endsWith(VIEW_MODE.VIEW)) return `common:breadcrumb.${VIEW_MODE.VIEW}`
  if (pathname.split('/').pop().endsWith(VIEW_MODE.EDIT)) return `common:breadcrumb.${VIEW_MODE.EDIT}`
  if (pathname.split('/').pop().endsWith(VIEW_MODE.CREATE)) return `common:breadcrumb.${VIEW_MODE.CREATE}`
  return null
}

/**
 * Password validation rules
 * @param {Function} t - Translation function
 * @param {Object} options - Options for password rules
 * @param {boolean} options.required - Whether password is required (default: true)
 * @param {number} options.minLength - Minimum password length (default: 6)
 * @param {number} options.maxLength - Maximum password length (default: 50)
 * @returns {Array} Array of validation rules
 */
export const getPasswordRules = (t, options = {}) => {
  const { required = true, minLength = 8, maxLength = 255 } = options

  const rules = []

  if (required) {
    rules.push({
      required: true
    })
  }

  rules.push(
    {
      min: minLength
    },
    {
      max: maxLength
    }
  )

  return rules
}

/**
 * Truncate text to specified length with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length before truncation (default: 50)
 * @returns {string} Truncated text with ellipsis if needed
 */
export const truncateText = (text, maxLength = 50) => {
  if (!text || typeof text !== 'string') return text || ''
  if (text.length <= maxLength) return text
  return `${text.substring(0, maxLength)}...`
}

/**
 * Check if text needs to be truncated
 * @param {string} text - Text to check
 * @param {number} maxLength - Maximum length (default: 50)
 * @returns {boolean} True if text needs truncation
 */
export const shouldTruncate = (text, maxLength = 50) => {
  if (!text || typeof text !== 'string') return false
  return text.length > maxLength
}

/**
 * Generate UUID v4 format (e.g., 019c46ae-08ad-71b9-a3df-95b0a4e2d846)
 * @returns {string} UUID string
 */
export const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

/**
 * Generate random client secret (40 characters alphanumeric)
 * Format: RwhK1rCnqxjgliMLUeNQUuTYvUVnetRcyTO1HHpo
 * @returns {string} Random 40-character alphanumeric string
 */
export const generateClientSecret = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < 40; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export const renderLabelWithLink = (labelText, to, dataFilter) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
    {labelText}
    {to && (
      <Link to={to} style={{ display: 'inline-flex' }} state={{ dataFilter }}>
        <Icon name="ExternalLink" size={14} />
      </Link>
    )}
  </span>
)
