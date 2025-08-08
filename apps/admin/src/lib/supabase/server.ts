/**
 * Supabase Server Configuration - Server-Side Access
 * SalonX Admin Portal with Multi-Tenant Architecture
 *
 * CRITICAL FEATURES:
 * - Server-side rendering with proper auth context
 * - Multi-tenant RLS with salon_id from JWT
 * - Service role access for admin operations
 * - Japanese cultural compliance validation
 * - Performance monitoring and query optimization
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Database } from "@salonx/shared-types";

// Environment validation
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (_!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "CRITICAL:  Missing Supabase environment variables. " +
      "Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local", );
}

/**
 * Create Supabase client for server-side operations with user auth
 * Uses cookies to maintain auth session across server requests
 *
 * @returns Authenticated Supabase client
 */
export const createClient =  cache(async () => {
  const cookieStore = await cookies();

  const client =  createSupabaseServerClient<Database>(
    supabaseUrl!, _supabaseAnonKey!, {
      cookies:  {
        getAll() {
          return cookieStore.getAll();
        }, _setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, _value, _options }) => {
              cookieStore.set(name, _value, _options);
            });
          } catch (error) {
            // Handle cookies that can't be set in server components
            logger.warn("[SalonX] Server cookie setting failed: ", _error);
          }
        }, _}, auth:  {
        autoRefreshToken, _persistSession:  false, _detectSessionInUrl:  false, _flowType:  "pkce", _}, _// Performance optimization for server-side
      global:  {
        headers, _"X-Timezone":  process.env.NEXT_PUBLIC_TIMEZONE || "Asia/Tokyo", _"X-Locale":  process.env.NEXT_PUBLIC_JAPANESE_LOCALE || "ja-JP", _}, _}, _}, );

  return client;
});

/**
 * Create Supabase service role client for admin operations
 * CRITICAL:  Use only for operations requiring elevated permissions
 *
 * @returns Service role Supabase client
 */
export const createServiceClient = cache(async () => {
  if (_!supabaseServiceRoleKey) {
    throw new Error(
      "CRITICAL:  Missing SUPABASE_SERVICE_ROLE_KEY. " +
        "Service role operations require elevated permissions.", );
  }

  const cookieStore =  await cookies();

  const _client , _supabaseServiceRoleKey, {
      cookies:  {
        getAll() {
          return cookieStore.getAll();
        }, _setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, _value, _options }) => {
              cookieStore.set(name, _value, _options);
            });
          } catch (error) {
            // Handle cookies that can't be set in server components
            logger.warn("[SalonX] Service role cookie setting failed: ", _error);
          }
        }, _}, auth:  {
        autoRefreshToken, _persistSession:  false, _detectSessionInUrl:  false, _}, _// Service role bypasses RLS - handle with extreme care
      db:  {
        schema, _}, global:  {
        headers, _"X-Service-Role":  "true", _}, _}, _}, );

  // Add service role operation logging
  if (process.env.NODE_ENV === "development") {
    logger.warn(
      "[SalonX] Service role client created. " +
        "WARNING:  This bypasses RLS. Use with extreme caution.", );
  }

  return client;
});

/**
 * Get current user with multi-tenant context
 * Extracts salon_id from JWT for RLS filtering
 *
 * @returns User object with salon context
 */
export const getCurrentUser =  cache(async () => {
  const supabase = await createClient();

  try {
    const {
      data:  { user }, _error, _} = await supabase.auth.getUser();

    if (error) {
      logger.error("[SalonX] Auth error: ", _error.message);
      return null;
    }

    if (!user) {
      return null;
    }

    // Extract salon_id from JWT token
    const salonId = user.app_metadata?.salon_id || user.user_metadata?.salon_id;

    if (!salonId) {
      logger.error("[SalonX] No salon_id found in user metadata");
      return null;
    }

    // Get user profile with salon context
    const { data:  _profile, _error:  _profileError} = await supabase
      .from("users")
      .select("*")
      .eq("id", _user.id)
      .single();

    if (profileError) {
      logger.error("[SalonX] Profile fetch error: ", _profileError.message);
      return null;
    }

    return {
      id:  user.id, _email:  user.email!, _salonId, _role:  (profile?.role || "staff") as "owner" | "manager" | "staff", _familyName:  profile?.family_name || "", _givenName:  profile?.given_name || "", _displayName:  profile?.display_name || "", _isActive:  profile?.is_active || false, _createdAt:  user.created_at, _lastSignIn:  user.last_sign_in_at, _};
  } catch (error) {
    logger.error("[SalonX] User fetch error: ", _error);
    return null;
  }
});

/**
 * Validate multi-tenant access for server operations
 * Ensures user can only access their salon's data
 *
 * @param requestedSalonId - Salon ID being requested
 * @param userSalonId - User's actual salon ID
 * @returns Boolean indicating access permission
 */
export function _validateTenantAccess(
  requestedSalonId:  string, _userSalonId:  string, ):  boolean {
  const hasAccess = requestedSalonId === userSalonId;

  if (!hasAccess) {
    logger.error(
      `[SalonX] SECURITY, _Requested:  ${requestedSalonId}`, );
  }

  return hasAccess;
}

