# SalonX Web Admin Feature Specifications
## Version 1.0 - January 2025

---

## 1. Dashboard & Analytics

### 1.1 Real-time Dashboard

#### Overview
The dashboard provides salon owners with comprehensive, real-time business intelligence. It serves as the command center, displaying salon-wide metrics that are a superset of the tablet dashboard.

#### Key Metrics Cards

```typescript
interface DashboardMetrics {
  // Revenue Metrics
  todayRevenue: {
    value: number;
    change: number; // % from yesterday
    target: number;
    targetProgress: number; // %
  };
  
  // Booking Metrics
  todayBookings: {
    total: number;
    confirmed: number;
    pending: number;
    completed: number;
    noShow: number;
  };
  
  // Customer Metrics
  newCustomers: {
    today: number;
    week: number;
    month: number;
    retention: number; // %
  };
  
  // Staff Metrics
  staffUtilization: {
    average: number; // %
    byStaff: StaffUtilization[];
    capacity: number; // available slots
  };
  
  // Service Metrics
  popularServices: {
    rank: number;
    name: string;
    count: number;
    revenue: number;
  }[];
}
```

#### Real-time Updates
- WebSocket subscriptions for instant updates
- Auto-refresh every 60 seconds as fallback
- Visual indicators for data freshness
- Animation on metric changes

#### Dashboard Layout
```
┌─────────────────────────────────────────────────────┐
│  Revenue Today        Bookings        New Customers │
│  ¥256,800            24/30            8             │
│  ↑12.5%              80% capacity     ↑2 from yesterday│
├─────────────────────────────────────────────────────┤
│  Revenue Trend (30 days)    │  Staff Performance     │
│  [Line Chart]               │  [Bar Chart]           │
├─────────────────────────────────────────────────────┤
│  Service Popularity         │  Peak Hours Analysis   │
│  [Pie Chart]               │  [Heatmap]             │
├─────────────────────────────────────────────────────┤
│  Upcoming Appointments      │  System Alerts         │
│  [List View]               │  [Alert Cards]         │
└─────────────────────────────────────────────────────┘
```

### 1.2 Advanced Analytics

#### Sales Analytics
```typescript
interface SalesAnalytics {
  // Time-based Analysis
  trends: {
    daily: TrendData[];
    weekly: TrendData[];
    monthly: TrendData[];
    yearly: TrendData[];
  };
  
  // Comparative Analysis
  comparisons: {
    periodOverPeriod: ComparisonData;
    yearOverYear: ComparisonData;
    targetVsActual: ComparisonData;
  };
  
  // Breakdown Analysis
  breakdown: {
    byService: ServiceRevenue[];
    byProduct: ProductRevenue[];
    byStaff: StaffRevenue[];
    byPaymentMethod: PaymentRevenue[];
  };
  
  // Forecasting
  forecast: {
    nextWeek: ForecastData;
    nextMonth: ForecastData;
    seasonalTrends: SeasonalData[];
  };
}
```

#### Customer Analytics
- Customer acquisition trends
- Retention and churn analysis
- Lifetime value calculations
- Visit frequency patterns
- Service preference analysis
- Demographic insights

#### Service Analytics
- Service popularity rankings
- Average service duration
- Service combination patterns
- Pricing optimization suggestions
- Seasonal demand patterns

#### Staff Performance Analytics
- Individual performance metrics
- Commission calculations
- Productivity trends
- Customer satisfaction scores
- Training needs analysis

---

## 2. Staff Management

### 2.1 Staff Profiles

#### Profile Management
```typescript
interface StaffProfile {
  // Basic Information
  id: string;
  name: string;
  email: string;
  phone: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  
  // Professional Information
  role: 'stylist' | 'assistant' | 'receptionist';
  employmentType: 'full-time' | 'part-time' | 'contract';
  hireDate: Date;
  licenseNumber?: string;
  specializations: string[];
  
  // Access & Permissions
  tabletAccess: boolean;
  accessLevel: 'basic' | 'advanced';
  allowedFeatures: string[];
  
  // Performance Metrics
  metrics: {
    monthlyRevenue: number;
    customerSatisfaction: number;
    rebookingRate: number;
    averageServiceTime: number;
  };
}
```

### 2.2 Staff Onboarding

#### Onboarding Workflow
1. **Profile Creation**
   - Basic information entry
   - Document upload (license, ID)
   - Emergency contact setup

