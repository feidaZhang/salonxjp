/**
 * Supabase Middleware Configuration - Next.js App Router Auth
 * SalonX Admin Portal with Multi-Tenant Architecture
 *
 * CRITICAL FEATURES:
 * - Route-based authentication enforcement
 * - Multi-tenant session validation with salon_id
 * - Development auth bypass for rapid iteration
 * - Japanese cultural compliance headers
 * - Performance monitoring and security logging
 */
import { NextResponse, type NextRequest } from 'next/server';
/**
 * Main middleware function for SalonX admin portal
 *
 * @param request - Next.js request object
 * @returns Response with auth validation and routing
 */
export declare function middleware(request: NextRequest): Promise<NextResponse<unknown>>;
/**
 * Middleware configuration for Next.js
 * Specifies which routes should be processed by the middleware
 */
export declare const config: {
    matcher: string[];
};
/**
 * Helper function to check if a route is protected
 * Used by other parts of the application for consistent routing logic
 *
 * @param pathname - Route pathname to check
 * @returns Boolean indicating if route is protected
 */
export declare function isProtectedRoute(pathname: string): boolean;
/**
 * Helper function to check if a route requires admin access
 * Used for client-side route protection and UI conditional rendering
 *
 * @param pathname - Route pathname to check
 * @returns Boolean indicating if route requires admin access
 */
export declare function isAdminRoute(pathname: string): boolean;
/**
 * Helper function to check if a route is public
 * Used for navigation and routing logic
 *
 * @param pathname - Route pathname to check
 * @returns Boolean indicating if route is public
 */
export declare function isPublicRoute(pathname: string): boolean;
/**
 * Security headers configuration
 * Applied to all responses for enhanced security
 */
export declare const securityHeaders: {
    readonly 'X-Content-Type-Options': "nosniff";
    readonly 'X-Frame-Options': "DENY";
    readonly 'X-XSS-Protection': "1; mode=block";
    readonly 'Referrer-Policy': "strict-origin-when-cross-origin";
    readonly 'Permissions-Policy': "camera=(), microphone=(), geolocation=()";
    readonly 'X-SalonX-Security': "enabled";
};
export declare function updateSession(request: NextRequest): Promise<NextResponse<unknown>>;
//# sourceMappingURL=middleware.d.ts.map