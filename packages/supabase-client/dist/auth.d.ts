/**
 * Supabase Authentication Configuration - SalonX Admin Portal
 * Multi-Tenant Japanese Salon Management System
 *
 * CRITICAL FEATURES:
 * - Development auth bypass for rapid iteration (30+ seconds saved per refresh)
 * - Japanese mock user data with cultural compliance
 * - Multi-tenant user context with salon_id isolation
 * - Type-safe authentication hooks and utilities
 * - Role-based access control (admin, manager, staff)
 */
import React from 'react';
import type { User, AuthState } from '@salonx/shared-types';
import type { AuthError } from '@supabase/supabase-js';
/**
 * Authentication context for the application
 * Provides user state, authentication methods, and multi-tenant context
 */
interface AuthContextType extends AuthState {
    signIn: (email: string, password: string) => Promise<{
        error: AuthError | null;
    }>;
    signOut: () => Promise<{
        error: AuthError | null;
    }>;
    signUp: (email: string, password: string, userData: {
        familyName: string;
        givenName: string;
        salonId: string;
        role: 'admin' | 'manager' | 'staff';
    }) => Promise<{
        error: AuthError | null;
    }>;
    resetPassword: (email: string) => Promise<{
        error: AuthError | null;
    }>;
    refreshSession: () => Promise<void>;
    hasRole: (role: string | string[]) => boolean;
    canAccessAdminFeatures: boolean;
    displayName: string;
    formalGreeting: string;
}
/**
 * Authentication Provider Component
 * Manages authentication state and provides auth methods to the app
 */
export declare function AuthProvider({ children }: {
    children: React.ReactNode;
}): React.ReactElement;
/**
 * Hook to use authentication context
 * Provides type-safe access to auth state and methods
 */
export declare function useAuth(): AuthContextType;
/**
 * Hook for protected routes that require authentication
 * Automatically redirects to login if not authenticated
 */
export declare function useRequireAuth(): AuthContextType;
/**
 * Hook for admin-only features
 * Returns null if user doesn't have admin access
 */
export declare function useAdminAuth(): AuthContextType | null;
/**
 * Development helper to check auth bypass status
 */
export declare function useAuthBypassStatus(): {
    isEnabled: boolean;
    mockUser: User;
    warningMessage: string;
};
/**
 * Utility function to format user name with Japanese honorific
 *
 * @param user - User object
 * @param honorific - Whether to include 様 honorific
 * @returns Formatted name
 */
export declare function formatUserName(user: User | null, honorific?: boolean): string;
/**
 * Utility function to check if current environment allows auth bypass
 */
export declare function isAuthBypassEnabled(): boolean;
export {};
//# sourceMappingURL=auth.d.ts.map