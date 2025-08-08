/**
 * SalonX Tablet Hooks
 *
 * Custom React hooks for the tablet app:
 * - Dashboard data management with React Query
 * - Real-time appointment synchronization
 * - Performance optimization and monitoring
 * - Structured logging and analytics
 * - Tablet-specific layout and UI patterns
 */

// Dashboard data hooks
export {
  useDashboardData,
  useSalonMetrics,
  useNotifications,
  useStaffMembers,
  useServices,
  useInventoryItems,
  usePerformanceMetrics,
  useRealtimeDashboardUpdates,
  useAcknowledgeNotification,
  useUpdateStaffStatus,
  usePrefetchDashboardData,
  useClearDashboardCache,
  dashboardQueryKeys,
} from "./useDashboardData";

// Real-time appointment hooks
export {
  useRealtimeAppointments,
  useRealtimeCalendar,
  useRealtimeAppointmentMetrics,
  appointmentQueryKeys,
} from "./useRealtimeAppointments";

// Performance hooks
export {
  usePOSPerformance,
  usePerformanceMetrics as usePOSMetrics,
  useMemoryMonitoring,
  useBenchmarkResults,
} from "./usePOSPerformance";

export {
  usePerformanceOptimization,
  useRenderOptimization,
  useMemoryOptimization,
  useNetworkOptimization,
} from "./usePerformanceOptimization";

// Logging and analytics
export {
  useStructuredLogging,
  useLogContext,
  usePerformanceLogging,
  useErrorLogging,
} from "./useStructuredLogging";

// UI and layout hooks
export {
  useTabletLayout,
  useResponsiveLayout,
  useKeyboardAvoidance,
  useTabletOrientation,
} from "./useTabletLayout";

// Client management hooks
export {
  useClientsWithStats,
  useInfiniteClients,
  useSearchClients,
  useClientProfile,
  useClientNotes,
  useClientPhotos,
  useServiceHistory,
  useCreateClient,
  useAddClientNote,
  useUploadClientPhoto,
  useUpdateClientPreferences,
  usePrefetchClient,
  useBulkClientOperations,
  useClientAnalytics,
  useClientSearchSuggestions,
  clientQueryKeys,
} from "./useClients";

// Staff management hooks
export { default as useStaffManagement } from "./useStaffManagement";

// POS appointments hooks
export { default as usePOSAppointments } from "./usePOSAppointments";

// Type exports for convenience
export type {
  RealtimeAppointmentConfig,
  ConnectionState,
  OptimisticUpdate,
} from "./useRealtimeAppointments";

// Service exports for direct access
export { RealtimeConflictService } from "../services/RealtimeConflictService";
export type {
  ConflictDetectionResult,
  ConflictNotification,
  OfflineConflictOperation,
} from "../services/RealtimeConflictService";