2. **System Access Setup**
   - Generate tablet credentials
   - Assign permissions
   - Device registration

3. **Training Assignment**
   - System tutorial completion
   - Service menu familiarization
   - Policy acknowledgment

4. **Schedule Setup**
   - Default shift patterns
   - Break time preferences
   - Availability constraints

### 2.3 Schedule Management

#### Schedule Templates
```typescript
interface ScheduleTemplate {
  name: string; // "通常シフト", "週末シフト"
  pattern: {
    monday: Shift[];
    tuesday: Shift[];
    wednesday: Shift[];
    thursday: Shift[];
    friday: Shift[];
    saturday: Shift[];
    sunday: Shift[];
  };
  
  breaks: {
    lunch: TimeSlot;
    other: TimeSlot[];
  };
}

interface Shift {
  start: string; // "09:00"
  end: string;   // "18:00"
  capacity: number; // simultaneous appointments
}
```

#### Schedule Features
- Drag-and-drop schedule editor
- Recurring shift patterns
- Holiday and vacation management
- Shift swap requests (future)
- Overtime tracking
- Break time enforcement

### 2.4 Performance Tracking

#### KPI Dashboard
- Monthly revenue generation
- Service count and variety
- Customer retention rate
- Average ticket size
- Product sales performance
- Punctuality and attendance

#### Commission Management

##### Overview
The commission management system allows salon owners to configure role-based commission rates, performance tiers, and approval workflows. All commission configuration is exclusive to the Web Admin portal, with calculated results visible in the Staff App after approval.

##### Commission Configuration UI

```typescript
interface CommissionConfiguration {
  // Base rates by role (owner-configurable)
  baseRates: {
    junior_stylist: number;     // Default: 25%
    stylist: number;            // Default: 30%
    senior_stylist: number;     // Default: 35%
    manager: number;            // Default: 40%
  };
  
  // Product commission
  productCommission: {
    rate: number;               // Default: 10%
    applyToAllProducts: boolean;
    exceptions?: ProductException[];
  };
  
  // Performance tier bonuses
  performanceTiers: {
    bronze: {
      name: 'ブロンズ';
      thresholdMin: number;     // Default: ¥300,000
      thresholdMax: number;     // Default: ¥499,999
      bonusRate: number;        // Default: +2%
    };
    silver: {
      name: 'シルバー';
      thresholdMin: number;     // Default: ¥500,000
      thresholdMax: number;     // Default: ¥799,999
      bonusRate: number;        // Default: +5%
    };
    gold: {
      name: 'ゴールド';
      thresholdMin: number;     // Default: ¥800,000
      thresholdMax: number;     // Default: ¥999,999
      bonusRate: number;        // Default: +8%
    };
    platinum: {
      name: 'プラチナ';
      thresholdMin: number;     // Default: ¥1,000,000+
      bonusRate: number;        // Default: +10%
    };
  };
  
  // Calculation preferences
  preferences: {
    calculateOnDiscountedPrice: boolean; // Default: true
    includeRefundsInMonthly: boolean;   // Default: true
    requireOwnerApproval: boolean;      // Default: true
  };
}
```

##### Commission Configuration Page Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Commission Settings (歩合設定)                 [Save Changes] │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Base Commission Rates (基本歩合率)                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Junior Stylist (ジュニア):     [25] %                │   │
│  │ Stylist (スタイリスト):        [30] %                │   │
│  │ Senior Stylist (シニア):       [35] %                │   │
│  │ Manager (マネージャー):         [40] %                │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  Product Commission (商品歩合)                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ All Products:                  [10] %                │   │
│  │ ☑ Apply to all products uniformly                    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  Performance Tiers (実績ボーナス)                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Bronze:   ¥[300,000] - ¥[499,999]  Bonus: [+2]%    │   │
│  │ Silver:   ¥[500,000] - ¥[799,999]  Bonus: [+5]%    │   │
│  │ Gold:     ¥[800,000] - ¥[999,999]  Bonus: [+8]%    │   │
│  │ Platinum: ¥[1,000,000]+             Bonus: [+10]%   │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  Calculation Settings (計算設定)                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ ☑ Calculate on final price (after discounts)        │   │
│  │ ☑ Include refunds in monthly calculations           │   │
│  │ ☑ Require owner approval for monthly commissions    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  Last Updated: 2025-01-15 14:30 by Owner                    │
└─────────────────────────────────────────────────────────────┘
```

##### Monthly Commission Approval Interface

```typescript
interface MonthlyCommissionApproval {
  // Monthly summary view
  period: {
    year: number;
    month: number;
    status: 'calculating' | 'pending_approval' | 'approved' | 'paid';
  };
  
