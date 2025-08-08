/**
 * SalonX Business Type Definitions - Layer 2 Architecture
 * =======================================================
 *
 * Transforms snake_case database types to camelCase business types
 * with computed properties and Japanese business rules.
 *
 * Design Principles:
 * - camelCase for JavaScript/TypeScript conventions
 * - Computed properties for display logic
 * - Japanese cultural compliance built-in
 * - Business rule constants and validation
 * - Professional naming (no Marvel references)
 * - Operation result types for API responses
 */
import type { User, Client, Service, Appointment, Transaction } from '../database';
/**
 * API Error - Standard API error response
 */
export interface ApiError {
    name: string;
    message: string;
    status?: number;
    code?: string;
    type?: string;
    details?: Record<string, unknown>;
    originalError?: unknown;
}
/**
 * Database Error - Database operation error
 */
export interface DatabaseError {
    name: string;
    message: string;
    code?: string;
    details?: string | Record<string, unknown>;
    table?: string;
    operation?: string;
}
/**
 * Application Error - General application error
 */
export interface AppError {
    name: string;
    message: string;
    code?: string;
    severity?: 'low' | 'medium' | 'high' | 'critical';
    context?: Record<string, unknown>;
}
/**
 * Business Account - Core subscription management
 */
export interface BusinessAccount {
    id: string;
    ownerEmail: string;
    stripeCustomerId?: string;
    currentPlan: 'starter' | 'professional';
    status: 'active' | 'suspended' | 'cancelled';
    createdAt: Date;
    updatedAt: Date;
}
/**
 * Business Salon - Salon profile with computed properties
 */
export interface BusinessSalon {
    id: string;
    accountId: string;
    name: string;
    nameKana?: string;
    phone?: string;
    email?: string;
    postalCode?: string;
    prefecture?: string;
    city?: string;
    addressLine1?: string;
    addressLine2?: string;
    businessHours?: Record<string, any>;
    settings?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    fullAddress: string;
    formattedPhone?: string;
    displayName: string;
}
/**
 * Business User - Staff member with role-based permissions
 */
export interface BusinessUser {
    id: string;
    salonId: string;
    email: string;
    name: string;
    nameKana?: string;
    role: 'owner' | 'manager' | 'staff';
    isActive: boolean;
    phone?: string;
    avatarUrl?: string;
    commissionRate?: number;
    settings?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    displayName: string;
    canManageUsers: boolean;
    canViewReports: boolean;
    canProcessPayments: boolean;
}
/**
 * Business Client - Customer with Japanese formatting
 */
export interface BusinessClient {
    id: string;
    salonId: string;
    name: string;
    nameKana?: string;
    phone?: string;
    email?: string;
    birthday?: string;
    gender?: 'male' | 'female' | 'other';
    postalCode?: string;
    address?: string;
    notes?: string;
    tags?: string[];
    isWalkIn: boolean;
    settings?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    createdBy?: string;
    displayName: string;
    formalName: string;
    formattedPhone?: string;
    age?: number;
    lastVisit?: Date;
    totalVisits: number;
    totalSpent: number;
    averageVisitValue: number;
}
/**
 * Business Service - Service offerings with pricing
 */
export interface BusinessService {
    id: string;
    salonId: string;
    categoryId?: string;
    name: string;
    nameKana?: string;
    description?: string;
    price: number;
    durationMinutes: number;
    isActive: boolean;
    displayOrder: number;
    createdAt: Date;
    updatedAt: Date;
    createdBy?: string;
    formattedPrice: string;
    formattedDuration: string;
    priceWithTax: number;
    isPopular: boolean;
}
/**
 * Business Appointment - Scheduling with relations
 */
