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
import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
/**
 * Protected routes that require authentication
 * All dashboard and admin routes are protected by default
 */
const PROTECTED_ROUTES = [
    '/dashboard',
    '/customers', // お客様 management
    '/appointments', // 予約 management
    '/staff',
    '/services',
    '/inventory',
    '/pos',
    '/reports',
    '/settings',
    '/api/protected' // Protected API routes
];
/**
 * Public routes that don't require authentication
 * Login, signup, and public API endpoints
 */
const PUBLIC_ROUTES = [
    '/',
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
    '/api/health',
    '/api/public'
];
/**
 * Routes that require specific roles
 * Admin-only functionality
 */
const ADMIN_ONLY_ROUTES = [
    '/settings/salon',
    '/settings/users',
    '/reports/advanced',
    '/api/admin'
];
/**
 * Main middleware function for SalonX admin portal
 *
 * @param request - Next.js request object
 * @returns Response with auth validation and routing
 */
export async function middleware(request) {
    const startTime = performance.now();
    const { pathname } = request.nextUrl;
    try {
        // Performance monitoring
        const responseHeaders = new Headers();
        responseHeaders.set('X-SalonX-Version', process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0');
        responseHeaders.set('X-Timezone', process.env.NEXT_PUBLIC_TIMEZONE || 'Asia/Tokyo');
        responseHeaders.set('X-Locale', process.env.NEXT_PUBLIC_JAPANESE_LOCALE || 'ja-JP');
        responseHeaders.set('X-Cultural-Compliance', 'strict');
        // Skip middleware for static files and Next.js internals
        if (pathname.startsWith('/_next/') ||
            pathname.startsWith('/favicon.ico') ||
            pathname.startsWith('/robots.txt') ||
            pathname.includes('.')) {
            return NextResponse.next();
        }
        // Check if route is public
        const isPublicRoute = PUBLIC_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`));
        // Check if route is protected
        const isProtectedRoute = PROTECTED_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`));
        // Check if route requires admin access
        const isAdminRoute = ADMIN_ONLY_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`));
        // Allow public routes without auth check
        if (isPublicRoute && !isProtectedRoute) {
            const response = NextResponse.next();
            // Add performance headers
            const processingTime = performance.now() - startTime;
            response.headers.set('X-Processing-Time', `${processingTime.toFixed(2)}ms`);
            return response;
        }
        // Create Supabase client for middleware
        const response = NextResponse.next({
            request: {
                headers: request.headers,
            },
        });
        const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => {
                        request.cookies.set(name, value);
                        response.cookies.set(name, value, options);
                    });
                },
            },
            auth: {
                flowType: 'pkce',
                autoRefreshToken: false,
                persistSession: false,
                detectSessionInUrl: false
            },
            global: {
                headers: {
                    'X-Client-Info': `salonx-middleware@${process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'}}`
                }
            }
        });
        // Development auth bypass
        if (process.env.NODE_ENV === 'development' &&
            process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true') {
            console.warn('[SalonX] Using development auth bypass in middleware');
            // Add mock user headers for development
            response.headers.set('X-Auth-Bypass', 'true');
            response.headers.set('X-Mock-User-ID', process.env.NEXT_PUBLIC_MOCK_USER_ID || 'user_dev_001');
            response.headers.set('X-Mock-Salon-ID', process.env.NEXT_PUBLIC_DEFAULT_SALON_ID || 'salon_dev_001');
            const processingTime = performance.now() - startTime;
            response.headers.set('X-Processing-Time', `${processingTime.toFixed(2)}ms`);
            return response;
        }
        // Get user session
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        // Handle authentication errors
        if (userError) {
            console.error('[SalonX] Middleware auth error:', userError.message);
            if (isProtectedRoute) {
                const loginUrl = new URL('/login', request.url);
                loginUrl.searchParams.set('redirect', pathname);
                return NextResponse.redirect(loginUrl);
            }
            return response;
        }
        // Redirect authenticated users from login page
        if (user && pathname === '/login') {
            return NextResponse.redirect(new URL('/dashboard', request.url));
        }
        // Require authentication for protected routes
        if (isProtectedRoute && !user) {
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('redirect', pathname);
            loginUrl.searchParams.set('reason', 'auth_required');
            return NextResponse.redirect(loginUrl);
        }
        // Multi-tenant validation for authenticated users
        if (user && isProtectedRoute) {
            // Extract salon_id from JWT token
            const salonId = user.app_metadata?.salon_id || user.user_metadata?.salon_id;
            if (!salonId) {
                console.error(`[SalonX] SECURITY: User ${user.id} has no salon_id in JWT metadata`);
                const errorUrl = new URL('/error', request.url);
                errorUrl.searchParams.set('code', 'missing_salon_id');
                errorUrl.searchParams.set('message', 'お客様の情報が見つかりません');
                return NextResponse.redirect(errorUrl);
            }
            // Add salon context to response headers
            response.headers.set('X-Salon-ID', salonId);
            response.headers.set('X-User-ID', user.id);
            // Validate tenant isolation
            const requestedSalonId = request.headers.get('X-Requested-Salon-ID');
            if (requestedSalonId && requestedSalonId !== salonId) {
                console.error(`[SalonX] SECURITY: Tenant isolation violation. ` +
                    `User salon: ${salonId}, Requested: ${requestedSalonId}, ` +
                    `Path: ${pathname}, User: ${user.id}`);
                const errorUrl = new URL('/error', request.url);
                errorUrl.searchParams.set('code', 'tenant_violation');
                errorUrl.searchParams.set('message', 'アクセス権限がありません');
                return NextResponse.redirect(errorUrl);
            }
            // Role-based access control for admin routes
            if (isAdminRoute) {
                // Get user profile to check role from users table
                const { data: profile, error: profileError } = await supabase
                    .from('users')
                    .select('role')
                    .eq('id', user.id)
                    .single();
                if (profileError) {
                    console.error('[SalonX] Profile fetch error in middleware:', profileError.message);
                    const errorUrl = new URL('/error', request.url);
                    errorUrl.searchParams.set('code', 'profile_error');
                    errorUrl.searchParams.set('message', 'ユーザー情報の取得に失敗しました');
                    return NextResponse.redirect(errorUrl);
                }
                if (profile?.role !== 'admin' && profile?.role !== 'manager') {
                    console.warn(`[SalonX] Access denied: User ${user.id} with role ${profile?.role} ` +
                        `attempted to access admin route: ${pathname}`);
                    const errorUrl = new URL('/error', request.url);
                    errorUrl.searchParams.set('code', 'insufficient_permissions');
                    errorUrl.searchParams.set('message', '管理者権限が必要です');
                    return NextResponse.redirect(errorUrl);
                }
                // Add role to response headers
                response.headers.set('X-User-Role', profile.role);
            }
        }
        // Add performance and security headers
        const processingTime = performance.now() - startTime;
        response.headers.set('X-Processing-Time', `${processingTime.toFixed(2)}ms`);
        response.headers.set('X-Middleware-Version', '1.0.0');
        response.headers.set('X-Tenant-Isolation', 'enabled');
        // Performance monitoring
        if (processingTime > 100) {
            console.warn(`[SalonX] Slow middleware: ${pathname} took ${processingTime.toFixed(2)}ms`);
        }
        if (process.env.NODE_ENV === 'development') {
            console.debug(`[SalonX] Middleware ${pathname}: ${processingTime.toFixed(2)}ms ` +
                `(auth: ${!!user}, salon: ${user?.app_metadata?.salon_id || 'none'})`);
        }
        return response;
    }
    catch (error) {
        const processingTime = performance.now() - startTime;
        console.error(`[SalonX] Middleware error on ${pathname} after ${processingTime.toFixed(2)}ms:`, error);
        // Fail safely - allow request to continue with error headers
        const response = NextResponse.next();
        response.headers.set('X-Middleware-Error', 'true');
        response.headers.set('X-Processing-Time', `${processingTime.toFixed(2)}ms`);
        return response;
    }
}
/**
 * Middleware configuration for Next.js
 * Specifies which routes should be processed by the middleware
 */
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api/public (public API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - robots.txt (robots file)
         * - sitemap.xml (sitemap file)
         * - manifest.json (PWA manifest)
         * - sw.js (service worker)
         * - workbox-* (workbox files)
         */
        '/((?!api/public|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.json|sw.js|workbox-*).*)',
    ],
};
/**
 * Helper function to check if a route is protected
 * Used by other parts of the application for consistent routing logic
 *
 * @param pathname - Route pathname to check
 * @returns Boolean indicating if route is protected
 */
export function isProtectedRoute(pathname) {
    return PROTECTED_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`));
}
/**
 * Helper function to check if a route requires admin access
 * Used for client-side route protection and UI conditional rendering
 *
 * @param pathname - Route pathname to check
 * @returns Boolean indicating if route requires admin access
 */
export function isAdminRoute(pathname) {
    return ADMIN_ONLY_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`));
}
/**
 * Helper function to check if a route is public
 * Used for navigation and routing logic
 *
 * @param pathname - Route pathname to check
 * @returns Boolean indicating if route is public
 */
export function isPublicRoute(pathname) {
    return PUBLIC_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`));
}
/**
 * Security headers configuration
 * Applied to all responses for enhanced security
 */
export const securityHeaders = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'X-SalonX-Security': 'enabled'
};
export async function updateSession(request) {
    const response = NextResponse.next({ request });
    return response;
}
