# POS (Point of Sale) Feature Specification
## Complete Checkout & Discount Management System

---

## Overview

The POS system is the financial heart of SalonX, handling all payment transactions with comprehensive discount management, receipt generation, and cash reconciliation. Built for Japanese beauty salons with cash-first operations and flexible discounting capabilities.

---

## User Interface Design

### POS Main Screen Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  POS - Checkout                                    [Clear] [Void] │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Customer: 田中 太郎 様                     Staff: 佐藤 美咲      │
│                                                                   │
│  ┌───────────────────────────────────┬─────────────────────────┐ │
│  │ Services & Products                │ Quick Add               │ │
│  │                                    │                         │ │
│  │ 1. カット                          │ [カット]  [カラー]       │ │
│  │    ¥5,000 → ¥4,500 (10% off)      │ [パーマ] [トリートメント]  │ │
│  │    [Edit Discount] [Remove]        │                         │ │
│  │                                    │ [シャンプー] [スタイリング] │ │
│  │ 2. カラー                          │                         │ │
│  │    ¥8,000 → ¥6,400 (20% off)      │ Common Products:        │ │
│  │    [Edit Discount] [Remove]        │ [ワックス] [スプレー]     │ │
│  │                                    │ [トリートメント剤]        │ │
│  │ 3. トリートメント                    │                         │ │
│  │    ¥3,000 (no discount)            │ [+ Custom Service]      │ │
│  │    [Add Discount] [Remove]         │ [+ Custom Product]      │ │
│  │                                    │                         │ │
│  │ [+ Add Service/Product]            │                         │ │
│  └───────────────────────────────────┴─────────────────────────┘ │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐   │
│  │ Payment Summary                                           │   │
│  │                                                           │   │
│  │ サービス料金:           ¥16,000                           │   │
│  │ 割引合計:              -¥3,100                           │   │
│  │   カット (10%):        -¥500                             │   │
│  │   カラー (20%):        -¥1,600                           │   │
│  │ ─────────────────────────────────                        │   │
│  │ 割引後金額:            ¥12,900                           │   │
│  │ 消費税 (10%):          ¥1,290                            │   │
│  │ ─────────────────────────────────                        │   │
│  │ お支払い金額:          ¥14,190                           │   │
│  └───────────────────────────────────────────────────────────┘   │
│                                                                   │
│  [Process Cash Payment]                                          │
└─────────────────────────────────────────────────────────────────┘
```

### Discount Entry Modal

```
┌─────────────────────────────────────────────────────────────────┐
│  Apply Discount - カット (¥5,000)                          [X]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Preset Discounts:                                               │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                  │
│  │ 10%  │ │ 15%  │ │ 20%  │ │ 25%  │ │ 30%  │                  │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘                  │
│                                                                   │
│  ┌──────┐ ┌──────┐ ┌───────┐ ┌───────┐ ┌───────┐               │
│  │¥300  │ │¥500  │ │¥1,000 │ │¥1,500 │ │¥2,000 │               │
│  └──────┘ └──────┘ └───────┘ └───────┘ └───────┘               │
│                                                                   │
│  Custom Discount:                                                │
│  ┌─────────────────────────────────────────────┐                │
│  │ Type: [●] Percentage  [ ] Fixed Amount      │                │
│  │                                              │                │
│  │ Value: [___________] %                      │                │
│  │                                              │                │
│  │ Number Pad:                                 │                │
│  │ [7] [8] [9]                                 │                │
│  │ [4] [5] [6]                                 │                │
│  │ [1] [2] [3]                                 │                │
│  │ [C] [0] [.]                                 │                │
│  └─────────────────────────────────────────────┘                │
│                                                                   │
│  Preview:                                                        │
│  Original: ¥5,000                                               │
│  Discount: -¥500 (10%)                                          │
│  Final:    ¥4,500                                               │
│                                                                   │
│  [Cancel]                                    [Apply Discount]    │
└─────────────────────────────────────────────────────────────────┘
```

### Cash Payment Screen

```
┌─────────────────────────────────────────────────────────────────┐
│  Cash Payment                                              [X]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Total Due: ¥14,190                                             │
│                                                                   │
│  Quick Cash Amounts:                                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │ ¥15,000  │ │ ¥20,000  │ │ ¥14,190  │ │ ¥14,200  │          │
│  │          │ │          │ │ (Exact)  │ │          │          │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│                                                                   │
│  Custom Amount:                                                  │
│  ┌───────────────────────────┐                                  │
│  │ お預かり: ¥ [___________] │                                  │
│  └───────────────────────────┘                                  │
│                                                                   │
│  Number Pad:                                                     │
│  [7] [8] [9]    [¥10,000]                                       │
│  [4] [5] [6]    [¥5,000]                                        │
│  [1] [2] [3]    [¥1,000]                                        │
│  [C] [0] [00]   [¥500]                                          │
│                                                                   │
│  ─────────────────────────────────                              │
│  お釣り: ¥810                                                   │
│                                                                   │
│  [Cancel]                               [Complete Transaction]   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Functional Requirements