  // Staff commission list
  staffCommissions: Array<{
    staffId: string;
    staffName: string;
    role: string;
    metrics: {
      totalSales: number;
      serviceSales: number;
      productSales: number;
      transactionCount: number;
    };
    commission: {
      baseAmount: number;
      tierBonus: number;
      adjustments: number;
      totalCommission: number;
    };
    performanceTier: 'bronze' | 'silver' | 'gold' | 'platinum' | null;
    approvalStatus: 'pending' | 'approved' | 'rejected';
  }>;
  
  // Approval actions
  actions: {
    approveAll(): void;
    approveSelected(staffIds: string[]): void;
    addAdjustment(staffId: string, amount: number, reason: string): void;
    exportForPayroll(format: 'csv' | 'xlsx'): void;
  };
}
```

##### Commission Approval Page Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Commission Approval - January 2025        [Export] [Approve All] │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Summary                                                     │
│  Total Sales: ¥3,400,000  |  Total Commission: ¥1,190,000   │
│  Staff Count: 8           |  Status: Pending Approval       │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ □ | Staff Name    | Role    | Sales      | Commission│   │
│  │───┼──────────────┼─────────┼────────────┼───────────│   │
│  │ ☑ | 田中 太郎    | Senior  | ¥850,000   | ¥365,500  │   │
│  │   |              | Gold ⭐  | (35% + 8%) | [Adjust]  │   │
│  │───┼──────────────┼─────────┼────────────┼───────────│   │
│  │ ☑ | 佐藤 花子    | Stylist | ¥520,000   | ¥182,000  │   │
│  │   |              | Silver  | (30% + 5%) | [Adjust]  │   │
│  │───┼──────────────┼─────────┼────────────┼───────────│   │
│  │ ☑ | 山田 次郎    | Junior  | ¥380,000   | ¥102,600  │   │
│  │   |              | Bronze  | (25% + 2%) | [Adjust]  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  [Approve Selected] [Add Adjustment] [View Details]         │
│                                                              │
│  Adjustments Log                                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 2025-01-20: 田中 太郎 +¥5,000 (新規顧客ボーナス)    │   │
│  │ 2025-01-22: 佐藤 花子 -¥2,000 (返金調整)           │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

##### Commission Reports & Analytics

```typescript
interface CommissionReports {
  // Historical analysis
  historicalTrends: {
    period: 'monthly' | 'quarterly' | 'yearly';
    data: Array<{
      period: string;
      totalSales: number;
      totalCommission: number;
      averageCommissionRate: number;
      topPerformer: string;
    }>;
  };
  
  // Staff performance comparison
  staffComparison: {
    metrics: 'sales' | 'commission' | 'efficiency';
    data: Array<{
      staffName: string;
      value: number;
      rank: number;
      trend: 'up' | 'down' | 'stable';
    }>;
  };
  
  // Payroll export
  payrollExport: {
    format: 'csv' | 'xlsx' | 'pdf';
    includeDetails: boolean;
    japaneseTaxFormat: boolean;
  };
}
```

---

## 3. Service & Product Catalog Management

### 3.1 Service Management

#### Service Configuration
```typescript
interface Service {
  // Basic Information
  id: string;
  name: string;
  nameKana: string;
  category: ServiceCategory;
  description: string;
  
  // Pricing
  price: {
    amount: number;
    taxIncluded: boolean;
    validFrom: Date;
    validTo?: Date;
  };
  
  // Duration & Resources
  duration: number; // minutes
  processingTime: number; // active work
  developmentTime: number; // waiting time
  cleanupTime: number; // between appointments
  
  // Requirements
  requiredStaff: StaffRequirement[];
  requiredProducts: ProductRequirement[];
  equipment: string[];
  
