/**
 * SalonX Offline Support & Sync Queue
 * ===================================
 *
 * Comprehensive offline support for React Native tablet app
 * Handles intermittent connectivity with automatic sync
 *
 * Features:
 * - Offline operation queue
 * - Automatic sync when online
 * - Conflict resolution
 * - Japanese error messages
 * - Performance optimization
 * - Data integrity protection
 */
import { BusinessClient, BusinessAppointment, BusinessTransaction, ClientFormInput, AppointmentFormInput, TransactionFormInput, ApiError } from '@salonx/shared-types';
export interface OfflineOperation {
    id: string;
    type: 'create' | 'update' | 'delete';
    table: string;
    data: Record<string, unknown>;
    timestamp: number;
    retryCount: number;
    maxRetries: number;
    salonId: string;
    userId: string;
}
export interface SyncStatus {
    isOnline: boolean;
    isSyncing: boolean;
    pendingOperations: number;
    lastSyncTime: Date | null;
    syncErrors: string[];
}
/**
 * Manages offline operations queue
 * Handles queuing, persistence, and synchronization
 */
export declare class OfflineQueue {
    private static instance;
    private queue;
    private isSyncing;
    private syncListeners;
    private readonly STORAGE_KEY;
    private readonly MAX_QUEUE_SIZE;
    private readonly SYNC_INTERVAL;
    static getInstance(): OfflineQueue;
    private constructor();
    private loadQueue;
    private saveQueue;
    private setupConnectionListener;
    private setupPeriodicSync;
    private notifyListeners;
    /**
     * Add operation to offline queue
     */
    addOperation(operation: Omit<OfflineOperation, 'id' | 'timestamp' | 'retryCount'>): Promise<void>;
    /**
     * Sync all queued operations
     */
    syncQueue(): Promise<void>;
    private executeOperation;
    private syncClientOperation;
    private syncAppointmentOperation;
    private syncTransactionOperation;
    /**
     * Get current sync status
     */
    getSyncStatus(): SyncStatus;
    /**
     * Subscribe to sync status changes
     */
    onSyncStatusChange(callback: (status: SyncStatus) => void): () => void;
    /**
     * Clear all pending operations (use with caution)
     */
    clearQueue(): Promise<void>;
    /**
     * Get pending operations count
     */
    getPendingCount(): number;
}
export declare const offlineQueue: OfflineQueue;
/**
 * Enhanced error handler with offline support
 * Automatically queues operations when offline
 */
export declare class ErrorHandler {
    /**
     * Handle API errors with offline fallback
     */
    static handleApiError(error: unknown, operation?: {
        type: 'create' | 'update' | 'delete';
        table: string;
        data: Record<string, unknown>;
        maxRetries?: number;
    }): Promise<ApiError>;
    private static isNetworkError;
    /**
     * Handle database constraint errors
     */
    static handleConstraintError(error: any): ApiError;
}
/**
 * Offline-aware client operations
 * Automatically queues operations when offline
 */
export declare class OfflineClientService {
    /**
     * Create client with offline support
     */
    static createClient(clientData: ClientFormInput): Promise<BusinessClient | void>;
    /**
     * Update client with offline support
     */
    static updateClient(id: string, clientData: Partial<ClientFormInput>): Promise<BusinessClient | void>;
}
/**
 * Offline-aware appointment operations
 */
export declare class OfflineAppointmentService {
    /**
     * Create appointment with offline support
     */
    static createAppointment(appointmentData: AppointmentFormInput): Promise<BusinessAppointment | void>;
}
/**
 * Offline-aware transaction operations
 */
export declare class OfflineTransactionService {
    /**
     * Create transaction with offline support
     */
    static createTransaction(transactionData: TransactionFormInput): Promise<BusinessTransaction | void>;
}
/**
 * Hook for sync status
 */
export declare function useSyncStatus(): SyncStatus;
/**
 * Hook for pending operations count
 */
export declare function usePendingOperationsCount(): number;
//# sourceMappingURL=offline.d.ts.map