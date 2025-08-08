# SalonX Web Admin API Contracts
## Version 1.0 - January 2025

---

## API Overview

### Base Configuration

```typescript
// API Configuration
const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'https://api.salonx.jp',
  version: 'v1',
  timeout: 30000, // 30 seconds
  retryAttempts: 3,
  retryDelay: 1000, // 1 second
};

// Standard Headers
const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'X-API-Version': '1.0',
  'X-Client-Type': 'web-admin',
  'X-Salon-ID': '{salon-id}',
  'Accept-Language': 'ja', // or 'en'
};

// Authentication Header
const AUTH_HEADER = {
  'Authorization': 'Bearer {jwt-token}',
};
```

### Response Format

```typescript
// Standard Success Response
interface ApiResponse<T> {
  success: true;
  data: T;
  metadata?: {
    timestamp: string;
    requestId: string;
    version: string;
  };
}

// Standard Error Response
interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
    timestamp: string;
    requestId: string;
  };
}

// Paginated Response
interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
  metadata?: ResponseMetadata;
}
```

---

## Authentication Endpoints

### POST /api/v1/auth/login
**Purpose**: Owner login to Web Admin

```typescript
// Request
interface LoginRequest {
  email: string;
  password: string;
  twoFactorCode?: string; // If 2FA enabled
}

// Response
interface LoginResponse {
  success: true;
  data: {
    user: {
      id: string;
      email: string;
      name: string;
      salonId: string;
      language: 'ja' | 'en';
    };
    session: {
      accessToken: string;
      refreshToken: string;
      expiresIn: number; // seconds
      expiresAt: string; // ISO 8601
    };
    salon: {
      id: string;
      name: string;
      plan: 'starter' | 'professional' | 'enterprise';
    };
  };
}

// Error Codes
- AUTH001: Invalid credentials
- AUTH002: Account locked
- AUTH003: Two-factor required
- AUTH004: Two-factor invalid
```

### POST /api/v1/auth/logout
**Purpose**: End owner session

```typescript
// Request
interface LogoutRequest {
  refreshToken: string;
}

// Response
interface LogoutResponse {
  success: true;
  data: {
    message: string;
  };
}
```

### POST /api/v1/auth/refresh
**Purpose**: Refresh access token

```typescript
// Request
interface RefreshRequest {
  refreshToken: string;
}

// Response
interface RefreshResponse {
  success: true;
  data: {
    accessToken: string;
    expiresIn: number;
    expiresAt: string;
  };
}
```

---

## Dashboard Endpoints

### GET /api/v1/dashboard/metrics
**Purpose**: Get real-time dashboard metrics

```typescript
// Query Parameters
interface MetricsQuery {
  period?: 'today' | 'week' | 'month' | 'year';
  compareWith?: 'yesterday' | 'lastWeek' | 'lastMonth' | 'lastYear';
}

// Response
interface MetricsResponse {
  success: true;
  data: {
    revenue: {
      current: number;
      previous: number;
      change: number; // percentage
      target?: number;
    };
    bookings: {
      total: number;
      confirmed: number;
      pending: number;
      completed: number;
      noShow: number;
    };
    customers: {
      new: number;
      returning: number;
      total: number;
      retention: number; // percentage
    };
    staff: {
      active: number;
      utilization: number; // percentage
      topPerformer: {
        id: string;
        name: string;
        revenue: number;
      };
    };
  };
}
```

### GET /api/v1/dashboard/analytics
**Purpose**: Get detailed analytics data

```typescript
// Query Parameters
interface AnalyticsQuery {
  startDate: string; // YYYY-MM-DD
  endDate: string;
  metrics: ('revenue' | 'bookings' | 'customers' | 'services')[];
  groupBy?: 'day' | 'week' | 'month';
}

// Response
interface AnalyticsResponse {
  success: true;
  data: {
    revenue: {
      series: TimeSeriesData[];
      total: number;
      average: number;
    };
    bookings: {
      series: TimeSeriesData[];
      byStatus: Record<string, number>;
    };
    customers: {
      acquisition: TimeSeriesData[];
      retention: TimeSeriesData[];
    };
    services: {
      popular: ServiceRanking[];
      revenue: ServiceRevenue[];
    };
  };
}

interface TimeSeriesData {
  date: string;
  value: number;
}
```

