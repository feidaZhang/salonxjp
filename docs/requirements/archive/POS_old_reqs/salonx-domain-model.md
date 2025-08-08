# SalonX Domain Model Specification
## Business Entities & Rules

**Version**: 1.0
**Date**: January 2025
**Database**: PostgreSQL (Supabase)
**Validation**: Japanese business context

---

## 1. Core Entities Overview

```mermaid
erDiagram
    SALON ||--o{ USER : employs
    SALON ||--o{ CLIENT : serves
    SALON ||--o{ SERVICE : offers
    SALON ||--o{ PRODUCT : stocks
    SALON ||--o{ APPOINTMENT : manages
    USER ||--o{ APPOINTMENT : handles
    CLIENT ||--o{ APPOINTMENT : books
    APPOINTMENT ||--o{ APPOINTMENT_SERVICE : includes
    SERVICE ||--o{ APPOINTMENT_SERVICE : included_in
    USER ||--o{ TRANSACTION : processes
    CLIENT ||--o{ TRANSACTION : pays
    TRANSACTION ||--o{ TRANSACTION_ITEM : contains
    PRODUCT ||--o{ INVENTORY : tracks
    TRANSACTION ||--o{ COMMISSION : generates
    USER ||--o{ COMMISSION : earns
```

---

## 2. Entity Definitions

### 2.1 Salon (サロン)
**Purpose**: Root entity for multi-tenant isolation

```typescript
interface Salon {
  id: UUID;                    // Primary key
  name: string;                // Required, 1-100 chars
  nameKana: string;            // Katakana reading
  phone: string;               // Format: 0X-XXXX-XXXX
  email: string;               // Valid email
  postalCode: string;          // Format: XXX-XXXX
  prefecture: string;          // 都道府県
  city: string;                // 市区町村
  address: string;             // 番地以降
  businessHours: BusinessHours;
  settings: SalonSettings;
  createdAt: DateTime;
  updatedAt: DateTime;
}

interface BusinessHours {
  [day: string]: {
    isOpen: boolean;
    openTime: string;  // HH:MM
    closeTime: string; // HH:MM
    breakStart?: string;
    breakEnd?: string;
  };
}

interface SalonSettings {
  currency: 'JPY';
  taxRate: number;              // 0.10 (10%)
  appointmentDuration: number;  // Default minutes
  commissionRate: number;       // 0.00-1.00 (0-100%)
  requirePhoto: boolean;        // Client photo required
  autoPrintReceipt: boolean;
  language: 'ja' | 'en';
}
```

**Validation Rules**:
- Name: Required, 1-100 characters
- Phone: Valid Japanese format
- Postal code: Valid Japanese format (XXX-XXXX)
- Business hours: Close time > Open time
- Commission rate: 0-100%

### 2.2 User (スタッフ)
**Purpose**: Staff members who operate the system

```typescript
interface User {
  id: UUID;                  // Links to auth.users
  salonId: UUID;             // Foreign key to Salon
  name: string;              // Display name
  nameKana: string;          // Katakana reading
  email: string;             // Unique, for login
  role: UserRole;
  phone?: string;
  employeeCode?: string;     // Staff ID
  commissionRate?: number;   // Override salon default
  color?: string;            // Calendar display color
  isActive: boolean;
  createdAt: DateTime;
  updatedAt: DateTime;
  lastLoginAt?: DateTime;
}

enum UserRole {
  OWNER = 'owner',         // Full access
  MANAGER = 'manager',     // Manage staff, view reports
  STAFF = 'staff'          // Basic operations
}
```

**Validation Rules**:
- Name: Required, max 50 characters
- Email: Valid format, unique across system
- Role: Cannot demote last owner
- Commission: 0-100%, defaults to salon setting
- Employee code: Unique within salon

### 2.3 Client (顧客)
**Purpose**: Customers receiving services

```typescript
interface Client {
  id: UUID;
  salonId: UUID;
  name: string;              // Family name first
  nameKana: string;          // Katakana only
  phone?: string;            // Primary contact
  email?: string;
  gender?: Gender;
  birthday?: Date;           // For birthday promotions
  occupation?: string;
  referralSource?: string;   // How they found salon
  tags: string[];            // Custom labels
  notes?: string;            // General notes
  allergies?: string[];      // Product allergies
  preferences?: ClientPreferences;
  firstVisitDate: Date;
  lastVisitDate?: Date;
  visitCount: number;
  totalSpent: number;        // Lifetime value
  averageSpent: number;      // Per visit
  noShowCount: number;
  isVip: boolean;
  createdAt: DateTime;
  updatedAt: DateTime;
}

enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
  UNSPECIFIED = 'unspecified'
}

interface ClientPreferences {
  preferredStaff?: UUID[];
  avoidStaff?: UUID[];
  preferredTime?: string;    // Morning, afternoon, evening
  specialRequests?: string;
}
```

