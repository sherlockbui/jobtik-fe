/**
 * Timezone formatting utilities
 * Uses user's timezone preference from Redux store
 */
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import { DATETIME_FORMATS } from './constants'

// Extend dayjs with timezone plugins
dayjs.extend(utc)
dayjs.extend(timezone)

/**
 * Format date with user's timezone preference
 * @param {string|Date|dayjs.Dayjs} date - Date to format
 * @param {string} dateFormat - Date format string (default: DATETIME_FORMATS.DEFAULT)
 * @param {string} userTimezone - User's timezone (e.g., 'Asia/Ho_Chi_Minh') or null for default
 * @returns {string} Formatted date string
 */
export const formatDateWithTimezone = (date, dateFormat = DATETIME_FORMATS.DEFAULT, userTimezone = null) => {
  if (!date) {
    return ''
  }
  try {
    // Default to Asia/Ho_Chi_Minh if timezone is null
    const tz = userTimezone || 'Asia/Ho_Chi_Minh'

    // Convert to user's timezone
    const dateInTimezone = dayjs(date).tz(tz)

    return dateInTimezone.format(dateFormat)
  } catch (_error) {
    // Fallback to default formatting without timezone
    return dayjs(date).format(dateFormat)
  }
}

export const convertStringToDateTime = (date, userTimezone = null) => {
  if (!date) {
    return ''
  }
  try {
    // Default to Asia/Ho_Chi_Minh if timezone is null
    const tz = userTimezone || 'Asia/Ho_Chi_Minh'

    // Convert to user's timezone
    const dateInTimezone = dayjs(date).tz(tz)

    return dateInTimezone
  } catch (_error) {
    // Fallback to default formatting without timezone
    return dayjs(date)
  }
}
/**
 * Format date time with user's timezone preference
 * @param {string|Date|dayjs.Dayjs} date - Date to format
 * @param {string} userTimezone - User's timezone
 * @returns {string} Formatted datetime string
 */
export const formatDateTime = (date, userTimezone = null) => {
  return formatDateWithTimezone(date, DATETIME_FORMATS.DATE_DMY_TIME, userTimezone)
}

/**
 * Format date only with user's timezone preference
 * @param {string|Date|dayjs.Dayjs} date - Date to format
 * @param {string} userTimezone - User's timezone
 * @returns {string} Formatted date string
 */
export const formatDateOnly = (date, userTimezone = null) => {
  return formatDateWithTimezone(date, DATETIME_FORMATS.DEFAULT, userTimezone)
}

/**
 * Format time only with user's timezone preference
 * @param {string|Date|dayjs.Dayjs} date - Date to format
 * @param {string} userTimezone - User's timezone
 * @returns {string} Formatted time string
 */
export const formatTimeOnly = (date, userTimezone = null) => {
  return formatDateWithTimezone(date, DATETIME_FORMATS.TIME_HM, userTimezone)
}

/**
 * Get current date/time in user's timezone
 * @param {string} userTimezone - User's timezone
 * @returns {dayjs.Dayjs} Current date in user's timezone
 */
export const getCurrentDateInTimezone = (userTimezone = null) => {
  const tz = userTimezone || 'Asia/Ho_Chi_Minh'
  return dayjs().tz(tz)
}

/**
 * Convert date from one timezone to another
 * @param {string|Date|dayjs.Dayjs} date - Date to convert
 * @param {string} fromTimezone - Source timezone
 * @param {string} toTimezone - Target timezone
 * @returns {dayjs.Dayjs} Converted date
 */
export const convertTimezone = (date, fromTimezone, toTimezone) => {
  return dayjs(date).tz(fromTimezone).tz(toTimezone)
}