---

## Staff Management Endpoints

### GET /api/v1/staff
**Purpose**: List all staff members

```typescript
// Query Parameters
interface StaffListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: 'stylist' | 'assistant' | 'receptionist';
  status?: 'active' | 'inactive';
  sortBy?: 'name' | 'revenue' | 'utilization';
  sortOrder?: 'asc' | 'desc';
}

// Response
interface StaffListResponse extends PaginatedResponse<StaffMember> {}

interface StaffMember {
  id: string;
  name: string;
  nameKana: string;
  email: string;
  phone: string;
  role: string;
  status: 'active' | 'inactive';
  hireDate: string;
  metrics: {
    monthlyRevenue: number;
    utilization: number;
    customerSatisfaction: number;
  };
}
```

### POST /api/v1/staff
**Purpose**: Create new staff member

```typescript
// Request
interface CreateStaffRequest {
  name: string;
  nameKana: string;
  email: string;
  phone: string;
  role: 'stylist' | 'assistant' | 'receptionist';
  employmentType: 'full-time' | 'part-time' | 'contract';
  hireDate: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  tabletAccess: boolean;
  permissions: string[];
}

// Response
interface CreateStaffResponse {
  success: true;
  data: {
    staff: StaffMember;
    credentials: {
      temporaryPassword: string;
      loginUrl: string;
    };
  };
}
```

### PUT /api/v1/staff/{id}
**Purpose**: Update staff member

```typescript
// Request
interface UpdateStaffRequest extends Partial<CreateStaffRequest> {}

// Response
interface UpdateStaffResponse {
  success: true;
  data: {
    staff: StaffMember;
  };
}
```

### GET /api/v1/staff/{id}/schedule
**Purpose**: Get staff schedule

```typescript
// Query Parameters
interface ScheduleQuery {
  startDate: string;
  endDate: string;
}

// Response
interface ScheduleResponse {
  success: true;
  data: {
    schedule: {
      date: string;
      shifts: Shift[];
      appointments: Appointment[];
    }[];
  };
}

interface Shift {
  start: string; // HH:MM
  end: string;
  breakStart?: string;
  breakEnd?: string;
}
```

### PUT /api/v1/staff/{id}/schedule
**Purpose**: Update staff schedule

```typescript
// Request
interface UpdateScheduleRequest {
  date: string;
  shifts: Shift[];
}

// Response
interface UpdateScheduleResponse {
  success: true;
  data: {
    schedule: DailySchedule;
  };
}
```

---

## Service & Product Catalog Endpoints

### GET /api/v1/services
**Purpose**: List all services

```typescript
// Response
interface ServicesResponse {
  success: true;
  data: {
    categories: ServiceCategory[];
    services: Service[];
  };
}

interface ServiceCategory {
  id: string;
  name: string;
  displayOrder: number;
  icon?: string;
  color?: string;
}

interface Service {
  id: string;
  categoryId: string;
  name: string;
  nameKana: string;
  description?: string;
  price: number;
  duration: number; // minutes
  isActive: boolean;
  displayOrder: number;
  requiredProducts?: string[];
}
```

### POST /api/v1/services
**Purpose**: Create new service

```typescript
// Request
interface CreateServiceRequest {
  categoryId: string;
  name: string;
  nameKana: string;
  description?: string;
  price: number;
  duration: number;
  processingTime: number;
  cleanupTime: number;
  requiredProducts?: string[];
  isOnlineBookable: boolean;
}

// Response
interface CreateServiceResponse {
  success: true;
  data: {
    service: Service;
  };
}
```

### GET /api/v1/products
**Purpose**: List all products

