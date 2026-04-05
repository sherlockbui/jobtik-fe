/**
 * Currency formatting utilities
 * Uses user's currency preference from Redux store
 * Uses currency.js library for precise currency operations
 */

import currency from 'currency.js'

export const formatCurrency = (amount, currencyCode = null, options = {}) => {
  if (amount === null || amount === undefined || amount === '') {
    return '0'
  }

  // Use currency.js to handle the amount for precision
  let currencyAmount
  try {
    currencyAmount = currency(amount)
  } catch (_error) {
    // If currency.js fails, fallback to parseFloat
    const num = typeof amount === 'string' ? parseFloat(amount) : amount
    if (isNaN(num)) {
      return amount
    }
    currencyAmount = currency(num)
  }

  // Default to VND if currency is null
  const userCurrency = currencyCode || 'VND'
  // Use symbol from options if provided (from Redux), otherwise use default
  const symbol = options.symbol || '₫'

  const { showSymbol = true, maximumFractionDigits = userCurrency === 'VND' ? 0 : 2 } = options

  // Use currency.js format method only
  const formatted = currencyAmount.format({
    symbol: showSymbol ? symbol : '',
    decimal: '.',
    separator: ',',
    precision: maximumFractionDigits
  })

  // For VND, symbol goes after the number
  if (showSymbol && userCurrency === 'VND') {
    // Remove symbol from formatted string and add it after
    const withoutSymbol = currencyAmount.format({
      symbol: '',
      decimal: '.',
      separator: ',',
      precision: maximumFractionDigits
    })
    return `${withoutSymbol} ${symbol}`
  }

  return formatted
}

/**
 * Parse currency string to number
 * @param {string} currencyString - Formatted currency string
 * @returns {number} Parsed number
 */
export const parseCurrency = currencyString => {
  if (!currencyString) return 0
  // Use currency.js to parse the string
  try {
    const currencyValue = currency(currencyString)
    return currencyValue.value
  } catch (_error) {
    // Fallback parsing
    const cleaned = currencyString.toString().replace(/[^\d.-]/g, '')
    const parsed = parseFloat(cleaned)
    return isNaN(parsed) ? 0 : parsed
  }
}