**Validation Rules**:
- Name: Required, family name first
- NameKana: Katakana characters only
- Phone: Valid Japanese format
- Email: Valid format if provided
- Birthday: Not future date
- Tags: Max 10 tags, 20 chars each

### 2.4 Service (サービス)
**Purpose**: Services offered by the salon

```typescript
interface Service {
  id: UUID;
  salonId: UUID;
  category: ServiceCategory;
  name: string;
  nameKana: string;
  description?: string;
  duration: number;          // Minutes
  price: number;             // JPY, no decimals
  taxIncluded: boolean;      // Price includes tax
  requiresStaff: UUID[];     // Specific staff only
  allowAssistant: boolean;   // Can junior staff assist
  preparationTime: number;   // Buffer before/after
  sortOrder: number;
  isActive: boolean;
  createdAt: DateTime;
  updatedAt: DateTime;
}

enum ServiceCategory {
  CUT = 'cut',              // カット
  COLOR = 'color',          // カラー
  PERM = 'perm',            // パーマ
  TREATMENT = 'treatment',  // トリートメント
  STYLING = 'styling',      // スタイリング
  OTHER = 'other'
}
```

**Validation Rules**:
- Name: Required, unique within salon
- Duration: 15-480 minutes (8 hours max)
- Price: 0-999,999 JPY
- Category: Required
- Sort order: Unique within category

### 2.5 Product (商品)
**Purpose**: Retail products for sale

```typescript
interface Product {
  id: UUID;
  salonId: UUID;
  name: string;
  nameKana: string;
  barcode?: string;          // JAN/EAN code
  category: ProductCategory;
  brand?: string;
  description?: string;
  size?: string;             // 200ml, 500g, etc
  price: number;             // Selling price
  cost?: number;             // Purchase cost
  taxIncluded: boolean;
  supplier?: string;
  supplierCode?: string;
  reorderPoint: number;      // Min stock level
  reorderQuantity: number;   // Amount to order
  expiryMonths?: number;     // Shelf life
  isActive: boolean;
  createdAt: DateTime;
  updatedAt: DateTime;
}

enum ProductCategory {
  SHAMPOO = 'shampoo',
  CONDITIONER = 'conditioner',
  TREATMENT = 'treatment',
  STYLING = 'styling',
  COLOR = 'color',
  TOOLS = 'tools',
  OTHER = 'other'
}
```

**Validation Rules**:
- Name: Required, unique within salon
- Barcode: Valid JAN-13 or JAN-8 format
- Price: 1-999,999 JPY
- Cost: Less than or equal to price
- Reorder point: >= 0

### 2.6 Inventory (在庫)
**Purpose**: Track product stock levels

```typescript
interface Inventory {
  id: UUID;
  productId: UUID;           // Foreign key
  quantity: number;          // Current stock
  reservedQuantity: number;  // Allocated to appointments
  availableQuantity: number; // quantity - reserved
  lastRestocked?: DateTime;
  lastCounted?: DateTime;    // Physical count
  expiryDate?: Date;        // For perishables
  location?: string;         // Storage location
  updatedAt: DateTime;
}

interface StockMovement {
  id: UUID;
  productId: UUID;
  movementType: StockMovementType;
  quantity: number;          // Positive or negative
  balanceBefore: number;
  balanceAfter: number;
  reason?: string;
  reference?: string;        // Transaction ID, etc
  performedBy: UUID;         // User ID
  createdAt: DateTime;
}

enum StockMovementType {
  PURCHASE = 'purchase',     // Stock received
  SALE = 'sale',            // Sold to client
  ADJUSTMENT = 'adjustment', // Manual correction
  DAMAGE = 'damage',        // Damaged/expired
  RETURN = 'return',        // Returned to supplier
  TRANSFER = 'transfer'     // Between locations
}
```

**Validation Rules**:
- Quantity: >= 0
- Reserved: <= quantity
- Movement quantity: != 0
- Expiry date: Future date if set

### 2.7 Appointment (予約)
**Purpose**: Scheduled services for clients

```typescript
interface Appointment {
  id: UUID;
  salonId: UUID;
  clientId: UUID;
  staffId: UUID;             // Primary staff
  assistantId?: UUID;        // Assistant staff
  startTime: DateTime;
  endTime: DateTime;
  status: AppointmentStatus;
  services: UUID[];          // Service IDs
  totalDuration: number;     // Calculated from services
  totalPrice: number;        // Calculated from services
  depositPaid: number;       // Advance payment
  notes?: string;            // Internal notes
  clientNotes?: string;      // Client visible notes
  reminders: ReminderStatus;
  source: AppointmentSource;
  cancellationReason?: string;
  noShowReason?: string;
  createdBy: UUID;
  createdAt: DateTime;
  updatedAt: DateTime;
}

enum AppointmentStatus {
  PENDING = 'pending',       // Not confirmed
  CONFIRMED = 'confirmed',   // Confirmed
  ARRIVED = 'arrived',       // Client arrived
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show'
}

enum AppointmentSource {
  WALK_IN = 'walk_in',
  PHONE = 'phone',
  ONLINE = 'online',
  REPEAT = 'repeat'
}

interface ReminderStatus {
  emailSent: boolean;
  smsSent: boolean;
  lineSent: boolean;
  lastSentAt?: DateTime;
}
```

