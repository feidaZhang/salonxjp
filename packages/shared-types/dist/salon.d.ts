/**
 * SalonX Admin Portal - Core Types
 * Multi-tenant salon management system with strict TypeScript
 */
export interface SalonBase {
    id: string;
    salonId: string;
    createdAt: string;
    updatedAt: string;
}
export interface User extends SalonBase {
    email: string;
    role: 'admin' | 'staff' | 'manager';
    familyName: string;
    givenName: string;
    displayName: string;
    isActive: boolean;
}
export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    salonId: string | null;
    isLoading: boolean;
}
export interface Customer extends SalonBase {
    familyName: string;
    givenName: string;
    displayName: string;
    formalName: string;
    email?: string;
    phone?: string;
    birthday?: string;
    gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
    notes?: string;
    isActive: boolean;
    lastVisit?: string;
    totalVisits: number;
    totalSpent: number;
}
export interface Appointment extends SalonBase {
    customerId: string;
    staffId: string;
    serviceIds: string[];
    startTime: string;
    endTime: string;
    status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
    notes?: string;
    totalAmount: number;
    depositAmount?: number;
    isWalkIn: boolean;
}
export interface Service extends SalonBase {
    name: string;
    description?: string;
    duration: number;
    price: number;
    priceWithTax: number;
    category: string;
    isActive: boolean;
    requiresDeposit: boolean;
    depositAmount?: number;
}
export interface Staff extends SalonBase {
    userId: string;
    familyName: string;
    givenName: string;
    displayName: string;
    specialties: string[];
    isActive: boolean;
    workingHours: WorkingHours;
}
export interface WorkingHours {
    monday: DaySchedule;
    tuesday: DaySchedule;
    wednesday: DaySchedule;
    thursday: DaySchedule;
    friday: DaySchedule;
    saturday: DaySchedule;
    sunday: DaySchedule;
}
export interface DaySchedule {
    isWorking: boolean;
    startTime?: string;
    endTime?: string;
    breakStart?: string;
    breakEnd?: string;
}
export interface Product extends SalonBase {
    name: string;
    description?: string;
    barcode?: string;
    category: string;
    brand?: string;
    price: number;
    priceWithTax: number;
    costPrice: number;
    currentStock: number;
    minStockLevel: number;
    isActive: boolean;
    isRetailItem: boolean;
}
export interface Transaction extends SalonBase {
    customerId?: string;
    appointmentId?: string;
    staffId: string;
    items: TransactionItem[];
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    paymentMethod: 'cash' | 'card' | 'qr' | 'mixed';
    paymentStatus: 'pending' | 'completed' | 'refunded';
    receiptNumber: string;
    notes?: string;
}
export interface TransactionItem {
    type: 'service' | 'product';
    itemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    discountAmount?: number;
}
export interface DashboardStats {
    today: {
        appointments: number;
        completedAppointments: number;
        totalRevenue: number;
        newCustomers: number;
    };
    thisMonth: {
        appointments: number;
        revenue: number;
        newCustomers: number;
        avgTicketSize: number;
    };
    upcomingAppointments: Appointment[];
    lowStockItems: Product[];
}
export interface CustomerFormData {
    familyName: string;
    givenName: string;
    email?: string;
    phone?: string;
    birthday?: string;
    gender?: Customer['gender'];
    notes?: string;
}
export interface AppointmentFormData {
    customerId: string;
    staffId: string;
    serviceIds: string[];
    date: string;
    startTime: string;
    notes?: string;
    isWalkIn: boolean;
}
export interface ApiResponse<T> {
    data: T;
    message: string;
    success: boolean;
}
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface SearchFilters {
    query?: string;
    dateFrom?: string;
    dateTo?: string;
    status?: string;
    category?: string;
    staffId?: string;
    page?: number;
    limit?: number;
}
export interface AppError {
    code: string;
    message: string;
    details?: Record<string, unknown>;
}
export interface MenuItem {
    id: string;
    label: string;
    icon: string;
    href: string;
    isActive?: boolean;
    children?: MenuItem[];
}
export interface UISettings {
    theme: 'light' | 'dark' | 'system';
    language: 'ja' | 'en';
    dateFormat: string;
    currencyFormat: string;
}
export interface PerformanceMetrics {
    pageLoadTime: number;
    apiResponseTime: number;
    renderTime: number;
    memoryUsage: number;
}
//# sourceMappingURL=salon.d.ts.map