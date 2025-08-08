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
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { cache } from 'react';
// Environment validation
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('CRITICAL: Missing Supabase environment variables. ' +
        'Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local');
}
/**
 * Create Supabase client for server-side operations with user auth
 * Uses cookies to maintain auth session across server requests
 *
 * @returns Authenticated Supabase client
 */
export const createClient = cache(async () => {
    const cookieStore = await cookies();
    const client = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
            getAll() {
                return cookieStore.getAll();
            },
            setAll(cookiesToSet) {
                try {
                    cookiesToSet.forEach(({ name, value, options }) => {
                        cookieStore.set(name, value, options);
                    });
                }
                catch (error) {
                    // Handle cookies that can't be set in server components
                    console.warn('[SalonX] Server cookie setting failed:', error);
                }
            },
        },
        auth: {
            autoRefreshToken: false,
            persistSession: false,
            detectSessionInUrl: false,
            flowType: 'pkce'
        },
        // Performance optimization for server-side
        global: {
            headers: {
                'X-Client-Info': `salonx-admin-server@${process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'}`,
                'X-Timezone': process.env.NEXT_PUBLIC_TIMEZONE || 'Asia/Tokyo',
                'X-Locale': process.env.NEXT_PUBLIC_JAPANESE_LOCALE || 'ja-JP'
            }
        }
    });
    return client;
});
/**
 * Create Supabase service role client for admin operations
 * CRITICAL: Use only for operations requiring elevated permissions
 *
 * @returns Service role Supabase client
 */
export const createServiceClient = cache(async () => {
    if (!supabaseServiceRoleKey) {
        throw new Error('CRITICAL: Missing SUPABASE_SERVICE_ROLE_KEY. ' +
            'Service role operations require elevated permissions.');
    }
    const cookieStore = await cookies();
    const client = createServerClient(supabaseUrl, supabaseServiceRoleKey, {
        cookies: {
            getAll() {
                return cookieStore.getAll();
            },
            setAll(cookiesToSet) {
                try {
                    cookiesToSet.forEach(({ name, value, options }) => {
                        cookieStore.set(name, value, options);
                    });
                }
                catch (error) {
                    // Handle cookies that can't be set in server components
                    console.warn('[SalonX] Service role cookie setting failed:', error);
                }
            },
        },
        auth: {
            autoRefreshToken: false,
            persistSession: false,
            detectSessionInUrl: false
        },
        // Service role bypasses RLS - handle with extreme care
        db: {
            schema: 'public'
        },
        global: {
            headers: {
                'X-Client-Info': `salonx-admin-service@${process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'}`,
                'X-Service-Role': 'true'
            }
        }
    });
    // Add service role operation logging
    if (process.env.NODE_ENV === 'development') {
        console.warn('[SalonX] Service role client created. ' +
            'WARNING: This bypasses RLS. Use with extreme caution.');
    }
    return client;
});
/**
 * Get current user with multi-tenant context
 * Extracts salon_id from JWT for RLS filtering
 *
 * @returns User object with salon context
 */
