/**
 * SalonX Multi-Tenant Database Operations
 *
 * Type-safe database utilities with automatic tenant isolation via RLS.
 * All operations respect salon boundaries and include Japanese compliance.
 *
 * Features:
 * - Automatic RLS filtering by salon_id from JWT
 * - Japanese cultural compliance validation
 * - Optimistic updates for better UX
 * - Performance monitoring and error handling
 * - Type-safe operations using shared types
 */
import type { Database, BusinessClient, BusinessAppointment, BusinessService, BusinessTransaction } from '@salonx/shared-types';
import { createClient } from './client';
type Tables = Database['public']['Tables'];
type SupabaseClient = ReturnType<typeof createClient>;
/**
 * Base class for multi-tenant database operations
 * Provides common functionality for all entity operations
 */
declare abstract class BaseDatabaseOperations<T extends keyof Tables> {
    protected supabase: SupabaseClient;
    protected tableName: T;
    constructor(tableName: T);
    /**
     * Get all records for the current salon
     * RLS automatically filters by salon_id
     */
    protected getAll(select?: string): Promise<({
        error: true;
    } & "Received a generic string")[]>;
    /**
     * Get a single record by ID
     * RLS ensures only salon-scoped records are returned
     */
    protected getById(id: string, select?: string): Promise<({
        error: true;
    } & "Received a generic string") | null>;
    /**
     * Create a new record
     * salon_id is automatically set from JWT claims
     */
    protected create(data: Partial<Tables[T]['Insert']>): Promise<T extends string ? any : any>;
    /**
     * Update an existing record
     * RLS ensures only salon-scoped records can be updated
     */
    protected update(id: string, data: Partial<Tables[T]['Update']>): Promise<T extends string ? any : any>;
    /**
     * Delete a record (soft delete where applicable)
     * RLS ensures only salon-scoped records can be deleted
     */
    protected delete(id: string): Promise<boolean>;
    /**
     * Search records with filters
     * RLS automatically scopes to current salon
     */
    protected search(column: string, value: string, select?: string): Promise<({
        error: true;
    } & "Received a generic string")[]>;
    /**
     * Validate Japanese cultural compliance
     */
    private validateJapaneseCompliance;
    /**
     * Log performance metrics
     */
    private logPerformance;
}
/**
 * Client (Customer) Database Operations
 * Manages お客様 data with Japanese compliance
 */
export declare class ClientOperations extends BaseDatabaseOperations<'clients'> {
    constructor();
    getAllClients(): Promise<BusinessClient[]>;
    getClientById(id: string): Promise<BusinessClient | null>;
    createClient(clientData: Omit<BusinessClient, 'id' | 'createdAt' | 'updatedAt'>): Promise<BusinessClient>;
    updateClient(id: string, updates: Partial<BusinessClient>): Promise<BusinessClient>;
    searchClients(query: string): Promise<BusinessClient[]>;
    private transformToBusinessClient;
}
/**
 * Appointment Database Operations
 * Manages 予約 data with staff and client relationships
 */
export declare class AppointmentOperations extends BaseDatabaseOperations<'appointments'> {
    constructor();
    getAllAppointments(date?: string): Promise<BusinessAppointment[]>;
    getAppointmentById(id: string): Promise<BusinessAppointment | null>;
    private transformToBusinessAppointment;
}
/**
 * Service Database Operations
 * Manages service catalog with pricing
 */
export declare class ServiceOperations extends BaseDatabaseOperations<'services'> {
    constructor();
    getAllServices(): Promise<BusinessService[]>;
    getActiveServices(): Promise<BusinessService[]>;
    private transformToBusinessService;
}
/**
 * Transaction Database Operations
 * Manages POS transactions with Japanese tax calculations
 */
export declare class TransactionOperations extends BaseDatabaseOperations<'transactions'> {
    constructor();
    createTransaction(transactionData: {
        clientId?: string;
        appointmentId?: string;
        items: Array<{
            type: 'service' | 'product';
            id: string;
            name: string;
            quantity: number;
            unitPrice: number;
            staffId?: string;
        }>;
        paymentMethod: 'cash' | 'card' | 'other';
        amountReceived?: number;
        notes?: string;
    }): Promise<BusinessTransaction>;
    private transformToBusinessTransaction;
    private logPerformance;
}
/**
 * Export all database operation classes
 */
export declare const db: {
    clients: ClientOperations;
    appointments: AppointmentOperations;
    services: ServiceOperations;
    transactions: TransactionOperations;
};
/**
 * Helper function to get current user's salon context
 */
export declare function getCurrentSalonContext(): Promise<{
    userId: string;
    salonId: any;
    email: string | undefined;
}>;
export default db;
//# sourceMappingURL=database-operations.d.ts.map