export interface BusinessAppointment {
    id: string;
    salonId: string;
    clientId: string;
    staffId: string;
    startTime: Date;
    endTime: Date;
    status: 'confirmed' | 'completed' | 'cancelled' | 'no_show';
    totalPrice?: number;
    notes?: string;
    isWalkIn: boolean;
    cancelledAt?: Date;
    cancelledBy?: string;
    cancellationReason?: string;
    createdAt: Date;
    updatedAt: Date;
    createdBy?: string;
    client?: BusinessClient;
    staff?: BusinessUser;
    services?: BusinessService[];
    duration: number;
    formattedTimeRange: string;
    canBeCancelled: boolean;
    canBeModified: boolean;
    statusDisplay: string;
}
/**
 * Business Transaction - POS transaction with tax calculation
 */
export interface BusinessTransaction {
    id: string;
    salonId: string;
    clientId?: string;
    appointmentId?: string;
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    paymentMethod: 'cash' | 'card' | 'other';
    paymentStatus: 'pending' | 'completed' | 'voided';
    paymentReference?: string;
    amountReceived?: number;
    changeGiven?: number;
    staffId: string;
    processedBy?: string;
    voidedBy?: string;
    voidedAt?: Date;
    voidReason?: string;
    receiptNumber?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
    client?: BusinessClient;
    appointment?: BusinessAppointment;
    staff?: BusinessUser;
    items?: TransactionItem[];
    formattedTotal: string;
    formattedSubtotal: string;
    canBeVoided: boolean;
    receiptData: ReceiptData;
}
/**
 * Business Product - Inventory item with stock tracking
 */
export interface BusinessProduct {
    id: string;
    salonId: string;
    name: string;
    nameKana?: string;
    brand?: string;
    category: 'hair_product' | 'styling_tool' | 'color' | 'chemical' | 'supply' | 'other';
    sku?: string;
    barcode?: string;
    unitPrice: number;
    unitCost?: number;
    unitType: 'ml' | 'g' | 'piece' | 'bottle' | 'tube' | 'other';
    sizeValue?: number;
    sizeUnit?: string;
    supplier?: string;
    supplierProductCode?: string;
    lowStockThreshold: number;
    reorderQuantity?: number;
    isServiceProduct: boolean;
    isRetailProduct: boolean;
    isActive: boolean;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
    createdBy?: string;
    inventory?: BusinessInventory;
    formattedPrice: string;
    formattedSize: string;
    displayName: string;
    profitMargin?: number;
    isLowStock: boolean;
    isOutOfStock: boolean;
}
/**
 * Business Inventory - Stock management with alerts
 */
export interface BusinessInventory {
    id: string;
    salonId: string;
    productId: string;
    currentStock: number;
    reservedStock: number;
    minStockLevel: number;
    maxStockLevel?: number;
    lastRestockDate?: Date;
    lastRestockQuantity?: number;
    lastCountDate?: Date;
    lastCountQuantity?: number;
    lastCountBy?: string;
    location?: string;
    batchNumber?: string;
    expiryDate?: Date;
    supplierRef?: string;
    costPerUnit?: number;
    createdAt: Date;
    updatedAt: Date;
    updatedBy?: string;
    product?: BusinessProduct;
    availableStock: number;
    stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock' | 'expired';
    daysUntilExpiry?: number;
    totalValue: number;
    needsReorder: boolean;
}
/**
 * Business POS Session - Cash drawer management
 */
export interface BusinessPOSSession {
    id: string;
    salonId: string;
    staffId: string;
    sessionDate: string;
    startTime: Date;
    endTime?: Date;
    startingCash: number;
    endingCash?: number;
    expectedCash?: number;
    cashVariance?: number;
    totalCashSales?: number;
    totalCardSales?: number;
    totalOtherSales?: number;
    transactionCount?: number;
    notes?: string;
    status: 'open' | 'closed' | 'reconciled';
    closedBy?: string;
    reconciledBy?: string;
    reconciledAt?: Date;
    createdAt: Date;
    updatedAt: Date;
    staff?: BusinessUser;
    transactions?: BusinessTransaction[];
    reconciliation?: BusinessCashReconciliation;
    sessionDuration?: number;
    totalSales: number;
    isActive: boolean;
    canBeClosed: boolean;
    variancePercentage?: number;
}
/**
 * Standard operation result for API responses
 */
