import { useState, useEffect } from 'react'
import { BREAKPOINTS, isMobile, isTablet, isDesktop, getScreenSize } from '../utils/breakpoints'

/**
 * Custom hook để detect và track breakpoints
 *
 * @example
 * ```jsx
 * import { useBreakpoint } from '@/hooks/useBreakpoint'
 *
 * function MyComponent() {
 *   const { isMobile, isTablet, isDesktop, screenSize, width } = useBreakpoint()
 *
 *   return (
 *     <div>
 *       {isMobile && <MobileView />}
 *       {isTablet && <TableView />}
 *       {isDesktop && <DesktopView />}
 *       <p>Current screen: {screenSize} ({width}px)</p>
 *     </div>
 *   )
 * }
 * ```
 *
 * @returns {Object} Breakpoint state và helper functions
 * @returns {number} width - Current window width
 * @returns {string} screenSize - 'mobile' | 'tablet' | 'desktop'
 * @returns {boolean} isMobile - true if width < 768px
 * @returns {boolean} isTablet - true if 768px <= width < 1024px
 * @returns {boolean} isDesktop - true if width >= 1024px
 * @returns {Object} breakpoints - BREAKPOINTS constants
 */
export const useBreakpoint = () => {
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024)
  const [screenSize, setScreenSize] = useState('desktop')

  useEffect(() => {
    const handleResize = () => {
      const newWidth = window.innerWidth
      setWidth(newWidth)
      setScreenSize(getScreenSize(newWidth))
    }

    // Set initial value
    handleResize()

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return {
    width,
    screenSize,
    isMobile: isMobile(width),
    isTablet: isTablet(width),
    isDesktop: isDesktop(width),
    breakpoints: BREAKPOINTS
  }
}
