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
export { supabase, createQuery, authService, connectionMonitor } from './client';
export { mapDatabaseError } from './client';
// Real-time subscriptions
export { RealtimeService } from './realtime';
// API service layer
export { ClientService, AppointmentService, ServiceCatalogService, TransactionService, InventoryService } from './services';
// Error handling
export { ErrorHandler, OfflineQueue } from './offline';