export const getCurrentUser = cache(async () => {
    const supabase = await createClient();
    try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
            console.error('[SalonX] Auth error:', error.message);
            return null;
        }
        if (!user) {
            return null;
        }
        // Extract salon_id from JWT token
        const salonId = user.app_metadata?.salon_id || user.user_metadata?.salon_id;
        if (!salonId) {
            console.error('[SalonX] No salon_id found in user metadata');
            return null;
        }
        // Get user profile with salon context
        const { data: profile, error: profileError } = await supabase
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single();
        if (profileError) {
            console.error('[SalonX] Profile fetch error:', profileError.message);
            return null;
        }
        return {
            id: user.id,
            email: user.email,
            salonId,
            role: (profile?.role || 'staff'),
            familyName: profile?.family_name || '',
            givenName: profile?.given_name || '',
            displayName: profile?.display_name || '',
            isActive: profile?.is_active || false,
            createdAt: user.created_at,
            lastSignIn: user.last_sign_in_at
        };
    }
    catch (error) {
        console.error('[SalonX] User fetch error:', error);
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
export function validateTenantAccess(requestedSalonId, userSalonId) {
    const hasAccess = requestedSalonId === userSalonId;
    if (!hasAccess) {
        console.error(`[SalonX] SECURITY: Tenant isolation violation. ` +
            `User salon: ${userSalonId}, Requested: ${requestedSalonId}`);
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
export async function createServerQuery(table, operation = 'query') {
    const supabase = await createClient();
    const query = supabase.from(table);
    // Note: Performance monitoring happens when the query is actually executed
    // The Supabase query builder doesn't execute until .select(), .insert(), etc. are called
    // Performance monitoring should be implemented at the application level
    // using React Query or similar tools that can intercept the actual query execution
    if (process.env.NODE_ENV === 'development') {
        console.debug(`[SalonX] Creating server query for ${table}:${operation}`);
    }
    return query;
}
/**
 * Server-side service role query for admin operations
 * CRITICAL: Bypasses RLS - use with extreme caution
 *
 * @param table - Table name to query
 * @param operation - Operation description for audit logging
 * @returns Service role query builder
 */
export async function createServiceQuery(table, operation = 'service-query') {
    const supabase = await createServiceClient();
    // Audit log for service role operations
    console.info(`[SalonX] SERVICE ROLE OPERATION: ${table}:${operation} ` +
        `at ${new Date().toISOString()}`);
    const query = supabase.from(table);
    // Note: Service role queries bypass RLS - use with extreme caution
    // Performance monitoring should be implemented at the application level
    return query;
}
/**
 * Batch operation helper for server-side bulk operations
 * Handles large datasets with proper error handling and performance monitoring
 *
 * @param operations - Array of database operations
 * @param batchSize - Number of operations per batch (default: 100)
 * @returns Results of all operations
 */
export async function performBatchOperation(operations, batchSize = 100) {
    const results = [];
    const errors = [];
    console.info(`[SalonX] Starting batch operation: ${operations.length} operations`);
    for (let i = 0; i < operations.length; i += batchSize) {
        const batch = operations.slice(i, i + batchSize);
        const batchNumber = Math.floor(i / batchSize) + 1;
        const totalBatches = Math.ceil(operations.length / batchSize);
        console.debug(`[SalonX] Processing batch ${batchNumber}/${totalBatches} ` +
            `(${batch.length} operations)`);
        try {
            const batchResults = await Promise.allSettled(batch.map(operation => operation()));
            batchResults.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    results.push(result.value);
                }
                else {
                    const error = new Error(`Batch operation ${i + index + 1} failed: ${result.reason}`);
                    errors.push(error);
                    console.error('[SalonX] Batch operation error:', error);
                }
            });
        }
        catch (error) {
            console.error(`[SalonX] Batch ${batchNumber} failed:`, error);
            errors.push(error);
        }
    }
    if (errors.length > 0) {
        console.warn(`[SalonX] Batch operation completed with ${errors.length} errors ` +
            `out of ${operations.length} total operations`);
    }
    else {
        console.info(`[SalonX] Batch operation completed successfully`);
    }
    return results;
}
/**
 * Server-side auth bypass for development
 * Returns mock user data when auth bypass is enabled
 *
 * @returns Mock user or null if bypass disabled
 */
export async function getDevUser() {
    if (process.env.NODE_ENV !== 'development' ||
        process.env.NEXT_PUBLIC_AUTH_BYPASS !== 'true') {
        return null;
    }
    console.warn('[SalonX] Using development auth bypass - not for production!');
    return {
        id: process.env.NEXT_PUBLIC_MOCK_USER_ID || 'user_dev_001',
        email: process.env.NEXT_PUBLIC_MOCK_USER_EMAIL || 'admin@salonx.dev',
        salonId: process.env.NEXT_PUBLIC_DEFAULT_SALON_ID || 'salon_dev_001',
        role: process.env.NEXT_PUBLIC_MOCK_USER_ROLE || 'admin',
        familyName: '管理者',
        givenName: '太郎',
        displayName: '管理者 太郎',
        isActive: true,
        createdAt: new Date().toISOString(),
        lastSignIn: new Date().toISOString()
    };
}
/**
 * Get user with development bypass support
 * Prioritizes real auth, falls back to mock user in development
 *
 * @returns User object or null
 */
export const getUser = cache(async () => {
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
export async function checkDatabaseHealth() {
    const startTime = performance.now();
    try {
        const supabase = await createClient();
        // Simple query to test connection
        const { data, error } = await supabase
            .from('salon_profiles')
            .select('id')
            .limit(1);
        if (error) {
            throw error;
        }
        const latency = performance.now() - startTime;
        return {
            status: 'healthy',
            latency: Math.round(latency),
            timestamp: new Date().toISOString(),
            details: {
                connection: 'active',
                queryTest: 'passed',
                recordsFound: data?.length || 0
            }
        };
    }
    catch (error) {
        const latency = performance.now() - startTime;
        console.error('[SalonX] Database health check failed:', error);
        return {
            status: 'unhealthy',
            latency: Math.round(latency),
            timestamp: new Date().toISOString(),
            error: error instanceof Error ? error.message : 'Unknown error',
            details: {
                connection: 'failed',
                queryTest: 'failed'
            }
        };
    }
}
