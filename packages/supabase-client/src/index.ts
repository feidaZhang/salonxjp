/**
 * SalonX Tablet Supabase Client Package
 * ====================================
 * 
 * Complete Supabase integration for React Native tablet app
 * Includes authentication, real-time subscriptions, and offline support
 * 
 * Features:
 * - Multi-tenant RLS integration
 * - React Native AsyncStorage persistence
 * - Japanese error messages
 * - Performance optimizations
 * - Offline sync queue
 */

// Core client configurations
export { supabase, createQuery, authService, connectionMonitor } from './client'
export { mapDatabaseError } from './client'

// Authentication system
export type { AuthState, ConnectionStatus } from './client'

// Real-time subscriptions
export { RealtimeService } from './realtime'

// API service layer
export { 
  ClientService,
  AppointmentService,
  ServiceCatalogService,
  TransactionService,
  InventoryService
} from './services'

// Error handling
export { ErrorHandler, OfflineQueue } from './offline'

// Type exports from shared types
export type { 
  Database,
  BusinessClient,
  BusinessAppointment,
  BusinessService,
  BusinessTransaction,
  BusinessUser,
  ApiError,
  DatabaseError,
  ClientFormInput,
  AppointmentFormInput,
  TransactionFormInput
} from '@salonx/shared-types'