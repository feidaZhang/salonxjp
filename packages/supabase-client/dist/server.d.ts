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
import type { Database } from '@salonx/shared-types';
/**
 * Create Supabase client for server-side operations with user auth
 * Uses cookies to maintain auth session across server requests
 *
 * @returns Authenticated Supabase client
 */
export declare const createClient: () => Promise<import("@supabase/supabase-js").SupabaseClient<Database, "public", any>>;
/**
 * Create Supabase service role client for admin operations
 * CRITICAL: Use only for operations requiring elevated permissions
 *
 * @returns Service role Supabase client
 */
export declare const createServiceClient: () => Promise<import("@supabase/supabase-js").SupabaseClient<Database, "public", any>>;
/**
 * Get current user with multi-tenant context
 * Extracts salon_id from JWT for RLS filtering
 *
 * @returns User object with salon context
 */
export declare const getCurrentUser: () => Promise<{
    id: string;
    email: string;
    salonId: any;
    role: "owner" | "manager" | "staff";
    familyName: any;
    givenName: any;
    displayName: any;
    isActive: any;
    createdAt: string;
    lastSignIn: string | undefined;
} | null>;
/**
 * Validate multi-tenant access for server operations
 * Ensures user can only access their salon's data
 *
 * @param requestedSalonId - Salon ID being requested
 * @param userSalonId - User's actual salon ID
 * @returns Boolean indicating access permission
 */
export declare function validateTenantAccess(requestedSalonId: string, userSalonId: string): boolean;
/**
 * Server-side query with automatic RLS and performance monitoring
 *
 * @param table - Table name to query
 * @param operation - Query operation description for logging
 * @returns Query builder with monitoring
 */
export declare function createServerQuery<T extends keyof Database['public']['Tables']>(table: T, operation?: string): Promise<import("@supabase/postgrest-js").PostgrestQueryBuilder<any, any, T, unknown>>;
/**
 * Server-side service role query for admin operations
 * CRITICAL: Bypasses RLS - use with extreme caution
 *
 * @param table - Table name to query
 * @param operation - Operation description for audit logging
 * @returns Service role query builder
 */
export declare function createServiceQuery<T extends keyof Database['public']['Tables']>(table: T, operation?: string): Promise<import("@supabase/postgrest-js").PostgrestQueryBuilder<any, any, T, unknown>>;
/**
 * Batch operation helper for server-side bulk operations
 * Handles large datasets with proper error handling and performance monitoring
 *
 * @param operations - Array of database operations
 * @param batchSize - Number of operations per batch (default: 100)
 * @returns Results of all operations
 */
export declare function performBatchOperation<T>(operations: (() => Promise<T>)[], batchSize?: number): Promise<T[]>;
/**
 * Server-side auth bypass for development
 * Returns mock user data when auth bypass is enabled
 *
 * @returns Mock user or null if bypass disabled
 */
export declare function getDevUser(): Promise<{
    id: string;
    email: string;
    salonId: string;
    role: "manager" | "staff" | "admin";
    familyName: string;
    givenName: string;
    displayName: string;
    isActive: boolean;
    createdAt: string;
    lastSignIn: string;
} | null>;
/**
 * Get user with development bypass support
 * Prioritizes real auth, falls back to mock user in development
 *
 * @returns User object or null
 */
export declare const getUser: () => Promise<{
    id: string;
    email: string;
    salonId: string;
    role: "manager" | "staff" | "admin";
    familyName: string;
    givenName: string;
    displayName: string;
    isActive: boolean;
    createdAt: string;
    lastSignIn: string;
} | {
    id: string;
    email: string;
    salonId: any;
    role: "owner" | "manager" | "staff";
    familyName: any;
    givenName: any;
    displayName: any;
    isActive: any;
    createdAt: string;
    lastSignIn: string | undefined;
} | null>;
/**
 * Database health check for server-side monitoring
 * Tests connection and basic query performance
 *
 * @returns Health status object
 */
export declare function checkDatabaseHealth(): Promise<{
    status: string;
    latency: number;
    timestamp: string;
    details: {
        connection: string;
        queryTest: string;
        recordsFound: number;
    };
    error?: undefined;
} | {
    status: string;
    latency: number;
    timestamp: string;
    error: string;
    details: {
        connection: string;
        queryTest: string;
        recordsFound?: undefined;
    };
}>;
//# sourceMappingURL=server.d.ts.map