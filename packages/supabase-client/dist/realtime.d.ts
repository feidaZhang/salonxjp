/**
 * SalonX Real-time Subscriptions
 * ==============================
 *
 * Real-time subscriptions for live updates across tablet apps
 * Automatic RLS filtering ensures multi-tenant isolation
 *
 * Features:
 * - Appointment changes (scheduling conflicts, updates)
 * - Transaction updates (POS synchronization)
 * - Inventory alerts (low stock notifications)
 * - Staff schedule changes
 * - Japanese error messages
 * - Automatic reconnection handling
 */
import { BusinessAppointment, BusinessTransaction } from '@salonx/shared-types';
/**
 * Real-time subscription manager
 * Handles all live data synchronization for tablet app
 */
export declare class RealtimeService {
    private static instance;
    private channels;
    private subscriptionCallbacks;
    private isConnected;
    static getInstance(): RealtimeService;
    private constructor();
    private initializeConnection;
    private setupAuthListener;
    private notifyConnectionChange;
    private reestablishSubscriptions;
    private cleanupAllSubscriptions;
    /**
     * Subscribe to appointment changes
     * Useful for schedule conflicts and live updates
     */
    subscribeToAppointments(callbacks: {
        onInsert?: (appointment: BusinessAppointment) => void;
        onUpdate?: (appointment: BusinessAppointment) => void;
        onDelete?: (appointmentId: string) => void;
        onError?: (error: string) => void;
    }): () => void;
    /**
     * Subscribe to specific staff member's appointments
     */
    subscribeToStaffAppointments(staffId: string, callbacks: {
        onInsert?: (appointment: BusinessAppointment) => void;
        onUpdate?: (appointment: BusinessAppointment) => void;
        onDelete?: (appointmentId: string) => void;
        onError?: (error: string) => void;
    }): () => void;
    /**
     * Subscribe to transaction updates
     * Critical for POS synchronization across devices
     */
    subscribeToTransactions(callbacks: {
        onInsert?: (transaction: BusinessTransaction) => void;
        onUpdate?: (transaction: BusinessTransaction) => void;
        onError?: (error: string) => void;
    }): () => void;
    /**
     * Subscribe to inventory changes and low stock alerts
     */
    subscribeToInventory(callbacks: {
        onLowStock?: (product: {
            id: string;
            name: string;
            currentStock: number;
            minimumStock: number;
        }) => void;
        onOutOfStock?: (product: {
            id: string;
            name: string;
        }) => void;
        onStockUpdate?: (product: {
            id: string;
            name: string;
            currentStock: number;
            previousStock: number;
        }) => void;
        onError?: (error: string) => void;
    }): () => void;
    /**
     * Subscribe to connection status changes
     */
    subscribeToConnection(callback: (connected: boolean) => void): () => void;
    /**
     * Get current connection status
     */
    getConnectionStatus(): boolean;
    /**
     * Send custom notification to other devices in salon
     */
    sendNotification(type: 'appointment_conflict' | 'inventory_alert' | 'system_message', title: string, message: string, data?: Record<string, unknown>): Promise<void>;
    /**
     * Subscribe to notifications
     */
    subscribeToNotifications(callback: (notification: {
        id: string;
        type: string;
        title: string;
        message: string;
        data: Record<string, unknown> | null;
        createdAt: string;
    }) => void): () => void;
    /**
     * Clean up all subscriptions (call on app termination)
     */
    cleanup(): void;
}
export declare const realtimeService: RealtimeService;
/**
 * Hook for subscribing to appointment changes
 * Usage in React components
 */
export declare function useAppointmentSubscription(callbacks: {
    onInsert?: (appointment: BusinessAppointment) => void;
    onUpdate?: (appointment: BusinessAppointment) => void;
    onDelete?: (appointmentId: string) => void;
    onError?: (error: string) => void;
}): () => void;
/**
 * Hook for subscribing to transaction changes
 */
export declare function useTransactionSubscription(callbacks: {
    onInsert?: (transaction: BusinessTransaction) => void;
    onUpdate?: (transaction: BusinessTransaction) => void;
    onError?: (error: string) => void;
}): () => void;
/**
 * Hook for subscribing to inventory changes
 */
export declare function useInventorySubscription(callbacks: {
    onLowStock?: (product: {
        id: string;
        name: string;
        currentStock: number;
        minimumStock: number;
    }) => void;
    onOutOfStock?: (product: {
        id: string;
        name: string;
    }) => void;
    onStockUpdate?: (product: {
        id: string;
        name: string;
        currentStock: number;
        previousStock: number;
    }) => void;
    onError?: (error: string) => void;
}): () => void;
/**
 * Hook for connection status
 */
export declare function useConnectionStatus(): boolean;
//# sourceMappingURL=realtime.d.ts.map