```typescript
// Query Parameters
interface ProductsQuery {
  category?: string;
  inStock?: boolean;
  search?: string;
}

// Response
interface ProductsResponse {
  success: true;
  data: {
    categories: ProductCategory[];
    products: Product[];
  };
}

interface Product {
  id: string;
  categoryId: string;
  name: string;
  brand: string;
  sku: string;
  barcode?: string;
  costPrice: number;
  retailPrice: number;
  currentStock: number;
  minStock: number;
  isActive: boolean;
}
```

---

## Customer Management Endpoints

### GET /api/v1/customers
**Purpose**: List customers with search

```typescript
// Query Parameters
interface CustomersQuery {
  page?: number;
  pageSize?: number;
  search?: string; // Name, phone, email
  category?: string;
  lastVisitFrom?: string;
  lastVisitTo?: string;
  sortBy?: 'name' | 'lastVisit' | 'totalSpent' | 'visits';
  sortOrder?: 'asc' | 'desc';
}

// Response
interface CustomersResponse extends PaginatedResponse<Customer> {}

interface Customer {
  id: string;
  name: string;
  nameKana: string;
  phone: string;
  email?: string;
  category?: string;
  tags: string[];
  firstVisit: string;
  lastVisit: string;
  totalVisits: number;
  lifetimeValue: number;
  averageSpend: number;
  preferredStaff?: string;
}
```

### GET /api/v1/customers/{id}
**Purpose**: Get customer details

```typescript
// Response
interface CustomerDetailResponse {
  success: true;
  data: {
    customer: Customer;
    preferences: {
      services: string[];
      products: string[];
      appointmentTimes: string[];
      communicationMethod: 'phone' | 'email' | 'line';
    };
    hairProfile: {
      type: string;
      condition: string;
      concerns: string[];
      allergies: string[];
    };
    stats: {
      totalSpent: number;
      averageSpend: number;
      visitFrequency: number; // days
      cancellationRate: number; // percentage
      favoriteService: string;
    };
  };
}
```

### GET /api/v1/customers/{id}/history
**Purpose**: Get customer service history

```typescript
// Query Parameters
interface HistoryQuery {
  page?: number;
  pageSize?: number;
  startDate?: string;
  endDate?: string;
}

// Response
interface HistoryResponse extends PaginatedResponse<ServiceHistory> {}

interface ServiceHistory {
  id: string;
  date: string;
  services: string[];
  products: string[];
  staff: string;
  totalAmount: number;
  notes?: string;
  photos?: string[];
}
```

### POST /api/v1/customers/{id}/notes
**Purpose**: Add customer note

```typescript
// Request
interface AddNoteRequest {
  content: string;
  type: 'general' | 'medical' | 'preference' | 'complaint';
  visibility: 'all' | 'management' | 'private';
}

// Response
interface AddNoteResponse {
  success: true;
  data: {
    note: {
      id: string;
      content: string;
      type: string;
      createdBy: string;
      createdAt: string;
    };
  };
}
```

### POST /api/v1/customers/{id}/photos
**Purpose**: Upload customer photo

```typescript
// Request (multipart/form-data)
interface UploadPhotoRequest {
  photo: File;
  type: 'before' | 'after';
  serviceId?: string;
  caption?: string;
}

// Response
interface UploadPhotoResponse {
  success: true;
  data: {
    photo: {
      id: string;
      url: string;
      thumbnailUrl: string;
      type: string;
      uploadedAt: string;
    };
  };
}
```

---

## Appointment Endpoints

### GET /api/v1/appointments
**Purpose**: List appointments

```typescript
// Query Parameters
interface AppointmentsQuery {
  date?: string;
  startDate?: string;
  endDate?: string;
  staffId?: string;
  customerId?: string;
  status?: AppointmentStatus;
  page?: number;
  pageSize?: number;
}

// Response
interface AppointmentsResponse extends PaginatedResponse<Appointment> {}

interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  staffId: string;
  staffName: string;
  services: AppointmentService[];
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
  source: 'tablet' | 'web' | 'online';
}

interface AppointmentService {
  id: string;
  name: string;
  duration: number;
  price: number;
}

type AppointmentStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled' | 'no-show';
```

