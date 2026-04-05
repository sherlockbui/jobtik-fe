import { useSelector } from 'react-redux'

/**
 * Hook to get user settings (currency, timezone, language) from Redux store
 * @returns {object} User settings object with currency, timezone, and language
 */
export const useUserSettings = () => {
  const auth = useSelector(selector => selector.auth)
  const user = auth?.user

  return {
    currency: user?.currency || 'VND',
    timezone: user?.timezone || 'Asia/Ho_Chi_Minh',
    language: user?.language || 'vn',
    user
  }
}