### Transaction Management

#### Creating a Transaction
```typescript
interface POSTransaction {
  id: string;
  salonId: string;
  customerId: string;
  staffId: string;
  items: TransactionItem[];
  subtotal: number;
  discountTotal: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: 'cash' | 'card' | 'other';
  status: 'pending' | 'completed' | 'voided';
  createdAt: Date;
  completedAt?: Date;
  voidedAt?: Date;
  voidReason?: string;
}

interface TransactionItem {
  id: string;
  type: 'service' | 'product';
  itemId: string;
  name: string;
  originalPrice: number;
  discount?: ItemDiscount;
  finalPrice: number;
  quantity: number;
  staffId?: string; // For commission tracking
}

interface ItemDiscount {
  type: 'percentage' | 'fixed';
  value: number;
  amount: number; // Calculated discount amount
  appliedBy: string; // Staff ID who applied discount
  appliedAt: Date;
}
```

### Discount Management System

#### Discount Application Logic
```typescript
class DiscountCalculator {
  // Apply percentage discount
  static applyPercentageDiscount(
    originalPrice: number, 
    percentage: number
  ): DiscountResult {
    // Cap at 100%
    const cappedPercentage = Math.min(percentage, 100);
    const discountAmount = Math.floor(originalPrice * cappedPercentage / 100);
    
    return {
      originalPrice,
      discountType: 'percentage',
      discountValue: cappedPercentage,
      discountAmount,
      finalPrice: originalPrice - discountAmount
    };
  }
  
  // Apply fixed amount discount
  static applyFixedDiscount(
    originalPrice: number, 
    amount: number
  ): DiscountResult {
    // Cap at original price (100% discount)
    const cappedAmount = Math.min(amount, originalPrice);
    
    return {
      originalPrice,
      discountType: 'fixed',
      discountValue: cappedAmount,
      discountAmount: cappedAmount,
      finalPrice: originalPrice - cappedAmount
    };
  }
  
  // Calculate total with multiple items
  static calculateTransactionTotal(items: TransactionItem[]): TransactionSummary {
    let subtotal = 0;
    let discountTotal = 0;
    
    items.forEach(item => {
      subtotal += item.originalPrice * item.quantity;
      if (item.discount) {
        discountTotal += item.discount.amount * item.quantity;
      }
    });
    
    const discountedSubtotal = subtotal - discountTotal;
    const taxAmount = Math.floor(discountedSubtotal * 0.10); // 10% consumption tax
    const totalAmount = discountedSubtotal + taxAmount;
    
    return {
      subtotal,
      discountTotal,
      discountedSubtotal,
      taxAmount,
      totalAmount,
      itemCount: items.length
    };
  }
}
```

#### Preset Discount Configuration
```typescript
const PRESET_DISCOUNTS = {
  percentage: [10, 15, 20, 25, 30],
  fixed: [300, 500, 1000, 1500, 2000],
  
  // Common discount scenarios (future)
  scenarios: {
    student: { type: 'percentage', value: 15, label: '学割' },
    senior: { type: 'percentage', value: 20, label: 'シニア割' },
    firstTime: { type: 'percentage', value: 30, label: '初回割引' },
    weekday: { type: 'percentage', value: 10, label: '平日割' },
    rainyDay: { type: 'fixed', value: 500, label: '雨の日割引' }
  }
};
```

### Payment Processing

