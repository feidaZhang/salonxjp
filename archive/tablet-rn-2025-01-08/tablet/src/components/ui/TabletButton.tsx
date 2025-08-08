/**
 * Tablet-Optimized Button Component
 * Enhanced touch targets and sizing for iPad salon use
 */

import React, { useRef } from 'react'
import { Button, ButtonProps } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { StyleSheet, ViewStyle, Animated } from 'react-native'
import * as Haptics from 'expo-haptics'

/**
 * Button size variants optimized for tablet interaction
 */
export type TabletButtonSize = 'small' | 'medium' | 'large' | 'xl'

/**
 * Button style variants for different salon contexts
 */
export type TabletButtonVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'destructive' | 'outline'

interface TabletButtonProps extends Omit<ButtonProps, 'mode'> {
  /**
   * Button size - all sizes meet minimum 44px touch target
   */
  size?: TabletButtonSize
  
  /**
   * Visual style variant
   */
  variant?: TabletButtonVariant
  
  /**
   * Full width button (fills container)
   */
  fullWidth?: boolean
  
  /**
   * Loading state with spinner
   */
  loading?: boolean
  
  /**
   * Icon position (left or right of text)
   */
  iconPosition?: 'left' | 'right'
  
  /**
   * Enable haptic feedback on press
   */
  hapticFeedback?: boolean
  
  /**
   * Enable press animation
   */
  enableAnimation?: boolean
}

/**
 * Size configuration for tablet touch targets
 * All sizes meet or exceed 44px minimum for accessibility
 */
const sizeConfig: Record<TabletButtonSize, {
  height: number
  paddingHorizontal: number
  fontSize: number
  iconSize: number
}> = {
  small: {
    height: moderateScale(44), // Minimum touch target
    paddingHorizontal: moderateScale(16),
    fontSize: moderateScale(14),
    iconSize: moderateScale(16)
  },
  medium: {
    height: moderateScale(56), // Preferred touch target
    paddingHorizontal: moderateScale(24),
    fontSize: moderateScale(16),
    iconSize: moderateScale(18)
  },
  large: {
    height: moderateScale(64), // Large action buttons
    paddingHorizontal: moderateScale(32),
    fontSize: moderateScale(18),
    iconSize: moderateScale(20)
  },
  xl: {
    height: moderateScale(72), // Primary actions
    paddingHorizontal: moderateScale(40),
    fontSize: moderateScale(20),
    iconSize: moderateScale(24)
  }
}

/**
 * Variant to React Native Paper mode mapping
 */
const variantToMode: Record<TabletButtonVariant, ButtonProps['mode']> = {
  primary: 'contained',
  secondary: 'contained-tonal',
  success: 'contained',
  warning: 'contained',
  error: 'contained',
  destructive: 'contained',
  outline: 'outlined'
}

/**
 * Tablet-optimized button component
 * Ensures proper touch targets and salon-appropriate styling
 */
