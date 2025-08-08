/**
 * SalonX API Service Layer
 * ========================
 *
 * Complete CRUD operations for all major entities
 * with automatic multi-tenant isolation via RLS
 *
 * Features:
 * - Type-safe operations with business entities
 * - Japanese error handling
 * - Performance optimization (<100ms queries)
 * - Automatic salon_id filtering via RLS
 * - Conflict detection and validation
 */
import { BusinessClient, BusinessService, BusinessAppointment, BusinessTransaction, ClientFormInput, AppointmentFormInput, TransactionFormInput } from '@salonx/shared-types';
/**
 * Client management service
 * Handles customer (お客様) data with Japanese formatting
 */
export declare class ClientService {
    /**
     * Search clients by name or phone
     */
    static searchClients(query: string): Promise<BusinessClient[]>;
    /**
     * Get all clients for salon
     */
    static getAllClients(): Promise<BusinessClient[]>;
    /**
     * Get client by ID
     */
    static getClientById(id: string): Promise<BusinessClient>;
    /**
     * Create new client
     */
    static createClient(clientData: ClientFormInput): Promise<BusinessClient>;
    /**
     * Update client information
     */
    static updateClient(id: string, clientData: Partial<ClientFormInput>): Promise<BusinessClient>;
    /**
     * Create walk-in client
     */
    static createWalkInClient(name: string): Promise<BusinessClient>;
}
/**
 * Service catalog management
 * Handles salon services with tax calculations
 */
export declare class ServiceCatalogService {
    /**
     * Get all active services
     */
    static getActiveServices(): Promise<BusinessService[]>;
    /**
     * Get service by ID
     */
    static getServiceById(id: string): Promise<BusinessService>;
    /**
     * Get services by category
     */
    static getServicesByCategory(categoryId: string): Promise<BusinessService[]>;
}
/**
 * Appointment management service
 * Handles booking system with conflict detection
 */
export declare class AppointmentService {
    /**
     * Get appointments for date range
     */
    static getAppointments(startDate: string, endDate: string): Promise<BusinessAppointment[]>;
    /**
     * Get staff appointments for date
     */
    static getStaffAppointments(staffId: string, date: string): Promise<BusinessAppointment[]>;
    /**
     * Check for appointment conflicts
     */
    static checkConflicts(staffId: string, startTime: string, endTime: string, excludeAppointmentId?: string): Promise<boolean>;
    /**
     * Create new appointment
     */
    static createAppointment(appointmentData: AppointmentFormInput): Promise<BusinessAppointment>;
    /**
     * Update appointment status
     */
    static updateAppointmentStatus(id: string, status: 'confirmed' | 'completed' | 'cancelled' | 'no_show', cancellationReason?: string): Promise<BusinessAppointment>;
}
/**
 * Transaction management service
 * Handles POS transactions with tax calculations
 */
export declare class TransactionService {
    /**
     * Calculate transaction totals with 10% tax
     */
    static calculateTotals(items: TransactionFormInput['items'], discountAmount?: number): {
        subtotal: number;
        taxAmount: number;
        totalAmount: number;
        subtotalFormatted: any;
        taxAmountFormatted: any;
        totalAmountFormatted: any;
    };
    /**
     * Create new transaction
     */
    static createTransaction(transactionData: TransactionFormInput): Promise<BusinessTransaction>;
    /**
     * Process cash payment
     */
    static processCashPayment(transactionId: string, amountReceived: number): Promise<BusinessTransaction>;
    /**
     * Get daily transactions
     */
    static getDailyTransactions(date: string): Promise<BusinessTransaction[]>;
    /**
     * Get sales summary for date
     */
    static getSalesSummary(date: string): Promise<{
        totalSales: number;
        transactionCount: number;
        avgTransaction: number;
        cashSales: number;
        cardSales: number;
        totalSalesFormatted: string;
        avgTransactionFormatted: string;
        cashSalesFormatted: string;
        cardSalesFormatted: string;
    }>;
}
/**
 * Inventory management service
 * Handles stock levels and product management
 */
export declare class InventoryService {
    /**
     * Get low stock products
     */
    static getLowStockProducts(): Promise<Array<{
        id: string;
        name: string;
        currentStock: number;
        minimumStock: number;
        isOutOfStock: boolean;
    }>>;
    /**
     * Update product stock
     */
    static updateProductStock(productId: string, newStock: number, movementType: 'purchase' | 'adjustment' | 'damage', notes?: string): Promise<void>;
}
//# sourceMappingURL=services.d.ts.map