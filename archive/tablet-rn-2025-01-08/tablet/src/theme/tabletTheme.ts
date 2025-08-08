/**
 * SalonX Tablet Theme Configuration
 * iPad-optimized Material Design 3 theme with Japanese salon styling
 */

import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper'
import { scale, verticalScale, moderateScale } from 'react-native-size-matters'

/**
 * Tablet-optimized spacing scale
 * Larger touch targets for salon gloved hands
 */
const tabletSpacing = {
  xs: scale(4),
  sm: scale(8),
  md: scale(16),
  lg: scale(24),
  xl: scale(32),
  xxl: scale(48)
} as const

/**
 * SalonX Brand Colors
 * High contrast for salon environment with bright lighting
 */
const salonColors = {
  // Primary salon green - professional and calming
  primary: '#2E7D32',
  primaryContainer: '#E8F5E8',
  onPrimary: '#FFFFFF',
  onPrimaryContainer: '#1B5E20',
  
  // Secondary accent orange - highlights and CTAs
  secondary: '#FF6F00',
  secondaryContainer: '#FFE0B2',
  onSecondary: '#FFFFFF',
  onSecondaryContainer: '#E65100',
  
  // High contrast text for readability
  onSurface: '#1A1A1A',
  onSurfaceVariant: '#424242',
  
  // Clean surfaces for salon environment
  surface: '#FAFAFA',
  surfaceVariant: '#F5F5F5',
  
  // Error states for critical salon operations
  error: '#D32F2F',
  onError: '#FFFFFF',
  errorContainer: '#FFEBEE',
  onErrorContainer: '#B71C1C',
  
  // Success states for completed transactions
  success: '#388E3C',
  onSuccess: '#FFFFFF',
  successContainer: '#E8F5E8',
  onSuccessContainer: '#1B5E20',
  
  // Warning states for alerts
  warning: '#F57C00',
  onWarning: '#FFFFFF',
  warningContainer: '#FFF3E0',
  onWarningContainer: '#E65100'
} as const

/**
 * Tablet-optimized typography
 * Larger fonts for iPad viewing distances and touch interaction
 */
const tabletFonts = {
  // Display text - large headings
  displayLarge: {
    fontFamily: 'System',
    fontSize: moderateScale(36),
    fontWeight: '700' as const,
    lineHeight: moderateScale(44)
  },
  displayMedium: {
    fontFamily: 'System',
    fontSize: moderateScale(32),
    fontWeight: '600' as const,
    lineHeight: moderateScale(40)
  },
  
  // Headlines - section headers
  headlineLarge: {
    fontFamily: 'System',
    fontSize: moderateScale(28),
    fontWeight: '600' as const,
    lineHeight: moderateScale(36)
  },
  headlineMedium: {
    fontFamily: 'System',
    fontSize: moderateScale(24),
    fontWeight: '600' as const,
    lineHeight: moderateScale(32)
  },
  
  // Titles - card headers, screen titles
  titleLarge: {
    fontFamily: 'System',
    fontSize: moderateScale(22),
    fontWeight: '600' as const,
    lineHeight: moderateScale(28)
  },
  titleMedium: {
    fontFamily: 'System',
    fontSize: moderateScale(18),
    fontWeight: '500' as const,
    lineHeight: moderateScale(24)
  },
  
  // Body text - main content
  bodyLarge: {
    fontFamily: 'System',
    fontSize: moderateScale(16),
    fontWeight: '400' as const,
    lineHeight: moderateScale(24)
  },
  bodyMedium: {
    fontFamily: 'System',
    fontSize: moderateScale(14),
    fontWeight: '400' as const,
    lineHeight: moderateScale(20)
  },
  
  // Labels - buttons, form labels
  labelLarge: {
    fontFamily: 'System',
    fontSize: moderateScale(14),
    fontWeight: '500' as const,
    lineHeight: moderateScale(20)
  },
  labelMedium: {
    fontFamily: 'System',
    fontSize: moderateScale(12),
    fontWeight: '500' as const,
    lineHeight: moderateScale(16)
  }
} as const

/**
 * SalonX Light Theme (Primary)
 * Optimized for bright salon environments
 */
export const SalonXTabletTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    ...salonColors
  },
  fonts: {
    ...MD3LightTheme.fonts,
    ...tabletFonts
  },
  spacing: tabletSpacing,
  // Custom salon-specific properties
  salon: {
    spacing: tabletSpacing,
    touchTarget: {
      minimum: moderateScale(44), // 44px minimum touch target
      preferred: moderateScale(56), // Preferred button height
      large: moderateScale(64) // Large action buttons
    },
    borderRadius: {
      small: moderateScale(4),
      medium: moderateScale(8),
      large: moderateScale(12),
      xl: moderateScale(16)
    },
    elevation: {
      card: 2,
      modal: 8,
      fab: 6,
      navigation: 4
    }
  }
} as const

/**
 * SalonX Dark Theme (Optional)
 * For low-light salon environments or staff preference
 */
export const SalonXDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#4CAF50',
    primaryContainer: '#2E7D32',
    secondary: '#FFB74D',
    secondaryContainer: '#FF8F00',
    surface: '#121212',
    onSurface: '#FFFFFF',
    background: '#000000'
  },
  fonts: tabletFonts,
  spacing: tabletSpacing,
  salon: {
    spacing: tabletSpacing,
    touchTarget: {
      minimum: moderateScale(44),
      preferred: moderateScale(56),
      large: moderateScale(64)
    },
    borderRadius: {
      small: moderateScale(4),
      medium: moderateScale(8),
      large: moderateScale(12),
      xl: moderateScale(16)
    },
    elevation: {
      card: 2,
      modal: 8,
      fab: 6,
      navigation: 4
    }
  }
} as const

/**
 * Theme type for TypeScript intellisense
 */
export type SalonXTheme = typeof SalonXTabletTheme

/**
 * Default export for provider usage
 */
export default SalonXTabletTheme