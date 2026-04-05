import React from 'react'
import { Tooltip } from 'antd'
import { truncateText, shouldTruncate } from '../utils'

/**
 * Generic component to display truncated text with optional tooltip.
 * - If text is shorter than maxLength, shows full text without tooltip.
 * - If text is longer, shows truncated text with tooltip containing full text.
 * - If text is empty/null, shows fallback (default "-").
 */
const TruncatedTextWithTooltip = ({
  text,
  maxLength,
  placement = 'topLeft',
  textStyle,
  emptyText = '-',
  renderTooltipContent,
  tooltipProps,
  isJson = false
}) => {
  if (text == null || text === '') return emptyText

  let normalizedText = text

  if (isJson) {
    try {
      if (typeof text === 'string') {
        const parsed = JSON.parse(text)
        normalizedText = JSON.stringify(parsed, null, 2)
      } else if (typeof text === 'object') {
        normalizedText = JSON.stringify(text, null, 2)
      } else {
        normalizedText = String(text)
      }
    } catch (_error) {
      normalizedText = typeof text === 'string' ? text : String(text)
    }
  } else if (typeof text !== 'string') {
    normalizedText = String(text)
  }

  const truncated = truncateText(normalizedText, maxLength)
  const needsTooltip = shouldTruncate(normalizedText, maxLength)

  if (!needsTooltip) {
    return <span style={textStyle}>{normalizedText}</span>
  }

  const tooltipTitle = renderTooltipContent ? renderTooltipContent(normalizedText) : normalizedText

  return (
    <Tooltip title={tooltipTitle} placement={placement} {...tooltipProps}>
      <span style={{ cursor: 'help', ...textStyle }}>{truncated}</span>
    </Tooltip>
  )
}

export default TruncatedTextWithTooltip