### POST /api/v1/appointments
**Purpose**: Create new appointment

```typescript
// Request
interface CreateAppointmentRequest {
  customerId: string;
  staffId: string;
  services: string[]; // Service IDs
  startTime: string;
  notes?: string;
  sendConfirmation?: boolean;
}

// Response
interface CreateAppointmentResponse {
  success: true;
  data: {
    appointment: Appointment;
    conflicts?: ConflictInfo[];
  };
}

interface ConflictInfo {
  type: 'staff' | 'customer';
  existingAppointment: Appointment;
}
```

### PUT /api/v1/appointments/{id}
**Purpose**: Update appointment

```typescript
// Request
interface UpdateAppointmentRequest {
  startTime?: string;
  staffId?: string;
  services?: string[];
  status?: AppointmentStatus;
  notes?: string;
}

// Response
interface UpdateAppointmentResponse {
  success: true;
  data: {
    appointment: Appointment;
  };
}
```

### GET /api/v1/appointments/availability
**Purpose**: Check available time slots

```typescript
// Query Parameters
interface AvailabilityQuery {
  date: string;
  staffId?: string;
  serviceId: string;
  duration?: number; // Override service duration
}

// Response
interface AvailabilityResponse {
  success: true;
  data: {
    availableSlots: TimeSlot[];
    businessHours: {
      open: string;
      close: string;
    };
  };
}

interface TimeSlot {
  start: string;
  end: string;
  staffId?: string;
  staffName?: string;
}
```

---

## Inventory Endpoints

### GET /api/v1/inventory
**Purpose**: Get current inventory levels

```typescript
// Query Parameters
interface InventoryQuery {
  category?: string;
  lowStock?: boolean;
  search?: string;
}

// Response
interface InventoryResponse {
  success: true;
  data: {
    items: InventoryItem[];
    summary: {
      totalItems: number;
      totalValue: number;
      lowStockItems: number;
      outOfStockItems: number;
    };
  };
}

interface InventoryItem {
  productId: string;
  productName: string;
  category: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unitCost: number;
  totalValue: number;
  lastRestocked: string;
  status: 'normal' | 'low' | 'out';
}
```

### POST /api/v1/inventory/movements
**Purpose**: Record inventory movement

```typescript
// Request
interface MovementRequest {
  productId: string;
  type: 'purchase' | 'sale' | 'adjustment' | 'return' | 'damage';
  quantity: number; // Positive for in, negative for out
  reference?: string;
  notes?: string;
}

// Response
interface MovementResponse {
  success: true;
  data: {
    movement: {
      id: string;
      productId: string;
      type: string;
      quantity: number;
      previousStock: number;
      currentStock: number;
      createdAt: string;
      createdBy: string;
    };
  };
}
```

### GET /api/v1/inventory/alerts
**Purpose**: Get inventory alerts

```typescript
// Response
interface AlertsResponse {
  success: true;
  data: {
    alerts: InventoryAlert[];
  };
}

interface InventoryAlert {
  id: string;
  type: 'low_stock' | 'out_of_stock' | 'expiring';
  productId: string;
  productName: string;
  currentStock: number;
  minStock: number;
  severity: 'info' | 'warning' | 'critical';
  createdAt: string;
}
```

---

## Campaign Management Endpoints

### GET /api/v1/campaigns
**Purpose**: List all campaigns

```typescript
// Query Parameters
interface CampaignsQuery {
  status?: 'active' | 'scheduled' | 'expired';
  type?: 'discount' | 'bundle' | 'loyalty';
}

// Response
interface CampaignsResponse {
  success: true;
  data: {
    campaigns: Campaign[];
  };
}

interface Campaign {
  id: string;
  name: string;
  description: string;
  type: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  startDate: string;
  endDate: string;
  conditions: CampaignConditions;
  autoApply: boolean;
  isActive: boolean;
  usage: {
    count: number;
    revenue: number;
    savings: number;
  };
}

interface CampaignConditions {
  minPurchase?: number;
  customerType?: string[];
  services?: string[];
  products?: string[];
}
```