#### Cash Payment Flow
```typescript
class CashPaymentProcessor {
  static processPayment(
    transaction: POSTransaction,
    receivedAmount: number
  ): PaymentResult {
    const { totalAmount } = transaction;
    
    if (receivedAmount < totalAmount) {
      return {
        success: false,
        error: 'Insufficient payment amount'
      };
    }
    
    const change = receivedAmount - totalAmount;
    
    return {
      success: true,
      paymentMethod: 'cash',
      totalAmount,
      receivedAmount,
      change,
      transactionId: transaction.id,
      timestamp: new Date()
    };
  }
  
  // Calculate optimal change denominations
  static calculateChange(changeAmount: number): ChangeDenominations {
    const denominations = [10000, 5000, 1000, 500, 100, 50, 10, 5, 1];
    const result: ChangeDenominations = {};
    
    let remaining = changeAmount;
    
    denominations.forEach(denom => {
      if (remaining >= denom) {
        result[`yen${denom}`] = Math.floor(remaining / denom);
        remaining = remaining % denom;
      }
    });
    
    return result;
  }
}
```

### Receipt Generation

#### Receipt Format with Discounts
```typescript
interface Receipt {
  header: {
    salonName: string;
    address: string;
    phone: string;
    receiptNumber: string;
    date: string;
    time: string;
  };
  
  customer: {
    name: string;
    id: string;
  };
  
  items: Array<{
    name: string;
    originalPrice: number;
    discount?: {
      type: string;
      value: string; // "20%" or "¥500"
    };
    finalPrice: number;
    quantity: number;
    subtotal: number;
  }>;
  
  summary: {
    subtotal: number;
    discountTotal: number;
    taxableAmount: number;
    tax: number;
    total: number;
  };
  
  payment: {
    method: string;
    received: number;
    change: number;
  };
  
  footer: {
    staffName: string;
    message: string;
    barcode?: string;
  };
}

// Receipt printer format
class ReceiptFormatter {
  static formatForPrinter(receipt: Receipt): string {
    return `
================================
       ${receipt.header.salonName}
       ${receipt.header.address}
       TEL: ${receipt.header.phone}
================================
領収書番号: ${receipt.header.receiptNumber}
日付: ${receipt.header.date}
時間: ${receipt.header.time}
お客様: ${receipt.customer.name} 様
--------------------------------

${receipt.items.map(item => {
  let line = `${item.name}\n`;
  line += `  ¥${item.originalPrice.toLocaleString()}`;
  
  if (item.discount) {
    line += ` → ¥${item.finalPrice.toLocaleString()}`;
    line += ` (${item.discount.value}割引)`;
  }
  
  if (item.quantity > 1) {
    line += ` x${item.quantity}`;
  }
  
  return line;
}).join('\n')}

--------------------------------
サービス料金:    ¥${receipt.summary.subtotal.toLocaleString()}
割引合計:       -¥${receipt.summary.discountTotal.toLocaleString()}
小計:           ¥${receipt.summary.taxableAmount.toLocaleString()}
消費税(10%):    ¥${receipt.summary.tax.toLocaleString()}
================================
合計:           ¥${receipt.summary.total.toLocaleString()}

お預かり:       ¥${receipt.payment.received.toLocaleString()}
お釣り:         ¥${receipt.payment.change.toLocaleString()}
--------------------------------
担当: ${receipt.footer.staffName}

${receipt.footer.message}
================================
    `;
  }
}
```

### Transaction Void & Edit

#### Void Transaction Flow
```typescript
class TransactionManager {
  static async voidTransaction(
    transactionId: string,
    reason: string,
    staffId: string
  ): Promise<VoidResult> {
    // Check if transaction can be voided
    const transaction = await getTransaction(transactionId);
    
    if (transaction.status !== 'completed') {
      return { success: false, error: 'Transaction not completed' };
    }
    
    // Check time limit (e.g., same day only)
    const timeDiff = Date.now() - transaction.completedAt.getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);
    
    if (hoursDiff > 24) {
      return { success: false, error: 'Void period expired' };
    }
    
    // Process void
    await updateTransaction(transactionId, {
      status: 'voided',
      voidedAt: new Date(),
      voidReason: reason,
      voidedBy: staffId
    });
    
    // Reverse inventory changes
    await reverseInventoryChanges(transaction);
    
    // Create audit log
    await createAuditLog({
      action: 'transaction_void',
      transactionId,
      staffId,
      reason
    });
    
    return { success: true, transactionId };
  }
  
  static async editTransaction(
    transactionId: string,
    updates: Partial<POSTransaction>
  ): Promise<EditResult> {
    const transaction = await getTransaction(transactionId);
    
    if (transaction.status === 'completed') {
      return { success: false, error: 'Cannot edit completed transaction' };
    }
    
    // Apply updates
    const updatedTransaction = {
      ...transaction,
      ...updates,
      updatedAt: new Date()
    };
    
    // Recalculate totals
    const summary = DiscountCalculator.calculateTransactionTotal(
      updatedTransaction.items
    );
    
    updatedTransaction.subtotal = summary.subtotal;
    updatedTransaction.discountTotal = summary.discountTotal;
    updatedTransaction.taxAmount = summary.taxAmount;
    updatedTransaction.totalAmount = summary.totalAmount;
    
    await saveTransaction(updatedTransaction);
    
    return { success: true, transaction: updatedTransaction };
  }
}
```