  // Display
  displayOrder: number;
  isActive: boolean;
  isOnlineBookable: boolean;
  tags: string[];
}
```

#### Category Management
- Hierarchical category structure
- Custom category creation
- Icon and color assignment
- Display order control

### 3.2 Product Management

#### Product Configuration
```typescript
interface Product {
  // Basic Information
  id: string;
  name: string;
  brand: string;
  sku: string;
  barcode?: string;
  
  // Categorization
  category: ProductCategory;
  type: 'retail' | 'professional' | 'consumable';
  
  // Pricing
  costPrice: number;
  retailPrice: number;
  staffPrice?: number;
  
  // Inventory
  trackInventory: boolean;
  currentStock: number;
  minStock: number;
  maxStock: number;
  
  // Display
  images: string[];
  description: string;
  isActive: boolean;
}
```

---

## 4. CRM & Customer Management

### 4.1 Customer Profiles

#### Comprehensive Customer View
```typescript
interface CustomerProfile {
  // Personal Information
  id: string;
  name: string;
  nameKana: string;
  email?: string;
  phone: string;
  birthdate?: Date;
  gender?: 'male' | 'female' | 'other';
  
  // Preferences
  preferences: {
    stylist?: string;
    services: string[];
    products: string[];
    appointmentTimes: string[];
    communicationMethod: 'phone' | 'email' | 'line';
  };
  
  // Medical/Beauty Information
  hairProfile: {
    type: string;
    condition: string;
    concerns: string[];
    allergies: string[];
  };
  
  // Analytics
  metrics: {
    firstVisit: Date;
    lastVisit: Date;
    totalVisits: number;
    lifetimeValue: number;
    averageSpend: number;
    rebookingRate: number;
  };
  
  // Audit Trail
  lastModified: Date;
  modifiedBy: string;
  viewHistory: AuditEntry[];
}
```

### 4.2 Photo Management

#### Photo Gallery System
- Before/after photo pairs
- Treatment date association
- Service linkage
- Secure storage with encryption
- Thumbnail generation
- APPI-compliant access control

### 4.3 Notes System

#### Note Management with Audit
```typescript
interface CustomerNote {
  id: string;
  customerId: string;
  content: string;
  type: 'general' | 'medical' | 'preference' | 'complaint';
  visibility: 'all' | 'management' | 'private';
  
  // Audit Fields
  createdBy: string;
  createdAt: Date;
  modifiedBy?: string;
  modifiedAt?: Date;
  viewedBy: ViewRecord[];
}

interface ViewRecord {
  userId: string;
  userName: string;
  viewedAt: Date;
  ipAddress: string;
}
```

---

## 5. Calendar & Appointments

### 5.1 Calendar Management

#### Multi-view Calendar
```typescript
interface CalendarView {
  // View Types
  type: 'day' | 'week' | 'month';
  
  // Display Options
  showStaff: boolean;
  showServices: boolean;
  showDuration: boolean;
  colorCoding: 'status' | 'service' | 'staff';
  
  // Filters
  staffFilter: string[];
  serviceFilter: string[];
  statusFilter: AppointmentStatus[];
}
```

### 5.2 Appointment Management

#### Appointment Operations
- Create new appointments
- Edit existing appointments
- Reschedule with conflict check
- Cancel with reason tracking
- Mark as no-show
- Convert walk-in to appointment

#### Online Booking Management
```typescript
interface OnlineBookingSettings {
  enabled: boolean;
  
  availability: {
    daysInAdvance: number; // 30
    minHoursNotice: number; // 4
    maxBookingsPerCustomer: number; // 3
  };
  
  restrictions: {
    newCustomersAllowed: boolean;
    requirePhoneVerification: boolean;
    requireDeposit: boolean;
    blockedDates: Date[];
  };
  
  autoConfirm: {
    enabled: boolean;
    conditions: string[];
  };
}
```

---

## 6. Inventory Management

### 6.1 Stock Management

#### Real-time Inventory Tracking
```typescript
interface InventoryStatus {
  product: Product;
  currentStock: number;
  reserved: number; // for upcoming appointments
  available: number;
  
  movements: {
    date: Date;
    type: 'sale' | 'purchase' | 'adjustment' | 'return';
    quantity: number;
    reference: string;
    performedBy: string;
  }[];
  
