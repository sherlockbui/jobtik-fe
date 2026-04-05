import { formatDateWithTimezone } from '../utils/timezone'
import { useUserSettings } from './useUserSettings'
import { DATETIME_FORMATS } from '../utils/constants'

/**
 * Hook to format date using user's timezone preference
 * @returns {function} Function to format date
 */
export const useFormatDate = () => {
  const { timezone } = useUserSettings()

  return (element, dateFormat = DATETIME_FORMATS.DEFAULT) => {
    return formatDateWithTimezone(element, dateFormat, timezone)
  }
}
