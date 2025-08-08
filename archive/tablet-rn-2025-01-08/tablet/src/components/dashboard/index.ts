/**
 * Dashboard Components Export Index
 * SalonX Tablet POS - Professional Dashboard Implementation
 */

// Main dashboard components
export { default as DashboardMetrics } from './DashboardMetrics'

// Quick actions component  
export { default as QuickActions } from './QuickActions'

// Real-time components
export { default as RealtimeNotifications } from './RealtimeNotifications'

// Layout and responsive components
export { default as ResponsiveDashboardLayout } from './ResponsiveDashboardLayout'
export { 
  ResponsiveMetricsGrid,
  ResponsiveNotificationsList,
  ResponsiveAppointmentCard,
  ResponsiveSection,
  ResponsiveFAB
} from './ResponsiveDashboardLayout'

// Performance monitoring (development only)
export { default as PerformanceMonitor } from './PerformanceMonitor'
export { 
  withPerformanceOptimization,
  PerformanceUtils 
} from './PerformanceMonitor'