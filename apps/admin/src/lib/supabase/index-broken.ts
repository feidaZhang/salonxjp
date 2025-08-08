/**
 * Supabase Configuration Index
 * SalonX Admin Portal - Multi-Tenant Architecture
 * 
 * Centralized exports for all Supabase functionality
 * Provides convenient imports for the entire application
 */

// Client-side Supabase access
export {
  createClient,
  supabase,
  createTenantQuery,
  createTenantSubscription,
  performOptimisticUpdate,
  checkConnectionHealth
} from './client'
// Server-side Supabase access
export {
  createClient as createServerClient,
  createServiceClient,
  getCurrentUser,
  validateTenantAccess,
  createServerQuery,
  createServiceQuery
} from './server'
// Authentication and user management
export {
  AuthProvider,
  useAuth,
  useRequireAuth
} from './auth'
// Middleware utilities
export {
  updateSession
} from './middleware'
// Type exports for convenience
export type {
  Database,
  Account,
  Salon,
  User,
  Client,
  Service,
  Appointment,
  Transaction,
  UserProfile
} from '@salonx/shared-types'
import { useAuth, useRequireAuth } from './auth'
import { supabase, createTenantQuery } from './client'
/**
 * Quick setup helper for new components
 * Provides commonly needed Supabase utilities
 */
export const supabaseKit = {
  // Client-side
  client: supabaseClient,
  createQuery: createQuery,
  
  // Authentication
  useAuth: useAuthHook,
  useRequireAuth: useRequireAuthHook,
  
  // Development
  isAuthBypassEnabled: () => process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true'
} as const