**Validation Rules**:
- Start time: Future or today
- End time: > Start time
- No double booking for staff
- No double booking for client
- Services: At least one required
- Status transitions follow business logic

### 2.8 Transaction (取引)
**Purpose**: Payment records for services and products

```typescript
interface Transaction {
  id: UUID;
  salonId: UUID;
  clientId?: UUID;           // Null for walk-in
  staffId: UUID;             // Who processed
  appointmentId?: UUID;      // Related appointment
  transactionNumber: string;  // Daily sequence
  subtotal: number;          // Before tax
  taxAmount: number;         // Calculated tax
  discountAmount: number;    // Applied discounts
  totalAmount: number;       // Final amount
  paymentMethod: PaymentMethod;
  receivedAmount: number;    // Cash received
  changeAmount: number;      // Change given
  status: TransactionStatus;
  voidReason?: string;
  receiptPrinted: boolean;
  receiptNumber?: string;
  notes?: string;
  createdAt: DateTime;
  voidedAt?: DateTime;
  voidedBy?: UUID;
}

enum PaymentMethod {
  CASH = 'cash',
  CREDIT_CARD = 'credit_card', // Future
  DEBIT_CARD = 'debit_card',   // Future
  QR_CODE = 'qr_code',          // Future
  VOUCHER = 'voucher'           // Future
}

enum TransactionStatus {
  COMPLETED = 'completed',
  PENDING = 'pending',
  VOIDED = 'voided'
}
```

**Validation Rules**:
- Transaction number: Unique per day
- Total amount: >= 0
- Tax amount: Calculated at 10%
- Change: = received - total (cash only)
- Cannot void after day close

### 2.9 TransactionItem (取引明細)
**Purpose**: Line items in a transaction

```typescript
interface TransactionItem {
  id: UUID;
  transactionId: UUID;
  itemType: TransactionItemType;
  itemId: UUID;              // Service or Product ID
  name: string;              // Snapshot at sale time
  quantity: number;
  unitPrice: number;         // Price per unit
  discountAmount: number;    // Item-level discount
  taxAmount: number;         // Item tax
  totalPrice: number;        // Final price
  staffId?: UUID;            // Who performed service
  commissionAmount: number;  // Calculated commission
  notes?: string;
}

enum TransactionItemType {
  SERVICE = 'service',
  PRODUCT = 'product'
}
```

**Validation Rules**:
- Quantity: > 0
- Unit price: >= 0
- Commission: Based on staff/salon rate

### 2.10 Commission (手数料)
**Purpose**: Track staff earnings

```typescript
interface Commission {
  id: UUID;
  staffId: UUID;
  transactionItemId: UUID;
  date: Date;
  serviceAmount: number;      // Service value
  productAmount: number;      // Product value
  commissionRate: number;     // Rate applied
  commissionAmount: number;   // Calculated
  status: CommissionStatus;
  paidDate?: Date;
  paidAmount?: number;
  paymentReference?: string;
  notes?: string;
  createdAt: DateTime;
}

enum CommissionStatus {
  PENDING = 'pending',       // Not yet paid
  APPROVED = 'approved',     // Ready for payment
  PAID = 'paid',            // Paid to staff
  ADJUSTED = 'adjusted'     // Modified
}
```

### 2.11 CashReconciliation (現金照合)
**Purpose**: Daily cash management

```typescript
interface CashReconciliation {
  id: UUID;
  salonId: UUID;
  date: Date;
  openingBalance: number;     // Starting cash
  expectedCash: number;        // From transactions
  actualCash: number;          // Counted cash
  difference: number;          // Actual - Expected
  depositAmount: number;       // To bank
  nextDayFloat: number;        // Carried forward
  status: ReconciliationStatus;
  notes?: string;
  reconciledBy: UUID;
  reconciledAt: DateTime;
  approvedBy?: UUID;
  approvedAt?: DateTime;
}

enum ReconciliationStatus {
  OPEN = 'open',
  RECONCILED = 'reconciled',
  DISCREPANCY = 'discrepancy',
  APPROVED = 'approved'
}
```

### 2.12 ClientPhoto (顧客写真)
**Purpose**: Before/after photos with consent