---

## Discount Reporting

### Report Types

#### Daily Discount Summary
```typescript
interface DailyDiscountReport {
  date: string;
  totalTransactions: number;
  transactionsWithDiscounts: number;
  totalRevenue: number;
  totalDiscounts: number;
  averageDiscountPercentage: number;
  
  byType: {
    percentage: {
      count: number;
      totalAmount: number;
    };
    fixed: {
      count: number;
      totalAmount: number;
    };
  };
  
  byStaff: Array<{
    staffId: string;
    staffName: string;
    discountCount: number;
    totalDiscountAmount: number;
    averageDiscount: number;
  }>;
  
  topDiscountedServices: Array<{
    serviceName: string;
    discountCount: number;
    totalDiscountAmount: number;
  }>;
}
```

#### Staff Discount Analysis
```typescript
interface StaffDiscountAnalysis {
  staffId: string;
  period: { start: Date; end: Date };
  
  summary: {
    totalDiscountsGiven: number;
    totalDiscountAmount: number;
    averageDiscountPercentage: number;
    transactionsWithDiscounts: number;
  };
  
  breakdown: {
    byDay: Array<{
      date: string;
      count: number;
      amount: number;
    }>;
    
    byType: {
      percentage: number;
      fixed: number;
    };
    
    byService: Array<{
      service: string;
      count: number;
      totalAmount: number;
    }>;
  };
  
  patterns: {
    mostCommonDiscount: string;
    peakDiscountTime: string;
    customerRetentionRate: number;
  };
}
```

---

## Edge Cases & Validation

### Discount Validation Rules
```typescript
class DiscountValidator {
  static validate(
    item: TransactionItem,
    discount: ItemDiscount
  ): ValidationResult {
    const errors: string[] = [];
    
    // Check discount cap
    if (discount.type === 'percentage' && discount.value > 100) {
      errors.push('Percentage discount cannot exceed 100%');
    }
    
    if (discount.type === 'fixed' && discount.value > item.originalPrice) {
      // Auto-cap to original price
      discount.value = item.originalPrice;
    }
    
    // Check for negative values
    if (discount.value < 0) {
      errors.push('Discount value cannot be negative');
    }
    
    // Check for free service approval (future)
    if (discount.amount === item.originalPrice) {
      // May require manager approval in future
    }
    
    return {
      valid: errors.length === 0,
      errors,
      cappedDiscount: discount
    };
  }
}
```

### Transaction State Management
```typescript
class TransactionStateMachine {
  private state: TransactionState = 'draft';
  
  canAddItem(): boolean {
    return this.state === 'draft' || this.state === 'editing';
  }
  
  canApplyDiscount(): boolean {
    return this.state === 'draft' || this.state === 'editing';
  }
  
  canProcessPayment(): boolean {
    return this.state === 'review';
  }
  
  canVoid(): boolean {
    return this.state === 'completed';
  }
  
  transition(action: TransactionAction): void {
    const transitions = {
      draft: {
        add_item: 'draft',
        review: 'review',
        cancel: 'cancelled'
      },
      review: {
        edit: 'editing',
        pay: 'payment',
        cancel: 'cancelled'
      },
      editing: {
        save: 'review',
        cancel: 'review'
      },
      payment: {
        complete: 'completed',
        cancel: 'review'
      },
      completed: {
        void: 'voided',
        print: 'completed'
      }
    };
    
    const newState = transitions[this.state]?.[action];
    if (newState) {
      this.state = newState;
    }
  }
}
```

---

## Integration Points

### Hardware Integration

#### Star mPOP Printer
```typescript
class StarPrinterService {
  async printReceipt(receipt: Receipt): Promise<PrintResult> {
    const formatted = ReceiptFormatter.formatForPrinter(receipt);
    
    try {
      await this.printer.connect();
      await this.printer.print(formatted);
      await this.printer.cut();
      
      // Open cash drawer for cash payments
      if (receipt.payment.method === 'cash') {
        await this.printer.openDrawer();
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}
```

