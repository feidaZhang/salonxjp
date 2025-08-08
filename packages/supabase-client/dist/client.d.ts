/**
 * SalonX Supabase Client Configuration
 * ===================================
 *
 * Complete Supabase client setup for React Native tablet app
 * Includes authentication, real-time subscriptions, and offline support
 *
 * Features:
 * - Multi-tenant RLS integration
 * - React Native AsyncStorage persistence
 * - Japanese error messages
 * - Performance optimizations
 * - Offline sync queue
 */
import { SupabaseClient, Session, User } from '@supabase/supabase-js';
import { BusinessUser } from '@salonx/shared-types';
import type { Database, ApiError, DatabaseError } from '@salonx/shared-types';
/**
 * Main Supabase client for React Native
 * Configured with AsyncStorage for session persistence
 */
export declare const supabase: SupabaseClient<Database>;
export interface AuthState {
    user: User | null;
    profile: BusinessUser | null;
    session: Session | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    salonId: string | null;
}
/**
 * Authentication service with Japanese error handling
 */
export declare class AuthService {
    private static instance;
    private authState;
    private listeners;
    static getInstance(): AuthService;
    private constructor();
    private initializeAuth;
    private handleSessionChange;
    private getRoleDisplay;
    private updateAuthState;
    getAuthState(): AuthState;
    onAuthStateChange(callback: (state: AuthState) => void): () => void;
    signIn(email: string, password: string): Promise<void>;
    signOut(): Promise<void>;
    private mapAuthError;
}
export declare const authService: AuthService;
/**
 * Map PostgreSQL/Supabase errors to Japanese messages
 */
export declare function mapDatabaseError(error: DatabaseError): ApiError;
/**
 * Query builder with automatic salon_id filtering
 * RLS policies handle filtering, but this provides type safety
 */
export declare class QueryBuilder<T extends keyof Database['public']['Tables']> {
    private client;
    private table;
    constructor(client: SupabaseClient<Database>, table: T);
    /**
     * Select with automatic salon_id awareness
     */
    select(columns?: string): import("@supabase/postgrest-js").PostgrestFilterBuilder<any, any, ({
        error: true;
    } & "Received a generic string")[], T, unknown>;
    /**
     * Insert with automatic salon_id injection
     */
    insert(data: Database['public']['Tables'][T]['Insert']): Promise<import("@supabase/postgrest-js").PostgrestSingleResponse<null>>;
    /**
     * Update with RLS validation
     */
    update(data: Database['public']['Tables'][T]['Update']): import("@supabase/postgrest-js").PostgrestFilterBuilder<any, any, null, T, unknown>;
    /**
     * Delete with RLS validation
     */
    delete(): import("@supabase/postgrest-js").PostgrestFilterBuilder<any, any, null, T, unknown>;
}
/**
 * Create type-safe query builder
 */
export declare function createQuery<T extends keyof Database['public']['Tables']>(table: T): QueryBuilder<T>;
export interface ConnectionStatus {
    isOnline: boolean;
    isConnected: boolean;
    lastSyncTime: Date | null;
    pendingOperations: number;
}
export declare class ConnectionMonitor {
    private static instance;
    private status;
    private listeners;
    static getInstance(): ConnectionMonitor;
    private constructor();
    private initializeMonitoring;
    private updateStatus;
    getStatus(): ConnectionStatus;
    onStatusChange(callback: (status: ConnectionStatus) => void): () => void;
    testConnection(): Promise<boolean>;
}
export declare const connectionMonitor: ConnectionMonitor;
export default supabase;
export declare const createClient: () => SupabaseClient<Database, "public", any>;
export type { Database, Session, User };
//# sourceMappingURL=client.d.ts.map