```typescript
interface ClientPhoto {
  id: UUID;
  clientId: UUID;
  appointmentId?: UUID;
  photoUrl: string;           // Supabase storage URL
  thumbnailUrl: string;       // Smaller version
  photoType: PhotoType;
  description?: string;
  tags: string[];            // Hairstyle, color, etc
  consentGiven: boolean;     // Client consent
  consentDate: DateTime;
  canUseForMarketing: boolean;
  uploadedBy: UUID;
  uploadedAt: DateTime;
}

enum PhotoType {
  BEFORE = 'before',
  AFTER = 'after',
  STYLE = 'style',
  COLOR_SAMPLE = 'color_sample'
}
```

**Validation Rules**:
- Consent required before upload
- Max file size: 10MB
- Formats: JPEG, PNG only
- Auto-generate thumbnail

### 2.13 ClientNote (顧客メモ)
**Purpose**: Track client interactions and preferences

```typescript
interface ClientNote {
  id: UUID;
  clientId: UUID;
  appointmentId?: UUID;
  noteType: NoteType;
  content: string;
  isImportant: boolean;       // Show prominently
  createdBy: UUID;
  createdAt: DateTime;
  updatedAt: DateTime;
}

enum NoteType {
  GENERAL = 'general',
  ALLERGY = 'allergy',       // Product reactions
  PREFERENCE = 'preference', // Style preferences
  MEDICAL = 'medical',       // Scalp conditions
  FORMULA = 'formula',       // Color formulas
  COMPLAINT = 'complaint'
}
```

---

## 3. Business Rules

### 3.1 Appointment Rules
1. **No double booking**: Same staff, overlapping times
2. **Buffer time**: Include preparation time between appointments
3. **Status progression**: 
   - Pending → Confirmed → Arrived → In Progress → Completed
   - Any status → Cancelled (with reason)
4. **Cancellation window**: No restrictions for MVP
5. **Service duration**: Total = sum of services + preparation

### 3.2 Transaction Rules
1. **Daily numbering**: Reset transaction numbers each day
2. **Tax calculation**: Always 10% on services and products
3. **Commission calculation**: 
   - Per item based on staff rate
   - Services only (not products) for MVP
4. **Void restrictions**: Only same day, requires manager
5. **Receipt requirement**: Always offer, track if printed

### 3.3 Inventory Rules
1. **Stock deduction**: Immediate on sale completion
2. **Low stock alert**: When quantity <= reorder point
3. **Expiry tracking**: Alert 30 days before expiry
4. **Stock adjustment**: Requires reason and approval
5. **Negative stock**: Not allowed

### 3.4 Cash Reconciliation Rules
1. **Daily requirement**: Must reconcile before closing
2. **Discrepancy threshold**: Alert if > ¥1000
3. **Approval required**: Manager for discrepancies
4. **Float management**: Track daily carry-over
5. **Deposit tracking**: Record bank deposits

### 3.5 Multi-tenant Rules
1. **Complete isolation**: No data sharing between salons
2. **Staff access**: Only to assigned salon
3. **Client data**: Belongs to salon, not portable
4. **Audit trail**: All changes logged with user/timestamp

---

## 4. Validation Rules Summary

### Japanese Format Validations
```typescript
const JapaneseValidations = {
  phone: /^0\d{1,4}-?\d{1,4}-?\d{4}$/,
  postalCode: /^\d{3}-?\d{4}$/,
  katakana: /^[ァ-ヶー\s]+$/,
  hiragana: /^[ぁ-ん\s]+$/,
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  barcode: /^(49|45)\d{11}$/, // JAN-13
};
```

### Business Validations
```typescript
const BusinessValidations = {
  minServiceDuration: 15,      // minutes
  maxServiceDuration: 480,     // 8 hours
  minProductPrice: 1,          // ¥1
  maxProductPrice: 999999,     // ¥999,999
  maxDiscountPercent: 100,     // 100%
  taxRate: 0.10,              // 10%
  commissionRange: [0, 100],   // 0-100%
};
```

---

## 5. Audit Requirements

All entities must track:
- Created by (user ID)
- Created at (timestamp)
- Updated by (user ID)
- Updated at (timestamp)

Critical operations requiring audit:
- User login/logout
- Transaction creation/void
- Inventory adjustments
- Cash reconciliation
- Client data access
- Settings changes

---

## 6. Data Retention

| Data Type | Retention Period | Notes |
|-----------|------------------|--------|
| Transactions | 7 years | Legal requirement |
| Appointments | 3 years | Business analytics |
| Client data | 5 years after last visit | APPI compliance |
| Photos | 2 years | With consent renewal |
| Inventory logs | 2 years | Audit trail |
| Cash reconciliation | 7 years | Tax requirement |
| Audit logs | 1 year | Security |