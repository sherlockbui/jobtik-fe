/**
 * Breakpoints configuration
 * Match với tailwind.config.js
 *
 * @example
 * import { BREAKPOINTS, isMobile, useBreakpoint } from '@/utils/breakpoints'
 *
 * // Sử dụng constants
 * const width = window.innerWidth
 * if (isMobile(width)) {
 *   // Mobile logic
 * }
 *
 * // Sử dụng hook trong component
 * const { isMobile, isTablet, isDesktop } = useBreakpoint()
 */
export const BREAKPOINTS = {
  sm: 375, // Small devices (mobile)
  md: 768, // Medium devices (tablet)
  lg: 1024 // Large devices (desktop)
}

/**
 * Helper functions để check breakpoints
 * @param {number} width - Window width
 */
export const isMobile = width => width < BREAKPOINTS.md
export const isTablet = width => width >= BREAKPOINTS.md && width < BREAKPOINTS.lg
export const isDesktop = width => width >= BREAKPOINTS.lg

/**
 * Get current screen size category
 * @param {number} width - Window width
 * @returns {'mobile' | 'tablet' | 'desktop'}
 */
export const getScreenSize = width => {
  if (width < BREAKPOINTS.md) return 'mobile'
  if (width < BREAKPOINTS.lg) return 'tablet'
  return 'desktop'
}