### POST /api/v1/campaigns
**Purpose**: Create new campaign

```typescript
// Request
interface CreateCampaignRequest {
  name: string;
  description: string;
  type: 'discount' | 'bundle' | 'loyalty';
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  startDate: string;
  endDate: string;
  conditions?: CampaignConditions;
  autoApply: boolean;
}

// Response
interface CreateCampaignResponse {
  success: true;
  data: {
    campaign: Campaign;
  };
}
```

### GET /api/v1/campaigns/{id}/performance
**Purpose**: Get campaign performance metrics

```typescript
// Response
interface CampaignPerformanceResponse {
  success: true;
  data: {
    summary: {
      totalUsage: number;
      totalRevenue: number;
      totalDiscount: number;
      averageOrderValue: number;
      conversionRate: number;
      roi: number;
    };
    dailyMetrics: {
      date: string;
      usage: number;
      revenue: number;
      discount: number;
    }[];
    customerSegments: {
      segment: string;
      usage: number;
      revenue: number;
    }[];
  };
}
```

---

## Reporting Endpoints

### GET /api/v1/reports/sales
**Purpose**: Generate sales report

```typescript
// Query Parameters
interface SalesReportQuery {
  startDate: string;
  endDate: string;
  groupBy?: 'day' | 'week' | 'month';
  breakdown?: ('service' | 'product' | 'staff' | 'payment')[];
}

// Response
interface SalesReportResponse {
  success: true;
  data: {
    summary: {
      totalRevenue: number;
      totalTransactions: number;
      averageTransaction: number;
      taxCollected: number;
    };
    series: {
      date: string;
      revenue: number;
      transactions: number;
    }[];
    breakdown?: {
      services?: ServiceRevenue[];
      products?: ProductRevenue[];
      staff?: StaffRevenue[];
      payments?: PaymentRevenue[];
    };
  };
}
```

### GET /api/v1/reports/tax
**Purpose**: Generate tax report

```typescript
// Query Parameters
interface TaxReportQuery {
  year: number;
  month?: number;
}

// Response
interface TaxReportResponse {
  success: true;
  data: {
    period: string;
    summary: {
      grossSales: number;
      taxableSales: number;
      taxExemptSales: number;
      consumptionTax: number; // 10%
      netSales: number;
    };
    details: {
      date: string;
      grossSales: number;
      tax: number;
      netSales: number;
    }[];
  };
}
```

### GET /api/v1/reports/staff-commission
**Purpose**: Get calculated staff commissions for review and approval

```typescript
// Query Parameters
interface CommissionReportQuery {
  year: number;
  month: number;
  staffId?: string;  // Optional: filter by specific staff
  status?: 'calculating' | 'pending_approval' | 'approved' | 'paid';
}

// Response
interface CommissionReportResponse {
  success: true;
  data: {
    period: string;  // "2025-01"
    status: 'calculating' | 'pending_approval' | 'approved' | 'paid';
    commissions: StaffCommission[];
    totals: {
      totalSales: number;
      totalServiceSales: number;
      totalProductSales: number;
      totalCommission: number;
      averageCommissionRate: number;
    };
  };
}

interface StaffCommission {
  staffId: string;
  staffName: string;
  role: 'junior_stylist' | 'stylist' | 'senior_stylist' | 'manager';
  
  // Sales breakdown
  sales: {
    services: number;
    products: number;
    total: number;
    transactionCount: number;
  };
  
  // Commission calculation
  commission: {
    baseRate: number;           // Role-based rate (e.g., 35%)
    baseAmount: number;         // Calculated base commission
    tierBonus: number;          // Performance tier bonus amount
    tierBonusRate: number;      // Tier bonus rate (e.g., 8%)
    adjustments: number;        // Manual adjustments
    total: number;              // Final commission amount
  };
  
  // Performance tier
  performanceTier: 'bronze' | 'silver' | 'gold' | 'platinum' | null;
  
  // Approval status
  approvalStatus: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: string;
}
```

### POST /api/v1/admin/commission/approve
**Purpose**: Approve monthly commission calculations

