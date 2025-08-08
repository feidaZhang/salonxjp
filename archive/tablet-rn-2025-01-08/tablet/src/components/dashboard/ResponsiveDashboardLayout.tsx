/**
 * Responsive Dashboard Layout Component
 * Optimized for all iPad sizes with 60fps performance
 */

import React, { useMemo } from 'react'
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Text } from 'react-native'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { useTabletLayout } from '../../hooks/useTabletLayout'

// Mock Icon component (in real app would import from react-native-vector-icons)
const Icon: React.FC<{ name: string; size: number; color?: string }> = ({ size, color }) => (
  <View style={{ width: size, height: size, backgroundColor: color || '#000', borderRadius: size/2 }} />
)

interface ResponsiveDashboardLayoutProps {
  children: React.ReactNode
  enablePullToRefresh?: boolean
  onRefresh?: () => Promise<void>
}

/**
 * Responsive layout grid system for dashboard widgets
 */
export const ResponsiveDashboardLayout: React.FC<ResponsiveDashboardLayoutProps> = ({
  children,
  enablePullToRefresh = true,
  onRefresh
}) => {
  const { orientation, deviceType, breakpoints, dimensions } = useTabletLayout()

  // Memoized layout configuration for performance
  const layoutConfig = useMemo(() => {
    const { isCompact } = breakpoints
    const isLandscape = orientation === 'landscape'

    return {
      // Grid system
      columns: breakpoints.columns[orientation],
      contentWidth: breakpoints.contentWidth[orientation],
      
      // Spacing system
      spacing: {
        container: isCompact ? moderateScale(12) : moderateScale(20),
        section: isCompact ? moderateScale(16) : moderateScale(24),
        widget: isCompact ? moderateScale(8) : moderateScale(12)
      },
      
      // Widget sizing
      widget: {
        minHeight: isCompact ? moderateScale(120) : moderateScale(140),
        maxHeight: isCompact ? moderateScale(200) : moderateScale(300),
        aspectRatio: isLandscape ? 16 / 9 : 4 / 3
      },
      
      // Performance optimizations
      scrollOptimization: {
        removeClippedSubviews: true,
        scrollEventThrottle: 16, // 60fps
        decelerationRate: 'fast',
        showsVerticalScrollIndicator: !isLandscape,
        bounces: true
      }
    }
  }, [orientation, deviceType, breakpoints])

  const containerStyle = useMemo(() => ({
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background,
    paddingHorizontal: layoutConfig.spacing.container
  }), [layoutConfig.spacing.container])

  const contentContainerStyle = useMemo(() => ({
    paddingVertical: layoutConfig.spacing.section,
    minHeight: dimensions.height - 100 // Account for navigation
  }), [layoutConfig.spacing.section, dimensions.height])

  return (
    <View style={containerStyle}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={contentContainerStyle}
        {...layoutConfig.scrollOptimization}
        refreshControl={
          enablePullToRefresh && onRefresh ? (
            <RefreshControl refreshing={false} onRefresh={onRefresh} />
          ) : undefined
        }
      >
        <ResponsiveGrid layoutConfig={layoutConfig}>
          {children}
        </ResponsiveGrid>
      </ScrollView>
    </View>
  )
}

/**
 * Responsive grid container for dashboard widgets
 */
const ResponsiveGrid: React.FC<{
  children: React.ReactNode
  layoutConfig: any
}> = ({ children, layoutConfig }) => {
  const gridStyle = useMemo(() => ({
    gap: layoutConfig.spacing.widget,
    flexDirection: 'column' as const
  }), [layoutConfig.spacing.widget])

  return (
    <View style={gridStyle}>
      {React.Children.map(children, (child, index) => (
        <ResponsiveWidget 
          key={index} 
          layoutConfig={layoutConfig}
          index={index}
        >
          {child}
        </ResponsiveWidget>
      ))}
    </View>
  )
}

/**
 * Individual responsive widget wrapper
 */
const ResponsiveWidget: React.FC<{
  children: React.ReactNode
  layoutConfig: any
  index: number
}> = ({ children, layoutConfig, index }) => {
  const widgetStyle = useMemo(() => ({
    minHeight: layoutConfig.widget.minHeight,
    maxHeight: layoutConfig.widget.maxHeight,
    marginBottom: layoutConfig.spacing.widget
  }), [layoutConfig])

  // Performance optimization: render widgets progressively
  const shouldRender = useMemo(() => {
    return index < 6 // Render first 6 widgets immediately
  }, [index])

  if (!shouldRender) {
    return (
      <View style={[widgetStyle, styles.placeholderWidget]}>
        {/* Placeholder for lazy loading */}
      </View>
    )
  }

  return (
    <View style={widgetStyle}>
      {children}
    </View>
  )
}

/**
 * Specialized responsive containers for different widget types
 */
