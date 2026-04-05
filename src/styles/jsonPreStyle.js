/**
 * Base style for JSON / code <pre> blocks.
 * Use this as a foundation and extend per-page when needed.
 */
export const jsonPreStyle = {
  fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, "source-code-pro", monospace',
  fontSize: '12px',
  lineHeight: '1.5',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  padding: '8px 12px',
  borderRadius: '4px'
}

/**
 * Inline JSON style for table cells (single-line / truncated content).
 */
export const jsonInlineStyle = {
  ...jsonPreStyle,
  padding: '4px 8px',
  display: 'block',
  maxWidth: '100%',
  overflow: 'hidden',
  maxHeight: '300px'
}

/**
 * JSON style for tooltip content (full-size, scrollable).
 */
export const jsonTooltipStyle = {
  ...jsonInlineStyle,
  maxWidth: '600px',
  maxHeight: '500px',
  overflow: 'auto',
  border: '1px solid #d9d9d9',
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
}
