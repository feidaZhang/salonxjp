/**
 * iPad Layout Optimization Hook
 * Handles device detection, orientation changes, and responsive layout
 */

import { useState, useEffect } from 'react'
import { Dimensions, Platform } from 'react-native'
import Orientation from 'react-native-orientation-locker'

/**
 * iPad device type detection
 */
export type iPadType = 'mini' | 'air' | 'pro' | 'pro-large' | 'unknown'

/**
 * Screen orientation
 */
export type ScreenOrientation = 'portrait' | 'landscape'

/**
 * Layout breakpoints for different iPad sizes
 */
export interface LayoutBreakpoints {
  columns: {
    portrait: number
    landscape: number
  }
  contentWidth: {
    portrait: number
    landscape: number
  }
  sidebarWidth: number
  isCompact: boolean
}

/**
 * Safe area insets for newer iPads with rounded corners
 */
export interface SafeAreaInsets {
  top: number
  bottom: number
  left: number
  right: number
}

/**
 * Main tablet layout hook return type
 */
export interface TabletLayoutInfo {
  orientation: ScreenOrientation
  deviceType: iPadType
  dimensions: {
    width: number
    height: number
  }
  safeAreaInsets: SafeAreaInsets
  breakpoints: LayoutBreakpoints
  isLandscape: boolean
  isPortrait: boolean
}

/**
 * Detect iPad variant based on screen dimensions
 */
const detectiPadType = (width: number, height: number): iPadType => {
  const screenWidth = Math.max(width, height) // Always use larger dimension
  
  // iPad device detection based on logical resolution
  if (screenWidth <= 1024) { // iPad Mini 8.3" (744 x 1133 logical)
    return 'mini'
  } else if (screenWidth <= 1180) { // iPad Air 10.9" (820 x 1180 logical)
    return 'air'
  } else if (screenWidth <= 1194) { // iPad Pro 11" (834 x 1194 logical)
    return 'pro'
  } else if (screenWidth <= 1366) { // iPad Pro 12.9" (1024 x 1366 logical)
    return 'pro-large'
  }
  
  return 'unknown'
}

/**
 * Get layout breakpoints based on device type and orientation
 */
const getLayoutBreakpoints = (
  deviceType: iPadType, 
  _orientation: ScreenOrientation
): LayoutBreakpoints => {
  const baseBreakpoints = {
    mini: {
      columns: { portrait: 2, landscape: 3 },
      contentWidth: { portrait: 600, landscape: 800 },
      sidebarWidth: 240,
      isCompact: true
    },
    air: {
      columns: { portrait: 3, landscape: 4 },
      contentWidth: { portrait: 700, landscape: 900 },
      sidebarWidth: 280,
      isCompact: false
    },
    pro: {
      columns: { portrait: 3, landscape: 5 },
      contentWidth: { portrait: 750, landscape: 1000 },
      sidebarWidth: 320,
      isCompact: false
    },
    'pro-large': {
      columns: { portrait: 4, landscape: 6 },
      contentWidth: { portrait: 900, landscape: 1200 },
      sidebarWidth: 360,
      isCompact: false
    },
    unknown: {
      columns: { portrait: 3, landscape: 4 },
      contentWidth: { portrait: 700, landscape: 900 },
      sidebarWidth: 280,
      isCompact: false
    }
  }
  
  return baseBreakpoints[deviceType]
}

/**
 * Calculate safe area insets for newer iPads
 */
const calculateSafeAreaInsets = (
  deviceType: iPadType,
  orientation: ScreenOrientation
): SafeAreaInsets => {
  // Only newer iPad Pros have safe areas due to rounded corners
  const hasRoundedCorners = deviceType === 'pro' || deviceType === 'pro-large'
  
  if (!hasRoundedCorners) {
    return { top: 0, bottom: 0, left: 0, right: 0 }
  }
  
  // Safe area values for iPad Pro models
  if (orientation === 'landscape') {
    return {
      top: 0,
      bottom: 0,
      left: 20, // Home indicator area
      right: 20
    }
  } else {
    return {
      top: 24, // Status bar area
      bottom: 20, // Home indicator area
      left: 0,
      right: 0
    }
  }
}

/**
 * Main tablet layout hook
 * Provides responsive layout information for iPad optimization
 */
export const useTabletLayout = (): TabletLayoutInfo => {
  const [orientation, _setOrientation] = useState<ScreenOrientation>('portrait')
  const [deviceType, _setDeviceType] = useState<iPadType>('air')
  const [dimensions, _setDimensions] = useState({ width: 0, height: 0 })
  
  useEffect(() => {
    // Initial layout calculation
    const updateLayout = () => {
      const { width, height } = Dimensions.get('window')
      
      // Determine orientation
      const currentOrientation: ScreenOrientation = width > height ? 'landscape' : 'portrait'
      
      // Detect device type
      const currentDeviceType = detectiPadType(width, height)
      
      setOrientation(currentOrientation)
      setDeviceType(currentDeviceType)
      setDimensions({ width, height })
    }
    
    // Set up orientation change listener
    const orientationSubscription = Dimensions.addEventListener('change', updateLayout)
    
    // Initial calculation
    updateLayout()
    
    // Cleanup
    return () => {
      orientationSubscription?.remove()
    }
  }, [])
  
  // Calculate derived values
  const safeAreaInsets = calculateSafeAreaInsets(deviceType, orientation)
  const breakpoints = getLayoutBreakpoints(deviceType, orientation)
  const isLandscape = orientation === 'landscape'
  const isPortrait = orientation === 'portrait'
  
  return {
    orientation,
    deviceType,
    dimensions,
    safeAreaInsets,
    breakpoints,
    isLandscape,
    isPortrait
  }
}

/**
 * Hook for getting optimal grid columns based on current layout
 */
export const useGridColumns = (): number => {
  const { breakpoints, orientation } = useTabletLayout()
  return breakpoints.columns[orientation]
}

/**
 * Hook for getting optimal content width based on current layout
 */
export const useContentWidth = (): number => {
  const { breakpoints, orientation } = useTabletLayout()
  return breakpoints.contentWidth[orientation]
}

/**
 * Hook for determining if current layout is compact (iPad Mini)
 */
export const useIsCompactLayout = (): boolean => {
  const { breakpoints } = useTabletLayout()
  return breakpoints.isCompact
}

/**
 * Hook for getting sidebar width based on current device
 */
export const useSidebarWidth = (): number => {
  const { breakpoints } = useTabletLayout()
  return breakpoints.sidebarWidth
}

/**
 * Orientation control utilities
 */
export const TabletOrientationUtils = {
  /**
   * Lock to portrait mode (for specific screens like checkout)
   */
  lockPortrait: () => {
    if (Platform.OS === 'ios') {
      Orientation.lockToPortrait()
    }
  },
  
  /**
   * Lock to landscape mode (for specific screens like dashboard)
   */
  lockLandscape: () => {
    if (Platform.OS === 'ios') {
      Orientation.lockToLandscape()
    }
  },
  
  /**
   * Allow all orientations (default for most screens)
   */
  unlockAll: () => {
    if (Platform.OS === 'ios') {
      Orientation.unlockAllOrientations()
    }
  },
  
  /**
   * Get current orientation without state
   */
  getCurrentOrientation: (): Promise<ScreenOrientation> => {
    return new Promise((resolve) => {
      Orientation.getOrientation((orientation) => {
        resolve(orientation.includes('LANDSCAPE') ? 'landscape' : 'portrait')
      })
    })
  }
}

export default useTabletLayout