```typescript
// Request
interface CommissionApprovalRequest {
  year: number;
  month: number;
  staffIds: string[];  // Staff IDs to approve (or 'all')
  notes?: string;      // Optional approval notes
}

// Response
interface CommissionApprovalResponse {
  success: true;
  data: {
    approved: number;    // Number of staff approved
    period: string;
    approvedBy: string;
    approvedAt: string;
  };
}
```

### POST /api/v1/admin/commission/adjust
**Purpose**: Add manual adjustment to staff commission

```typescript
// Request
interface CommissionAdjustmentRequest {
  staffId: string;
  year: number;
  month: number;
  adjustmentAmount: number;  // Positive or negative
  reason: string;            // Required explanation
}

// Response
interface CommissionAdjustmentResponse {
  success: true;
  data: {
    staffId: string;
    previousTotal: number;
    adjustment: number;
    newTotal: number;
    adjustedBy: string;
    adjustedAt: string;
  };
}
```

### GET /api/v1/admin/commission/rules
**Purpose**: Get current commission configuration

```typescript
// Response
interface CommissionRulesResponse {
  success: true;
  data: {
    salonId: string;
    baseRates: {
      junior_stylist: number;
      stylist: number;
      senior_stylist: number;
      manager: number;
    };
    productRate: number;
    performanceTiers: {
      bronze: { thresholdMin: number; thresholdMax: number; bonusRate: number; };
      silver: { thresholdMin: number; thresholdMax: number; bonusRate: number; };
      gold: { thresholdMin: number; thresholdMax: number; bonusRate: number; };
      platinum: { thresholdMin: number; bonusRate: number; };
    };
    preferences: {
      calculateOnDiscountedPrice: boolean;
      includeRefundsInMonthly: boolean;
      requireOwnerApproval: boolean;
    };
    lastUpdated: string;
    updatedBy: string;
  };
}
```

### PUT /api/v1/admin/commission/rules
**Purpose**: Update commission configuration (Owner only)

```typescript
// Request
interface CommissionRulesUpdateRequest {
  baseRates?: {
    junior_stylist?: number;
    stylist?: number;
    senior_stylist?: number;
    manager?: number;
  };
  productRate?: number;
  performanceTiers?: {
    bronze?: { thresholdMin: number; thresholdMax: number; bonusRate: number; };
    silver?: { thresholdMin: number; thresholdMax: number; bonusRate: number; };
    gold?: { thresholdMin: number; thresholdMax: number; bonusRate: number; };
    platinum?: { thresholdMin: number; bonusRate: number; };
  };
  preferences?: {
    calculateOnDiscountedPrice?: boolean;
    includeRefundsInMonthly?: boolean;
    requireOwnerApproval?: boolean;
  };
}

// Response
interface CommissionRulesUpdateResponse {
  success: true;
  data: {
    updated: true;
    effectiveDate: string;  // When new rules take effect
    previousRules: object;  // Backup of previous configuration
  };
}

// Validation Rules
interface ValidationRules {
  baseRates: "0-100%";
  productRate: "0-100%";
  tierBonusRates: "0-50%";
  thresholds: "Must be positive integers";
  tierOrder: "Bronze < Silver < Gold < Platinum";
}
```

### GET /api/v1/admin/commission/export
**Purpose**: Export commission data for payroll processing

```typescript
// Query Parameters
interface CommissionExportQuery {
  year: number;
  month: number;
  format: 'csv' | 'xlsx' | 'pdf';
  includeDetails?: boolean;      // Include transaction-level details
  japaneseTaxFormat?: boolean;   // Format for Japanese tax reporting
}

// Response: File download
// CSV Format Example:
/*
Staff Name,Role,Total Sales,Base Commission,Tier Bonus,Adjustments,Total Commission,Performance Tier
田中 太郎,Senior Stylist,850000,297500,68000,0,365500,Gold
佐藤 花子,Stylist,520000,156000,26000,0,182000,Silver
*/
```