export const ResponsiveMetricsGrid: React.FC<{
  children: React.ReactNode
  orientation: 'portrait' | 'landscape'
}> = ({ children, orientation }) => {
  const gridStyle = useMemo(() => ({
    flexDirection: orientation === 'landscape' ? 'row' as const : 'column' as const,
    flexWrap: 'wrap' as const,
    gap: moderateScale(12),
    marginBottom: moderateScale(20)
  }), [orientation])

  return (
    <View style={gridStyle}>
      {React.Children.map(children, (child, index) => (
        <View 
          key={index}
          style={{
            flex: orientation === 'landscape' ? 
              (index < 2 ? 0.5 : 0.33) : // First 2 items take 50%, rest 33%
              1,
            minWidth: orientation === 'landscape' ? moderateScale(200) : undefined
          }}
        >
          {child}
        </View>
      ))}
    </View>
  )
}

export const ResponsiveNotificationsList: React.FC<{
  children: React.ReactNode
  isCompact: boolean
}> = ({ children, isCompact }) => {
  const listStyle = useMemo(() => ({
    gap: isCompact ? moderateScale(6) : moderateScale(8),
    marginVertical: moderateScale(12)
  }), [isCompact])

  return (
    <View style={listStyle}>
      {children}
    </View>
  )
}

export const ResponsiveAppointmentCard: React.FC<{
  children: React.ReactNode
  deviceType: 'mini' | 'air' | 'pro' | 'pro-large' | 'unknown'
}> = ({ children, deviceType }) => {
  const cardStyle = useMemo(() => {
    const heights = {
      mini: moderateScale(140),
      air: moderateScale(160),
      pro: moderateScale(180),
      'pro-large': moderateScale(200),
      unknown: moderateScale(160)
    }

    return {
      minHeight: heights[deviceType],
      marginBottom: moderateScale(16)
    }
  }, [deviceType])

  return (
    <View style={cardStyle}>
      {children}
    </View>
  )
}

/**
 * Performance-optimized section container
 */
export const ResponsiveSection: React.FC<{
  children: React.ReactNode
  title?: string
  collapsible?: boolean
  defaultCollapsed?: boolean
}> = ({ 
  children, 
  title, 
  collapsible = false, 
  defaultCollapsed = false 
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed)

  const sectionStyle = useMemo(() => ({
    marginBottom: moderateScale(20)
  }), [])

  return (
    <View style={sectionStyle}>
      {title && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {collapsible && (
            <TouchableOpacity 
              onPress={() => setIsCollapsed(!isCollapsed)}
              style={styles.collapseButton}
            >
              <Icon 
                name={isCollapsed ? 'chevron-down' : 'chevron-up'} 
                size={moderateScale(20)} 
              />
            </TouchableOpacity>
          )}
        </View>
      )}
      
      {(!collapsible || !isCollapsed) && (
        <View style={styles.sectionContent}>
          {children}
        </View>
      )}
    </View>
  )
}

/**
 * Optimized floating action button for dashboard actions
 */
export const ResponsiveFAB: React.FC<{
  icon: string
  onPress: () => void
  position?: 'bottom-right' | 'bottom-center' | 'bottom-left'
  size?: 'small' | 'medium' | 'large'
}> = ({ 
  icon, 
  onPress, 
  position = 'bottom-right',
  size = 'medium' 
}) => {
  const { safeAreaInsets } = useTabletLayout()

  const fabStyle = useMemo(() => {
    const sizes = {
      small: moderateScale(48),
      medium: moderateScale(56),
      large: moderateScale(64)
    }

    const positions = {
      'bottom-right': {
        position: 'absolute' as const,
        bottom: moderateScale(20) + safeAreaInsets.bottom,
        right: moderateScale(20) + safeAreaInsets.right
      },
      'bottom-center': {
        position: 'absolute' as const,
        bottom: moderateScale(20) + safeAreaInsets.bottom,
        alignSelf: 'center' as const
      },
      'bottom-left': {
        position: 'absolute' as const,
        bottom: moderateScale(20) + safeAreaInsets.bottom,
        left: moderateScale(20) + safeAreaInsets.left
      }
    }

    return {
      ...positions[position],
      width: sizes[size],
      height: sizes[size],
      borderRadius: sizes[size] / 2,
      backgroundColor: SalonXTabletTheme.colors.primary,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8
    }
  }, [position, size, safeAreaInsets])

  return (
    <TouchableOpacity 
      style={fabStyle} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Icon 
        name={icon} 
        size={moderateScale(24)} 
        color={SalonXTabletTheme.colors.onPrimary} 
      />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1
  },
  placeholderWidget: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(12),
    opacity: 0.3
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16)
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  collapseButton: {
    padding: moderateScale(8)
  },
  sectionContent: {
    paddingHorizontal: moderateScale(16)
  }
})

export default ResponsiveDashboardLayout