  alerts: {
    lowStock: boolean;
    outOfStock: boolean;
    expiringSoon: boolean;
  };
}
```

### 6.2 Stock Adjustments

#### Adjustment Workflow
1. Select products to adjust
2. Enter new quantities or adjustments
3. Provide reason for adjustment
4. Review changes
5. Confirm with password
6. Generate adjustment report

---

## 7. Promotions & Campaign Management

### 7.1 Campaign Creation

#### Campaign Configuration
```typescript
interface Campaign {
  // Basic Information
  id: string;
  name: string;
  description: string;
  type: 'discount' | 'bundle' | 'loyalty' | 'seasonal';
  
  // Scheduling
  startDate: Date;
  endDate: Date;
  activeDays: string[]; // ['monday', 'tuesday']
  activeHours?: TimeRange;
  
  // Discount Rules
  discount: {
    type: 'percentage' | 'fixed';
    value: number;
    maxDiscount?: number;
    applicableTo: 'services' | 'products' | 'both';
    items?: string[]; // specific item IDs
  };
  
  // Conditions
  conditions: {
    minPurchase?: number;
    customerType?: 'new' | 'returning' | 'vip';
    customerTags?: string[];
    requiresCoupon?: string;
  };
  
  // Auto-application
  autoApply: boolean;
  priority: number; // for multiple campaigns
  stackable: boolean;
  
  // Tracking
  usageLimit?: number;
  currentUsage: number;
  performance: CampaignMetrics;
}
```

### 7.2 Campaign Analytics

#### Performance Tracking
- Total revenue generated
- Number of redemptions
- Average discount given
- Customer acquisition
- ROI calculation
- A/B testing results

---

## 8. Reporting System

### 8.1 Financial Reports

#### Sales Reports
```typescript
interface SalesReport {
  period: DateRange;
  
  summary: {
    totalRevenue: number;
    totalTransactions: number;
    averageTransaction: number;
    taxCollected: number;
  };
  
  breakdown: {
    byDay: DailyRevenue[];
    byService: ServiceRevenue[];
    byProduct: ProductRevenue[];
    byStaff: StaffRevenue[];
    byPaymentMethod: PaymentRevenue[];
  };
  
  comparisons: {
    previousPeriod: ComparisonData;
    previousYear: ComparisonData;
  };
}
```

#### Tax Reports (Japanese Compliance)
- Consumption tax (10%) calculations
- Tax-exempt items tracking
- Monthly tax summary
- Annual tax report
- Export for accounting software

### 8.2 Operational Reports

#### Staff Reports
- Individual performance summaries
- Commission calculations with breakdown
- Attendance and punctuality
- Service efficiency metrics
- Customer feedback scores

#### Customer Reports
- New customer acquisition
- Retention and churn analysis
- Lifetime value rankings
- Visit frequency distribution
- Service preference patterns

#### Inventory Reports
- Stock movement history
- Valuation reports
- Wastage and returns
- Reorder suggestions
- Supplier performance

### 8.3 Custom Reports

#### Report Builder
```typescript
interface CustomReport {
  name: string;
  description: string;
  
  // Data Sources
  tables: string[];
  joins: JoinCondition[];
  
  // Filters
  filters: FilterCondition[];
  dateRange: DateRange;
  
  // Grouping
  groupBy: string[];
  orderBy: OrderCondition[];
  
  // Aggregations
  metrics: {
    field: string;
    function: 'sum' | 'avg' | 'count' | 'min' | 'max';
    alias: string;
  }[];
  
  // Output
  format: 'table' | 'chart' | 'both';
  chartType?: 'line' | 'bar' | 'pie' | 'scatter';
  
  // Scheduling
  schedule?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string;
    recipients: string[];
  };
}
```

---

## 9. System Configuration

### 9.1 Business Settings

#### Business Profile
```typescript
interface BusinessProfile {
  // Basic Information
  salonName: string;
  salonNameKana: string;
  businessNumber: string; // 事業者番号
  
  // Contact
  address: {
    postalCode: string;
    prefecture: string;
    city: string;
    street: string;
    building?: string;
  };
  phone: string;
  email: string;
  website?: string;
  
  // Operating Hours
  businessHours: {
    [key: string]: { // day of week
      open: string;
      close: string;
      breaks: TimeSlot[];
    };
  };
  
