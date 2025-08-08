/**
 * SalonX Admin Portal - Core Types
 * Multi-tenant salon management system with strict TypeScript
 */

// Base types for multi-tenant architecture
export interface SalonBase {
  id: string;
  salonId: string;
  createdAt: string;
  updatedAt: string;
}

// User and authentication types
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

// Customer (お客様) types - Japanese compliant
export interface Customer extends SalonBase {
  familyName: string;
  givenName: string;
  displayName: string; // "田中 太郎"
  formalName: string; // "田中 太郎 様"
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

// Appointment types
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

// Service types
export interface Service extends SalonBase {
  name: string;
  description?: string;
  duration: number; // minutes
  price: number; // base price before tax
  priceWithTax: number; // price including 10% consumption tax
  category: string;
  isActive: boolean;
  requiresDeposit: boolean;
  depositAmount?: number;
}

// Staff types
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
  startTime?: string; // HH:mm format
  endTime?: string; // HH:mm format
  breakStart?: string;
  breakEnd?: string;
}

// Product and inventory types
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

// Transaction and POS types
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

// Dashboard and analytics types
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

// Form types for UI components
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

// API response types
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

// Search and filter types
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

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// Navigation and menu types
export interface MenuItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  isActive?: boolean;
  children?: MenuItem[];
}

// Theme and UI types
export interface UISettings {
  theme: 'light' | 'dark' | 'system';
  language: 'ja' | 'en';
  dateFormat: string;
  currencyFormat: string;
}

// Performance monitoring types
export interface PerformanceMetrics {
  pageLoadTime: number;
  apiResponseTime: number;
  renderTime: number;
  memoryUsage: number;
}