export const TabletButton: React.FC<TabletButtonProps> = ({
  size = 'medium',
  variant = 'primary',
  fullWidth = false,
  loading = false,
  iconPosition = 'left',
  hapticFeedback = true,
  enableAnimation = true,
  style,
  labelStyle,
  contentStyle,
  children,
  onPress,
  ...props
}) => {
  const config = sizeConfig[size]
  const mode = variantToMode[variant]
  
  // Animation values for 60fps performance
  const scaleAnim = useRef(new Animated.Value(1)).current
  const opacityAnim = useRef(new Animated.Value(1)).current
  
  // Optimized press handlers with haptic feedback
  const handlePressIn = () => {
    if (enableAnimation && !loading && !props.disabled) {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.96,
          duration: 100,
          useNativeDriver: true
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.7,
          duration: 100,
          useNativeDriver: true
        })
      ]).start()
    }
    
    if (hapticFeedback && !loading && !props.disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
  }
  
  const handlePressOut = () => {
    if (enableAnimation) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 300,
          friction: 10,
          useNativeDriver: true
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true
        })
      ]).start()
    }
  }
  
  const handlePress = (event: any) => {
    if (hapticFeedback && !loading && !props.disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    
    if (onPress && !loading && !props.disabled) {
      onPress(event)
    }
  }
  
  // Dynamic styles based on props
  const buttonStyle: ViewStyle = {
    minHeight: config.height,
    ...(fullWidth && { width: '100%' }),
    marginVertical: moderateScale(4) // Consistent spacing
  }
  
  const buttonContentStyle: ViewStyle = {
    height: config.height,
    paddingHorizontal: config.paddingHorizontal
  }
  
  const buttonLabelStyle = {
    fontSize: config.fontSize,
    lineHeight: config.fontSize * 1.4,
    fontWeight: '600' as const
  }
  
  // Get custom colors for variants
  const getButtonColors = () => {
    switch (variant) {
      case 'success':
        return {
          containerColor: '#388E3C',
          textColor: '#FFFFFF'
        }
      case 'warning':
        return {
          containerColor: '#F57C00',
          textColor: '#FFFFFF'
        }
      case 'error':
        return {
          containerColor: '#D32F2F',
          textColor: '#FFFFFF'
        }
      default:
        return undefined
    }
  }
  
  const customColors = getButtonColors()
  
  return (
    <Animated.View
      style={[
        {
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim
        }
      ]}
    >
      <Button
        mode={mode}
        loading={loading}
        icon={props.icon ? {
          source: props.icon,
          direction: iconPosition === 'right' ? 'rtl' : 'ltr'
        } : undefined}
        style={[
          styles.button,
          buttonStyle,
          style
        ]}
        contentStyle={[
          buttonContentStyle,
          contentStyle
        ]}
        labelStyle={[
          buttonLabelStyle,
          labelStyle
        ]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        {...(customColors && {
          buttonColor: customColors.containerColor,
          textColor: customColors.textColor
        })}
        {...props}
      >
        {children}
      </Button>
    </Animated.View>
  )
}

/**
 * Quick action button for common salon operations
 * Pre-configured with optimal settings
 */
export const QuickActionButton: React.FC<Omit<TabletButtonProps, 'size' | 'variant'> & {
  action: 'checkout' | 'appointment' | 'client' | 'service'
}> = ({ action, ...props }) => {
  const actionConfig = {
    checkout: {
      size: 'xl' as const,
      variant: 'success' as const,
      icon: 'credit-card'
    },
    appointment: {
      size: 'large' as const,
      variant: 'primary' as const,
      icon: 'calendar-plus'
    },
    client: {
      size: 'large' as const,
      variant: 'secondary' as const,
      icon: 'account-plus'
    },
    service: {
      size: 'medium' as const,
      variant: 'outline' as const,
      icon: 'scissors-cutting'
    }
  }
  
  const config = actionConfig[action]
  
  return (
    <TabletButton
      size={config.size}
      variant={config.variant}
      icon={config.icon}
      {...props}
    />
  )
}

/**
 * Floating Action Button optimized for tablet
 */
export const TabletFAB: React.FC<{
  icon: string
  onPress: () => void
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  variant?: 'primary' | 'secondary'
}> = ({
  icon,
  onPress,
  position = 'bottom-right',
  variant: _variant = 'primary'
}) => {
  const positionStyles = {
    'bottom-right': { bottom: moderateScale(24), right: moderateScale(24) },
    'bottom-left': { bottom: moderateScale(24), left: moderateScale(24) },
    'top-right': { top: moderateScale(24), right: moderateScale(24) },
    'top-left': { top: moderateScale(24), left: moderateScale(24) }
  }
  
  return (
    <Button
      mode="contained"
      icon={icon}
      onPress={onPress}
      style={[
        styles.fab,
        positionStyles[position]
      ]}
      contentStyle={styles.fabContent}
    />
  )
}

const styles = StyleSheet.create({
  button: {
    borderRadius: moderateScale(8),
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  fab: {
    position: 'absolute',
    width: moderateScale(64),
    height: moderateScale(64),
    borderRadius: moderateScale(32),
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8
  },
  fabContent: {
    width: moderateScale(64),
    height: moderateScale(64)
  }
})

export default TabletButton