export interface OperationResult<T = any> {
    success: boolean;
    data?: T;
    error?: BusinessError;
    metadata?: {
        timestamp: Date;
        requestId?: string;
        executionTime?: number;
    };
}
/**
 * Business error with Japanese messaging
 */
export interface BusinessError {
    code: string;
    message: string;
    details?: any;
    field?: string;
    retryable?: boolean;
}
/**
 * Paginated result for list operations
 */
export interface PaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrevious: boolean;
    };
    filters?: Record<string, any>;
    sort?: {
        field: string;
        direction: 'asc' | 'desc';
    };
}
/**
 * Search result with relevance scoring
 */
export interface SearchResult<T> {
    data: T[];
    query: string;
    totalResults: number;
    executionTime: number;
    suggestions?: string[];
    facets?: Record<string, FacetResult>;
}
export interface FacetResult {
    values: Array<{
        value: string;
        count: number;
        selected: boolean;
    }>;
}
/**
 * Japanese business rules and constraints
 */
export declare const BUSINESS_RULES: {
    readonly appointment: {
        readonly minDurationMinutes: 30;
        readonly maxDurationMinutes: 480;
        readonly bufferTimeMinutes: 15;
        readonly cancellationNoticeHours: 24;
        readonly maxAdvanceBookingDays: 90;
        readonly walkInBufferMinutes: 10;
    };
    readonly client: {
        readonly nameMaxLength: 50;
        readonly phonePattern: RegExp;
        readonly emailPattern: RegExp;
        readonly notesMaxLength: 1000;
        readonly maxTagsPerClient: 10;
    };
    readonly service: {
        readonly nameMaxLength: 100;
        readonly descriptionMaxLength: 500;
        readonly minPriceYen: 0;
        readonly maxPriceYen: 999999;
        readonly minDurationMinutes: 15;
        readonly maxDurationMinutes: 480;
        readonly durationStepMinutes: 15;
    };
    readonly pricing: {
        readonly taxRate: 0.1;
        readonly roundingMode: "floor";
        readonly displayFormat: "taxIncluded";
        readonly maxDiscountPercent: 50;
        readonly currencyCode: "JPY";
    };
    readonly inventory: {
        readonly minStockLevel: 0;
        readonly maxStockLevel: 99999;
        readonly reorderThresholdPercent: 20;
        readonly expiryWarningDays: 30;
        readonly countFrequencyDays: 30;
    };
    readonly pos: {
        readonly maxCashAmount: 999999;
        readonly maxTransactionItems: 50;
        readonly receiptRetentionDays: 365;
        readonly sessionTimeoutHours: 12;
        readonly maxCashVariancePercent: 5;
    };
};
/**
 * Japanese cultural compliance constants
 */
export declare const JAPANESE_CULTURE: {
    readonly customer: {
        readonly required: "お客様";
        readonly forbidden: readonly ["顧客", "customer", "user", "client"];
    };
    readonly honorifics: {
        readonly formal: "様";
        readonly business: "さん";
    };
    readonly currency: {
        readonly symbol: "¥";
        readonly taxIncluded: "税込";
        readonly taxExcluded: "税抜";
    };
    readonly messages: {
        readonly error: "申し訳ございません、エラーが発生しました";
        readonly loading: "読み込み中...";
        readonly success: "完了しました";
        readonly confirm: "よろしいですか？";
        readonly cancel: "キャンセル";
        readonly save: "保存";
        readonly delete: "削除";
        readonly edit: "編集";
    };
    readonly discount: {
        readonly label: "割引";
        readonly percentage: "%割引";
        readonly apply: "割引適用";
        readonly remove: "割引削除";
        readonly custom: "カスタム割引";
        readonly reason: "割引理由";
    };
    readonly dateFormat: {
        readonly display: "YYYY年MM月DD日";
        readonly input: "YYYY-MM-DD";
        readonly time: "HH:mm";
    };
};
/**
 * Transform database client to business client
 */