### Database Schema

#### Discount Tables
```sql
-- Discount tracking
CREATE TABLE transaction_discounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id UUID REFERENCES transactions(id),
  item_id UUID REFERENCES transaction_items(id),
  discount_type VARCHAR(20) NOT NULL, -- 'percentage' or 'fixed'
  discount_value DECIMAL(10,2) NOT NULL,
  discount_amount DECIMAL(10,2) NOT NULL,
  applied_by UUID REFERENCES users(id),
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_discount_type CHECK (
    discount_type IN ('percentage', 'fixed')
  ),
  CONSTRAINT valid_discount_value CHECK (
    discount_value >= 0
  )
);

-- Transaction items with discount support
ALTER TABLE transaction_items ADD COLUMN original_price DECIMAL(10,2) NOT NULL;
ALTER TABLE transaction_items ADD COLUMN discount_amount DECIMAL(10,2) DEFAULT 0;
ALTER TABLE transaction_items ADD COLUMN final_price DECIMAL(10,2) NOT NULL;

-- Index for reporting
CREATE INDEX idx_discounts_date ON transaction_discounts(applied_at);
CREATE INDEX idx_discounts_staff ON transaction_discounts(applied_by);
CREATE INDEX idx_discounts_type ON transaction_discounts(discount_type);
```

---

## Future Enhancements

### Post-MVP Features
1. **Multiple Discounts**: Stack multiple discounts per item
2. **Discount Rules Engine**: Automatic discount application based on conditions
3. **Customer-Specific Discounts**: Track discount history per customer
4. **Promotional Campaigns**: Time-limited discount campaigns
5. **Loyalty Points Integration**: Convert points to discounts
6. **Manager Approval**: Require PIN for high-value discounts
7. **Discount Budgets**: Set monthly discount limits per staff
8. **Smart Recommendations**: AI-suggested discounts based on patterns

### Integration Roadmap
- **Phase 1**: Basic manual discounts (MVP)
- **Phase 2**: Card payment integration with Adyen
- **Phase 3**: Loyalty program and points
- **Phase 4**: Advanced analytics and AI recommendations

---

## Commission Recording

### Overview
The POS system silently records commission data in the background during checkout. Staff do not see commission amounts at the point of sale - this information is only visible in the Staff App after owner approval.

### Commission Recording Flow

```typescript
interface CommissionRecording {
  // Triggered automatically after successful payment
  triggerPoint: 'after_payment_success';
  visibility: 'hidden'; // Staff cannot see commission at POS
  processing: 'background'; // Asynchronous processing
  
  recordedData: {
    staffId: string;        // Primary staff member
    transactionId: string;
    salonId: string;
    services: ServiceCommissionData[];
    products: ProductCommissionData[];
    timestamp: Date;
  };
}

interface ServiceCommissionData {
  serviceId: string;
  serviceName: string;
  originalPrice: number;
  discountAmount: number;
  finalPrice: number;      // Commission calculated on this
  serviceCategory: string;  // For rate determination
}

interface ProductCommissionData {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
}
```

### Staff Assignment for Commission

```typescript
interface StaffAssignment {
  // Required at checkout
  primaryStaff: {
    id: string;
    name: string;
    role: 'junior_stylist' | 'stylist' | 'senior_stylist' | 'manager';
    required: true;  // Cannot complete transaction without staff
  };
  
  // Additional staff (future enhancement)
  assistants?: Array<{
    id: string;
    name: string;
    role: string;
    contributionPercentage?: number; // For future split commission
  }>;
  
  // Validation
  validation: {
    requireStaffBeforeCheckout: true;
    blockIfNoStaff: true;
    defaultToLoggedInUser: false; // Must explicitly select
  };
}
```

### Commission Webhook