### POST /api/v1/webhook/transaction-complete
**Purpose**: Webhook endpoint for POS to record commission data

```typescript
// Request (from POS)
interface TransactionWebhookRequest {
  transactionId: string;
  salonId: string;
  staffId: string;          // Primary staff member
  transactionDate: string;
  
  services: Array<{
    id: string;
    name: string;
    category: string;
    originalPrice: number;
    discountAmount: number;
    finalPrice: number;
  }>;
  
  products: Array<{
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    totalAmount: number;
  }>;
  
  subtotal: number;
  discountTotal: number;
  taxAmount: number;
  totalAmount: number;
  
  paymentMethod: string;
  tips: number;              // Not included in commission
  nominationFee: number;     // Not included in commission
}

// Response
interface TransactionWebhookResponse {
  success: true;
  data: {
    recorded: true;
    commissionId: string;
    calculatedAmount: number;  // For internal verification only
  };
}
```

### POST /api/v1/webhook/transaction-refunded
**Purpose**: Webhook endpoint for handling refunds and commission reversals

```typescript
// Request (from POS)
interface RefundWebhookRequest {
  originalTransactionId: string;
  refundTransactionId: string;
  salonId: string;
  staffId: string;
  refundAmount: number;
  refundType: 'full' | 'partial';
  refundDate: string;
  reason?: string;
}

// Response
interface RefundWebhookResponse {
  success: true;
  data: {
    reversed: true;
    reversalAmount: number;
    affectedPeriod: string;  // Which month's commission is affected
  };
}
```

### POST /api/v1/reports/export
**Purpose**: Export report data

```typescript
// Request
interface ExportReportRequest {
  reportType: 'sales' | 'customers' | 'inventory' | 'tax' | 'commission';
  format: 'csv' | 'xlsx' | 'pdf';
  parameters: Record<string, any>; // Report-specific parameters
  language: 'ja' | 'en';
}

// Response
interface ExportReportResponse {
  success: true;
  data: {
    downloadUrl: string;
    expiresAt: string;
    fileSize: number;
    fileName: string;
  };
}
```

---

## System Endpoints

### GET /api/v1/system/config
**Purpose**: Get system configuration

```typescript
// Response
interface ConfigResponse {
  success: true;
  data: {
    business: BusinessConfig;
    booking: BookingConfig;
    tax: TaxConfig;
    notifications: NotificationConfig;
  };
}

interface BusinessConfig {
  name: string;
  address: Address;
  phone: string;
  email: string;
  businessHours: Record<string, DayHours>;
  holidays: string[];
}

interface BookingConfig {
  advanceBookingDays: number;
  minNoticeHours: number;
  maxBookingsPerCustomer: number;
  cancellationWindowHours: number;
}
```

### PUT /api/v1/system/config
**Purpose**: Update system configuration

```typescript
// Request
interface UpdateConfigRequest {
  section: 'business' | 'booking' | 'tax' | 'notifications';
  config: any; // Section-specific config
}

// Response
interface UpdateConfigResponse {
  success: true;
  data: {
    config: any;
    updatedAt: string;
  };
}
```

### GET /api/v1/system/health
**Purpose**: System health check

```typescript
// Response
interface HealthResponse {
  success: true;
  data: {
    status: 'healthy' | 'degraded' | 'critical';
    components: {
      database: ComponentHealth;
      storage: ComponentHealth;
      realtime: ComponentHealth;
      tablets: TabletsHealth;
    };
    uptime: number; // seconds
    version: string;
  };
}

interface ComponentHealth {
  status: 'healthy' | 'degraded' | 'down';
  latency?: number;
  error?: string;
}

interface TabletsHealth {
  connected: number;
  total: number;
  devices: {
    id: string;
    name: string;
    status: 'online' | 'offline';
    lastSeen: string;
  }[];
}
```

### POST /api/v1/system/backup
**Purpose**: Trigger manual backup

```typescript
// Request
interface BackupRequest {
  includePhotos: boolean;
  encryption: boolean;
  notifyEmail?: string;
}

// Response
interface BackupResponse {
  success: true;
  data: {
    backupId: string;
    status: 'initiated' | 'in_progress';
    estimatedTime: number; // seconds
    size: number; // bytes
  };
}
```