export declare function toBusinessClient(dbClient: Client): BusinessClient;
/**
 * Transform database appointment to business appointment
 */
export declare function toBusinessAppointment(dbAppointment: Appointment): BusinessAppointment;
/**
 * Transform database service to business service
 */
export declare function toBusinessService(dbService: Service): BusinessService;
/**
 * Transform database user to business user
 */
export declare function toBusinessUser(dbUser: User): BusinessUser;
/**
 * Transform database transaction to business transaction
 */
export declare function toBusinessTransaction(dbTransaction: Transaction): BusinessTransaction;
/**
 * Format Japanese phone number: 09012345678 -> 090-1234-5678
 */
export declare function formatJapanesePhone(phone: string): string;
/**
 * Format price with Japanese tax display: 1000 -> ¥1,100 (税込)
 */
export declare function formatPrice(amount: number): string;
/**
 * Format duration: 90 -> 1時間30分
 */
export declare function formatDuration(minutes: number): string;
/**
 * Format time range: 10:00 - 11:30
 */
export declare function formatTimeRange(start: Date, end: Date): string;
/**
 * Check if appointment can be cancelled
 */
export declare function canCancelAppointment(status: string, startTime: Date): boolean;
/**
 * Check if appointment can be modified
 */
export declare function canModifyAppointment(status: string, startTime: Date): boolean;
/**
 * Get Japanese status display for appointments
 */
export declare function getAppointmentStatusDisplay(status: string): string;
/**
 * Calculate age from birthday
 */
export declare function calculateAge(birthday: string): number | undefined;
/**
 * Format date and time in Japanese style: YYYY年MM月DD日 HH:mm
 */
export declare function formatJapaneseDateTime(date: Date): string;
/**
 * Discount information for items
 */
export interface ItemDiscount {
    type: 'percentage' | 'fixed';
    value: number;
    amount: number;
    reason?: string;
    appliedBy?: string;
    appliedAt: Date;
}
/**
 * Cart item for POS operations with discount support
 */
export interface CartItem {
    id: string;
    name: string;
    type: 'service' | 'product';
    price: number;
    quantity: number;
    totalPrice: number;
    discount?: ItemDiscount;
    discountedPrice?: number;
    duration?: number;
    category?: string;
}
/**
 * Transaction item for detailed POS operations
 */
export interface TransactionItem {
    id: string;
    transactionId: string;
    type: 'service' | 'product';
    itemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    discountAmount?: number;
    taxAmount: number;
    staffId?: string;
}
/**
 * Receipt data structure for printing
 */
export interface ReceiptData {
    receiptNumber: string;
    salonName: string;
    salonAddress?: string;
    salonPhone?: string;
    transactionDate: Date;
    clientName?: string;
    staffName: string;
    items: TransactionItem[];
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    paymentMethod: string;
    amountReceived?: number;
    changeGiven?: number;
    thankYouMessage: string;
}
/**
 * Cash reconciliation data
 */
export interface BusinessCashReconciliation {
    id: string;
    salonId: string;
    posSessionId: string;
    reconciliationDate: string;
    expectedCash: number;
    actualCash: number;
    variance: number;
    denominationBreakdown: JapaneseCurrencyBreakdown;
    notes?: string;
    discrepancyReason?: string;
    performedBy: string;
    verifiedBy?: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: Date;
    updatedAt: Date;
}
/**
 * Japanese currency denomination breakdown
 */
export interface JapaneseCurrencyBreakdown {
    yen1: number;
    yen5: number;
    yen10: number;
    yen50: number;
    yen100: number;
    yen500: number;
    yen1000: number;
    yen2000: number;
    yen5000: number;
    yen10000: number;
}
//# sourceMappingURL=index.d.ts.map