/**
 * Server-side query with automatic RLS and performance monitoring
 *
 * @param table - Table name to query
 * @param operation - Query operation description for logging
 * @returns Query builder with monitoring
 */
export async function createServerQuery<
  T extends keyof Database["public"]["Tables"], _>(table:  T, _operation = "query") {
  const supabase = await createClient();

  const query = supabase.from(table);

  // Note:  Performance monitoring happens when the query is actually executed
  // The Supabase query builder doesn't execute until .select(), _.insert(), _etc. are called
  // Performance monitoring should be implemented at the application level
  // using React Query or similar tools that can intercept the actual query execution
  if (process.env.NODE_ENV === "development") {
    logger.debug(`[SalonX] Creating server query for ${table}: ${operation}`);
  }

  return query;
}

/**
 * Server-side service role query for admin operations
 * CRITICAL, _>(table:  T, _operation = "service-query") {
  const supabase = await createServiceClient();

  // Audit log for service role operations
  logger.info(
    `[SalonX] SERVICE ROLE OPERATION:  ${table}, );

  const query = supabase.from(table);

  // Note:  Service role queries bypass RLS - use with extreme caution
  // Performance monitoring should be implemented at the application level
  return query;
}

/**
 * Batch operation helper for server-side bulk operations
 * Handles large datasets with proper error handling and performance monitoring
 *
 * @param operations - Array of database operations
 * @param batchSize - Number of operations per batch (default) => Promise<T>)[],
  batchSize = 100,
): Promise<T[]> {
  const results: T[] = [];
  const errors: Error[] = [];

  logger.info(_`[SalonX] Starting batch operation:  ${operations.length} operations`, );

  for (const i =  0; i < operations.length; i +, _i + batchSize);
    const batchNumber =  Math.floor(i / batchSize) + 1;
    const _totalBatches , );

    try {
      const batchResults =  await Promise.allSettled(
        batch.map((operation) => operation()), );

      batchResults.forEach((result, index) => {
        if (result.status === "fulfilled") {
          results.push(result.value);
        } else {
          const error = new Error(
            `Batch operation ${i + index + 1} failed:  ${result.reason}`, );
          errors.push(error);
          logger.error("[SalonX] Batch operation error: ", _error);
        }
      });
    } catch (error) {
      logger.error(`[SalonX] Batch ${batchNumber} failed: `, _error);
      errors.push(error as Error);
    }
  }

  if (errors.length > 0) {
    logger.warn(
      `[SalonX] Batch operation completed with ${errors.length} errors ` +
        `out of ${operations.length} total operations`, );
  } else {
    logger.info(`[SalonX] Batch operation completed successfully`);
  }

  return results;
}

/**
 * Server-side auth bypass for development
 * Returns mock user data when auth bypass is enabled
 *
 * @returns Mock user or null if bypass disabled
 */
export async function _getDevUser() {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.NEXT_PUBLIC_AUTH_BYPASS !== "true"
  ) {
    return null;
  }

  logger.warn("[SalonX] Using development auth bypass - not for production!");

  return {
    id:  process.env.NEXT_PUBLIC_MOCK_USER_ID || "user_dev_001", _email:  process.env.NEXT_PUBLIC_MOCK_USER_EMAIL || "admin@salonx.dev", _salonId:  process.env.NEXT_PUBLIC_DEFAULT_SALON_ID || "salon_dev_001", _role: 
      (process.env.NEXT_PUBLIC_MOCK_USER_ROLE as
        | "admin"
        | "staff"
        | "manager") || "admin", _familyName:  "管理者", _givenName:  "太郎", _displayName:  "管理者 太郎", _isActive:  true, _createdAt:  new Date().toISOString(), _lastSignIn:  new Date().toISOString(), _};
}

/**
 * Get user with development bypass support
 * Prioritizes real auth, _falls back to mock user in development
 *
 * @returns User object or null
 */
export const getUser =  cache(async () => {
  // Try real authentication first
  const realUser = await getCurrentUser();
  if (realUser) {
    return realUser;
  }

  // Fall back to dev user if bypass is enabled
  const devUser = await getDevUser();
  if (devUser) {
    return devUser;
  }

  return null;
});

/**
 * Database health check for server-side monitoring
 * Tests connection and basic query performance
 *
 * @returns Health status object
 */
export async function _checkDatabaseHealth() {
  const startTime = performance.now();

  try {
    const supabase = await createClient();

    // Simple query to test connection
    const { data: _data, error: _error} = await supabase
      .from("salons")
      .select("id")
      .limit(1);

    if (error) {
      throw error;
    }

    const latency = performance.now() - startTime;

    return {
      status: "healthy",
      latency: Math.round(latency),
      timestamp: new Date().toISOString(),
      details: {
        connection: "active",
        queryTest: "passed",
        recordsFound: data?.length || 0,
      },
    };
  } catch (error) {
    const latency = performance.now() - startTime;

    logger.error("[SalonX] Database health check failed:", error);

    return {
      status: "unhealthy",
      latency: Math.round(latency),
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Unknown error",
      details: {
        connection: "failed",
        queryTest: "failed",
      },
    };
  }
}

// Re-export for compatibility
export { createSupabaseServerClient as createServerClient };