### GET /api/v1/system/audit
**Purpose**: Get audit logs

```typescript
// Query Parameters
interface AuditQuery {
  startDate?: string;
  endDate?: string;
  userId?: string;
  action?: string;
  entity?: string;
  page?: number;
  pageSize?: number;
}

// Response
interface AuditResponse extends PaginatedResponse<AuditLog> {}

interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  entity: string;
  entityId?: string;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  ipAddress: string;
  userAgent: string;
}
```

---

## WebSocket Events

### Real-time Event Subscriptions

```typescript
// WebSocket Connection
const ws = new WebSocket('wss://api.salonx.jp/v1/realtime');

// Authentication
ws.send(JSON.stringify({
  type: 'auth',
  token: '{jwt-token}'
}));

// Subscribe to channels
ws.send(JSON.stringify({
  type: 'subscribe',
  channels: [
    'metrics',
    'appointments',
    'inventory',
    'tablets'
  ]
}));

// Event Types
interface WebSocketEvent {
  channel: string;
  event: string;
  data: any;
  timestamp: string;
}

// Metrics Update Event
interface MetricsUpdateEvent extends WebSocketEvent {
  channel: 'metrics';
  event: 'update';
  data: {
    type: 'revenue' | 'booking' | 'customer';
    value: any;
  };
}

// Appointment Event
interface AppointmentEvent extends WebSocketEvent {
  channel: 'appointments';
  event: 'created' | 'updated' | 'cancelled';
  data: Appointment;
}

// Inventory Alert Event
interface InventoryAlertEvent extends WebSocketEvent {
  channel: 'inventory';
  event: 'low_stock' | 'out_of_stock';
  data: InventoryAlert;
}

// Tablet Status Event
interface TabletStatusEvent extends WebSocketEvent {
  channel: 'tablets';
  event: 'connected' | 'disconnected' | 'sync_error';
  data: {
    deviceId: string;
    deviceName: string;
    status: string;
    details?: any;
  };
}
```

---

## Rate Limiting

```typescript
// Rate Limit Headers
interface RateLimitHeaders {
  'X-RateLimit-Limit': string;      // 100
  'X-RateLimit-Remaining': string;  // 95
  'X-RateLimit-Reset': string;       // Unix timestamp
}

// Rate Limits by Endpoint
const RATE_LIMITS = {
  // Authentication
  '/auth/login': '5 per minute',
  '/auth/refresh': '10 per minute',
  
  // Read Operations
  'GET /api/*': '100 per minute',
  
  // Write Operations
  'POST /api/*': '30 per minute',
  'PUT /api/*': '30 per minute',
  'DELETE /api/*': '10 per minute',
  
  // Reports
  '/reports/*': '10 per minute',
  
  // Exports
  '/export/*': '5 per hour',
  
  // Backups
  '/system/backup': '1 per hour'
};
```

---

## Error Codes Reference

```typescript
enum ErrorCodes {
  // Authentication (AUTH)
  AUTH001 = 'Invalid credentials',
  AUTH002 = 'Account locked',
  AUTH003 = 'Session expired',
  AUTH004 = 'Two-factor required',
  AUTH005 = 'Insufficient permissions',
  
  // Validation (VAL)
  VAL001 = 'Missing required field',
  VAL002 = 'Invalid format',
  VAL003 = 'Value out of range',
  VAL004 = 'Duplicate entry',
  
  // Business Logic (BIZ)
  BIZ001 = 'Resource not found',
  BIZ002 = 'Operation not allowed',
  BIZ003 = 'Conflict detected',
  BIZ004 = 'Quota exceeded',
  BIZ005 = 'Dependency exists',
  
  // System (SYS)
  SYS001 = 'Internal server error',
  SYS002 = 'Database error',
  SYS003 = 'External service error',
  SYS004 = 'Rate limit exceeded',
  SYS005 = 'Maintenance mode',
}
```