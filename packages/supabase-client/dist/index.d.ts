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
export { supabase, createQuery, authService, connectionMonitor } from './client';
export { mapDatabaseError } from './client';
export type { AuthState, ConnectionStatus } from './client';
export { RealtimeService } from './realtime';
export { ClientService, AppointmentService, ServiceCatalogService, TransactionService, InventoryService } from './services';
export { ErrorHandler, OfflineQueue } from './offline';
export type { Database, BusinessClient, BusinessAppointment, BusinessService, BusinessTransaction, BusinessUser, ApiError, DatabaseError, ClientFormInput, AppointmentFormInput, TransactionFormInput } from '@salonx/shared-types';
//# sourceMappingURL=index.d.ts.map