  holidays: {
    regular: string[]; // ['sunday']
    special: Date[];
    goldenWeek: DateRange;
    newYear: DateRange;
    obon: DateRange;
  };
}
```

### 9.2 System Preferences

#### Global Settings
- Language preference (Japanese/English)
- Date/time format
- Currency display
- Timezone (JST)
- Fiscal year start
- Default appointment duration
- Booking rules and policies

### 9.3 Notification Templates

#### Template Management
```typescript
interface NotificationTemplate {
  id: string;
  name: string;
  type: 'appointment' | 'marketing' | 'system';
  channel: 'email' | 'sms' | 'line';
  
  // Content
  subject?: string;
  body: string;
  variables: string[]; // {{customer_name}}, {{appointment_time}}
  
  // Triggers
  trigger: {
    event: string;
    timing?: string; // "24 hours before"
    conditions?: string[];
  };
  
  // Settings
  enabled: boolean;
  language: 'ja' | 'en';
}
```

---

## 10. System Health Monitoring

### 10.1 System Status Dashboard

#### Health Metrics
```typescript
interface SystemHealth {
  // Overall Status
  status: 'healthy' | 'degraded' | 'critical';
  uptime: number; // percentage
  
  // Component Health
  components: {
    database: ComponentStatus;
    storage: ComponentStatus;
    realtime: ComponentStatus;
    tablets: TabletStatus[];
  };
  
  // Performance Metrics
  performance: {
    apiLatency: number; // ms
    pageLoadTime: number; // seconds
    errorRate: number; // percentage
    activeUsers: number;
  };
  
  // Alerts
  alerts: {
    level: 'info' | 'warning' | 'error';
    message: string;
    timestamp: Date;
    acknowledged: boolean;
  }[];
}
```

### 10.2 Tablet Monitoring

#### Tablet Status
```typescript
interface TabletStatus {
  deviceId: string;
  deviceName: string;
  
  // Connection
  online: boolean;
  lastSeen: Date;
  connectionQuality: 'excellent' | 'good' | 'poor';
  
  // Sync Status
  syncStatus: {
    lastSync: Date;
    pendingChanges: number;
    errors: SyncError[];
  };
  
  // Performance
  performance: {
    batteryLevel?: number;
    storageUsed: number;
    appVersion: string;
  };
}
```

### 10.3 Alert Management

#### Alert Configuration
- Critical system events
- Tablet disconnections
- Sync failures
- Low stock warnings
- Appointment conflicts
- Payment failures
- Security events

#### Alert Channels
- In-app notifications
- Email alerts
- SMS (critical only)
- Dashboard badges

---

## 11. Data Management

### 11.1 Backup System

#### Manual Backup
```typescript
interface BackupOperation {
  // Trigger
  initiatedBy: string;
  timestamp: Date;
  
  // Scope
  includeData: {
    customers: boolean;
    appointments: boolean;
    transactions: boolean;
    inventory: boolean;
    configuration: boolean;
  };
  
  // Output
  format: 'sql' | 'json' | 'csv';
  encryption: boolean;
  compression: boolean;
  
  // Storage
  destination: 'local' | 'cloud';
  retentionDays: number;
}
```

### 11.2 Data Import & Migration (MVP Feature)

#### Import System Architecture
```typescript
interface DataImportSystem {
  // Template Management
  templates: {
    customers: CustomerImportTemplate;
    staff: StaffImportTemplate;
    services: ServiceImportTemplate;
    products: ProductImportTemplate;
  };
  
  // File Processing
  fileProcessing: {
    maxSize: '10MB';
    formats: ['csv', 'xlsx', 'xls'];
    encoding: 'UTF-8 with BOM';
    delimiter: ',' | '\t';
  };
  
  // Validation Engine
  validation: {
    realTime: boolean;
    batchSize: 100;
    errorHandling: 'continue' | 'stop';
    duplicateStrategy: 'skip' | 'update' | 'merge';
  };
}
```

#### Customer Import Template
```typescript
interface CustomerImportTemplate {
  // Required Fields
  姓: string;                    // Family name
  名: string;                    // Given name
  フリガナ姓: string;            // Family name kana
  フリガナ名: string;            // Given name kana
  電話番号: string;              // Format: 090-1234-5678
  
  // Optional Fields
  メール?: string;               // Email
  生年月日?: string;             // Format: YYYY-MM-DD
  郵便番号?: string;             // Format: 123-4567
  住所?: string;                 // Full address
  備考?: string;                 // Notes
  カテゴリー?: string;           // Customer category
  紹介者?: string;               // Referrer
}
```

#### Staff Import Template
```typescript
interface StaffImportTemplate {
  // Required Fields
  姓: string;                    // Family name
  名: string;                    // Given name
  メール: string;                // Email for invitation
  役職: 'オーナー' | 'マネージャー' | 'スタイリスト';
  
