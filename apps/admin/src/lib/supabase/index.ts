/**
 * Supabase Configuration Index - Client-Side Only
 * SalonX Admin Portal - Multi-Tenant Architecture
 *
 * CRITICAL: This file only exports client-side Supabase functionality
 * Server-side functions should be imported directly from './server'
 */

// Client-side Supabase access only
export {
  createClient,
  _supabase as supabase,
  createTenantQuery,
  createTenantSubscription,
  performOptimisticUpdate,
  checkConnectionHealth,
} from "./client";

// Authentication and user management
export { AuthProvider, useAuth, useRequireAuth } from "./auth";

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
  UserProfile,
} from "@salonx/shared-types";

import { useAuth, useRequireAuth,  } from "./auth";
import { _supabase, createTenantQuery,  } from "./client";

/**
 * Quick setup helper for new components
 * Provides commonly needed Supabase utilities for client components
 */
export const supabaseKit = {
  // Client-side
  client: supabaseClient,
  createQuery: createQuery,

  // Authentication
  useAuth: useAuthHook,
  useRequireAuth: useRequireAuthHook,

  // Development
  isAuthBypassEnabled: () => process.env.NEXT_PUBLIC_AUTH_BYPASS === "true",
} as const;

// NOTE: Server-side functions are NOT exported from this index file
// Import them directly from './server' in server components only:
//
// // Server components only
// import { createServerClient, getCurrentUser } from '@/lib/supabase/server'
//
// // Client components use this index:
// import { _supabase, useAuth } from '@/lib/supabase'