```typescript
// Automatically triggered after successful checkout
interface CommissionWebhook {
  endpoint: '/webhook/transaction-complete';
  method: 'POST';
  timing: 'immediate'; // Within 100ms of payment success
  
  payload: {
    transactionId: string;
    salonId: string;
    staffId: string;
    transactionDate: string;
    
    // Service details
    services: Array<{
      id: string;
      name: string;
      category: string;
      originalPrice: number;
      discountAmount: number;
      finalPrice: number;
    }>;
    
    // Product details
    products: Array<{
      id: string;
      name: string;
      quantity: number;
      unitPrice: number;
      totalAmount: number;
    }>;
    
    // Totals
    subtotal: number;
    discountTotal: number;
    taxAmount: number;
    totalAmount: number;
    
    // Additional data
    paymentMethod: string;
    tips: number;           // Separate from commission
    nominationFee: number;  // 指名料 - separate from commission
  };
  
  // Retry logic
  retry: {
    maxAttempts: 3;
    backoffMs: [1000, 5000, 10000];
    failureHandling: 'queue_for_batch'; // Process later if webhook fails
  };
}
```

### Refund Handling for Commission

```typescript
interface RefundCommissionHandling {
  // Automatic commission reversal
  onRefund: {
    trigger: 'automatic';
    action: 'create_negative_entry';
    timing: 'immediate';
  };
  
  refundWebhook: {
    endpoint: '/webhook/transaction-refunded';
    payload: {
      originalTransactionId: string;
      refundTransactionId: string;
      staffId: string;
      refundAmount: number;
      refundType: 'full' | 'partial';
      refundDate: string;
      reason?: string;
    };
  };
  
  // Commission reversal calculation
  reversal: {
    fullRefund: 'reverse_100_percent';
    partialRefund: 'reverse_proportional';
    timing: 'affects_current_month' | 'affects_next_month';
  };
}
```

### Database Integration

```sql
-- Transaction record includes commission data
ALTER TABLE transactions ADD COLUMN staff_id UUID REFERENCES users(id);
ALTER TABLE transactions ADD COLUMN commission_recorded BOOLEAN DEFAULT false;
ALTER TABLE transactions ADD COLUMN commission_webhook_sent_at TIMESTAMPTZ;

-- Ensure staff assignment
ALTER TABLE transactions ADD CONSTRAINT require_staff_id 
  CHECK (status != 'completed' OR staff_id IS NOT NULL);

-- Index for commission queries
CREATE INDEX idx_transactions_staff_commission 
  ON transactions(staff_id, created_at) 
  WHERE commission_recorded = true;
```

### Implementation Notes

1. **Silent Recording**
   - No commission amounts displayed in POS UI
   - No commission calculations shown to staff
   - All processing happens in background

2. **Required Configuration**
   - Staff must be assigned before checkout
   - Commission rules must be configured in Web Admin
   - Webhook endpoint must be active

3. **Error Handling**
   - If webhook fails, queue for batch processing
   - Log all commission recording attempts
   - Alert admin if commission recording fails repeatedly

4. **Performance Considerations**
   - Commission webhook fires asynchronously
   - Does not block checkout completion
   - Target: < 100ms additional overhead

### Integration Points

```typescript
// In checkout completion handler
async function completeCheckout(transaction: Transaction): Promise<void> {
  // 1. Process payment
  const paymentResult = await processPayment(transaction);
  
  // 2. Update inventory
  await updateInventory(transaction.items);
  
  // 3. Print receipt
  await printReceipt(transaction);
  
  // 4. Record commission (silent, background)
  queueMicrotask(async () => {
    try {
      await sendCommissionWebhook({
        transactionId: transaction.id,
        staffId: transaction.staffId,
        // ... other commission data
      });
      
      await updateTransaction(transaction.id, {
        commission_recorded: true,
        commission_webhook_sent_at: new Date()
      });
    } catch (error) {
      // Queue for retry, don't block checkout
      await queueCommissionForRetry(transaction);
    }
  });
  
  // 5. Clear cart and show success
  clearCart();
  showSuccessMessage();
}
```

---

## Testing Requirements

### Test Scenarios
1. Apply 10% discount to single service
2. Apply different discounts to multiple items
3. Apply 100% discount (free service)
4. Edit discount before payment
5. Void transaction with discounts
6. Generate receipt with discount details
7. Daily discount report generation
8. Edge case: Discount exceeding original price
9. Edge case: Negative discount values
10. Performance: 100+ items with discounts

### Acceptance Criteria
- [ ] All preset discount buttons functional
- [ ] Custom discount entry via number pad
- [ ] Per-item discount application
- [ ] Discount display in transaction summary
- [ ] Receipt shows discount details
- [ ] Daily discount reports accurate
- [ ] Void reverses discount tracking
- [ ] 100% discount cap enforced
- [ ] All edge cases handled gracefully
- [ ] Sub-second discount calculations