  // Optional Fields
  電話番号?: string;             // Phone
  歩合率?: number;               // Commission rate (%)
  基本給?: number;               // Base salary
  開始日?: string;               // Start date (YYYY-MM-DD)
  資格?: string;                 // Certifications
  スキル?: string;               // Skills (comma-separated)
}
```

#### Service Import Template
```typescript
interface ServiceImportTemplate {
  // Required Fields
  カテゴリー: string;            // Category (カット/カラー/パーマ等)
  サービス名: string;            // Service name
  価格: number;                  // Price (excluding tax)
  
  // Optional Fields
  所要時間?: number;             // Duration in minutes
  説明?: string;                 // Description
  対応スタッフ?: string;         // Assignable staff (comma-separated)
  必要商品?: string;             // Required products
  表示順?: number;               // Display order
  有効?: boolean;                // Active status
}
```

#### Product Import Template
```typescript
interface ProductImportTemplate {
  // Required Fields
  商品名: string;                // Product name
  カテゴリー: string;            // Category
  価格: number;                  // Price (excluding tax)
  
  // Optional Fields
  SKU?: string;                  // Stock keeping unit
  バーコード?: string;           // Barcode
  在庫数?: number;               // Current stock
  最小在庫?: number;             // Minimum stock
  再注文点?: number;             // Reorder point
  仕入先?: string;               // Supplier
  仕入価格?: number;             // Cost price
}
```

#### Import Process Flow
```typescript
interface ImportProcess {
  steps: [
    'ファイルアップロード',      // File upload
    'フォーマット検証',          // Format validation
    'データ検証',                // Data validation
    'プレビュー表示',            // Preview display
    'インポート実行',            // Import execution
    '結果レポート'               // Result report
  ];
  
  validationRules: {
    phoneFormat: /^\d{2,4}-\d{3,4}-\d{4}$/;
    emailFormat: /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    dateFormat: /^\d{4}-\d{2}-\d{2}$/;
    kanaFormat: /^[ァ-ヾ]+$/;
  };
  
  errorMessages: {
    invalidFormat: '形式が正しくありません';
    required: '必須項目です';
    duplicate: '既に登録されています';
    invalidDate: '日付の形式が正しくありません';
  };
}
```

#### Import Features
- **Template Downloads**: Pre-formatted templates with Japanese headers
- **Drag & Drop Upload**: Intuitive file upload interface
- **Real-time Validation**: Immediate feedback on data issues
- **Progress Tracking**: Visual progress bar for large imports
- **Error Reporting**: Line-by-line error details with fixes
- **Duplicate Detection**: Smart matching on phone/email
- **Rollback Capability**: Undo entire import if needed
- **Import History**: Complete audit trail
- **Batch Processing**: Handle 10,000+ records efficiently

### 11.3 Data Export

#### Export Capabilities
- Customer data (APPI compliant)
- Transaction history
- Appointment records
- Inventory data
- Financial reports
- System configuration

#### Export Formats
- CSV for spreadsheets
- JSON for technical integration
- PDF for reports
- ZIP for bulk exports

---

## Feature Interaction Matrix

| Feature | Dashboard | Staff | Services | CRM | Calendar | Inventory | Promotions | Reports |
|---------|-----------|-------|----------|-----|----------|-----------|------------|---------|
| Dashboard | - | View metrics | Popular services | New customers | Today's appointments | Low stock | Campaign performance | Quick reports |
| Staff | Performance | - | Assignments | Client preferences | Schedules | - | - | Commission |
| Services | Revenue | Skills | - | History | Duration | Products used | Discounts | Performance |
| CRM | Metrics | Preferences | History | - | Bookings | Purchases | Eligibility | Lifetime value |
| Calendar | Upcoming | Schedules | Bookings | Appointments | - | - | - | Utilization |
| Inventory | - | - | Requirements | - | - | - | - | Movement |
| Promotions | ROI | - | Applicable | Targeting | - | - | - | Performance |
| Reports | Data source | Included | Included | Included | Included | Included | Included | - |