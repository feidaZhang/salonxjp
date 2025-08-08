# PRD: EPIC 5 - Point of Sale (POS), Payments & Receipts

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 2.0 (Updated for React Native & mPOP Integration)
**Date:** June 17, 2025
**Status:** Approved for Development
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Technology Stack:** All UI components must be implemented using **React Native with TypeScript**.
* **Styling & Design System:** All UI components must adhere to the styles, colors, typography, and component principles defined in the **"BeautyHub MVP - Foundations v3.0"** document.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first**. Receipts will be in **Japanese only**.
* **Modality:** The focus is exclusively the **iPad (Landscape Orientation)** application. All peripheral integrations (Stripe BBPOS WisePad 3, Star Micronics mPOP) are via Bluetooth.

## 1. Epic Overview

This epic details the Point of Sale (POS) functionality within the BeautyHub iPad application, providing a comprehensive checkout experience. It includes integration with appointments, flexible service/product additions, secure payment processing via Stripe BBPOS WisePad 3, Japanese-compliant receipt generation via Star Micronics mPOP (58mm), refund capabilities with manager approval, and daily cash management with opening/closing procedures. The system supports both online and offline operation with intelligent queue management.

---

## 2. Features within this Epic

### Feature 5.1: Integrated Checkout with Appointment Linking
* **Feature Description & User Goal:** Seamlessly transition from completed appointments to checkout, with ability to modify services and add products while maintaining appointment linkage.
* **Modality:** iPad
* **Priority:** MVP Must-Have

#### Detailed User Flow:
1. From appointment on calendar, staff taps "Checkout" button.
2. `Screen: POS Checkout` loads with pre-populated services.
3. Staff can:
   - Add/remove services
   - Add retail products
   - Apply percentage discount
4. System validates stock availability for products.
5. Staff confirms final bill with client.
6. Proceeds to payment selection.

#### Walk-in Handling:
1. For walk-ins, staff must first block calendar time.
2. Create "Walk-in" appointment entry.
3. Then proceed to normal checkout flow.

#### Component Specification (`Screen: POS Checkout` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "Checkout - [Client Name]" | Shows appointment link |
| **Appointment Info** | "Appointment #[ID] - [Time]" | Reference number |
| **Bill Section** | | |
| Service List | Pre-populated from appointment | Editable |
| - Service Row | Name, Staff, Price | Remove button (X) |
| - Add Service | "+ Add Service" | Opens service picker |
| Product List | Empty initially | |
| - Product Row | Name, Qty, Unit Price, Total | Qty +/- buttons |
| - Add Product | "+ Add Product" | Opens product picker |
| **Discount Section** | | |
| Discount Input | "Discount %" | 0-100 range |
| Discount Amount | "- ¥[calculated]" | Auto-updates |
| **Summary** | | |
| Subtotal | "¥[amount]" | Before tax/discount |
| Discount | "- ¥[amount]" | If applied |
| Tax (10%) | "¥[amount]" | 消費税（10%） |
| **Total** | "¥[amount]" | Large, bold |
| **Actions** | | |
| Cancel | "Cancel Checkout" | Returns to calendar |
| Proceed | "Proceed to Payment" | Next step |

#### Stock Validation:
```typescript
interface StockCheck {
  productId: string;
  requested: number;
  available: number;
  canSell: boolean;
}

// Block sale if insufficient stock
const validateStock = async (items: CartItem[]): Promise<StockCheck[]> => {
  const checks = await Promise.all(
    items.map(item => checkProductStock(item))
  );
  
  if (checks.some(check => !check.canSell)) {
    showError("Insufficient stock for selected items");
    return checks;
  }
  
  return checks;
};
```

#### API Specifications:

##### POST /api/v1/pos/validate-checkout
**Request:**
```json
{
  "appointmentId": "uuid",
  "items": [
    {
      "type": "service",
      "id": "uuid",
      "staffId": "uuid",
      "price": 5000
    },
    {
      "type": "product",
      "id": "uuid",
      "quantity": 2,
      "unitPrice": 3000
    }
  ],
  "discountPercent": 10
}
```

**Response:**
```json
{
  "valid": true,
  "subtotal": 11000,
  "discountAmount": 1100,
  "taxAmount": 990,
  "total": 10890,
  "stockChecks": [
    {
      "productId": "uuid",
      "available": true
    }
  ]
}
```

---

### Feature 5.2: Payment Processing with Multiple Methods
* **Feature Description & User Goal:** Process payments via Stripe Terminal for cards or cash with proper tracking.
* **Modality:** iPad with external hardware
* **Priority:** MVP Must-Have

#### Payment Flow - Card (Stripe Terminal):
1. Staff selects "Card Payment".
2. App connects to BBPOS WisePad 3.
3. Amount sent to terminal.
4. Customer completes payment on terminal.
5. Result returned to iPad.
6. On success, proceed to receipt.

#### Payment Flow - Cash:
1. Staff selects "Cash Payment".
2. `Modal: Cash Payment` opens.
3. Staff enters amount tendered.
4. System calculates change.
5. On confirmation:
   - Payment recorded
   - Cash drawer opens automatically
6. Proceed to receipt.

#### Component Specification (`Screen: Payment Selection` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "Payment Method" | |
| **Total Display** | "Total Due: ¥[amount]" | Large, prominent |
| **Payment Options** | | |
| Card Button | "💳 Card Payment" | Primary button |
| Cash Button | "💴 Cash Payment" | Secondary button |
| **Status Section** | | |
| Terminal Status | "Terminal: Connected ✓" | Real-time status |
| Offline Mode | "⚠️ Offline Mode Active" | If no internet |

#### Component Specification (`Modal: Cash Payment` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "Cash Payment" | |
| **Amount Due** | "¥[total]" | Large display |
| **Input** | "Amount Tendered" | Number pad input |
| **Change Display** | "Change: ¥[calculated]" | Auto-calculates |
| **Actions** | | |
| Cancel | "Cancel" | |
| Confirm | "Complete Payment" | Opens drawer |

#### Offline Payment Queue:
```typescript
interface QueuedPayment {
  id: string;
  appointmentId: string;
  amount: number;
  method: 'card' | 'cash';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  attempts: number;
  lastAttempt: Date;
}

// Maximum 50 queued transactions
const MAX_QUEUE_SIZE = 50;

// Retry logic for queued card payments
const processQueuedPayments = async () => {
  const pending = await getQueuedPayments('pending');
  
  for (const payment of pending) {
    if (payment.method === 'card' && payment.attempts < 3) {
      await retryCardPayment(payment);
    }
  }
};
```

---

### Feature 5.3: Japanese-Compliant Receipt System
* **Feature Description & User Goal:** Generate tax-compliant receipts with customer choice of delivery method.
* **Modality:** iPad with mPOP printer
* **Priority:** MVP Must-Have

#### Receipt Options Flow:
1. After payment success, `Modal: Receipt Options` appears.
2. Customer chooses:
   - Email receipt
   - Print receipt  
   - Both
   - No receipt
3. System processes choice and generates receipt.

#### Japanese Receipt Format (58mm):
```
================================
      [Salon Logo]
      ビューティーハブ
      [Salon Name]
================================
〒xxx-xxxx
東京都渋谷区...
TEL: 03-xxxx-xxxx
事業者登録番号: T1234567890123
--------------------------------
日付: 2025年6月17日 14:30
レシート番号: BH-20250617-001
担当: 田中
--------------------------------
【サービス】
カット              ¥5,000
カラー              ¥8,000

【商品】
シャンプー 250ml x2   ¥6,000
--------------------------------
小計               ¥19,000
割引 (10%)          -¥1,900
--------------------------------
税抜金額            ¥17,100
消費税（10%）        ¥1,710
--------------------------------
合計               ¥18,810
--------------------------------
お預かり            ¥20,000
お釣り              ¥1,190
--------------------------------
支払方法: 現金
--------------------------------
ご来店ありがとうございました
またのお越しをお待ちしております
================================
```

#### Component Specification (`Modal: Receipt Options` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "Receipt Options" | |
| **Customer Info** | | |
| Email Input | "Email Address" | Pre-filled if known |
| **Options** | | |
| Email Button | "📧 Send Email Receipt" | Enabled if email valid |
| Print Button | "🖨️ Print Receipt" | Always enabled |
| Both Button | "📧🖨️ Email & Print" | Convenience option |
| Skip Button | "No Receipt" | Completes without |
| **Status** | | |
| Printer Status | "Printer: Connected ✓" | Real-time |

#### API Specifications:

##### POST /api/v1/receipts/generate
**Request:**
```json
{
  "saleId": "uuid",
  "deliveryMethod": ["email", "print"],
  "email": "customer@example.com"
}
```

**Response:**
```json
{
  "receiptNumber": "BH-20250617-001",
  "emailSent": true,
  "printQueued": true,
  "pdfUrl": "https://storage.../receipt.pdf"
}
```

---

### Feature 5.4: Refund Management
* **Feature Description & User Goal:** Process full or partial refunds with manager approval and proper tracking.
* **Modality:** iPad
* **Priority:** MVP Must-Have

#### Refund Flow:
1. Access original transaction via customer history or receipt number.
2. Select items to refund (full or partial).
3. Manager enters PIN/password for approval.
4. Process refund to original payment method.
5. Generate refund receipt.

#### Component Specification (`Modal: Process Refund` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "Process Refund" | |
| **Original Transaction** | | |
| Receipt # | "BH-20250617-001" | Reference |
| Date/Time | Original transaction | |
| Total | "¥18,810" | Original amount |
| **Refund Items** | | |
| Item List | Checkboxes for each | Select items |
| Refund Total | "¥[calculated]" | Updates on selection |
| **Manager Approval** | | |
| Password Input | "Manager Password" | Required |
| **Reason** | | |
| Text Area | "Refund Reason" | Required |
| **Actions** | | |
| Cancel | "Cancel" | |
| Process | "Process Refund" | Validates manager |

---

### Feature 5.5: Daily Cash Management & Reconciliation
* **Feature Description & User Goal:** Manage daily cash operations with opening float, tracking, and end-of-day reconciliation.
* **Modality:** iPad
* **Priority:** MVP Must-Have

#### Opening Day Flow:
1. Staff navigates to "Open Day" function.
2. Counts and enters opening cash amount.
3. System records opening float.
4. POS functions become available.

#### Closing Day Flow:
1. Staff navigates to "Close Day" function.
2. System shows:
   - Expected cash (opening + cash sales - change)
   - Card sales summary
   - Total sales
3. Staff counts actual cash.
4. Enters counted amount.
5. System calculates variance.
6. Staff adds notes for discrepancies.
7. Generates end-of-day report.

#### Component Specification (`Screen: Daily Cash Management` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Open Day Section** | | |
| Header | "Open Business Day" | |
| Date Display | Current date | |
| Cash Input | "Opening Cash Amount" | ¥ input |
| Confirm Button | "Open Day" | Enables POS |
| **Close Day Section** | | |
| Header | "Close Business Day" | |
| Summary | | |
| - Opening | "¥[amount]" | From morning |
| - Cash Sales | "+ ¥[amount]" | Day's total |
| - Cash Given | "- ¥[amount]" | Change given |
| - Expected | "= ¥[amount]" | Calculated |
| Actual Input | "Counted Cash" | Staff enters |
| Variance | "¥[difference]" | Red if short |
| Notes | "Variance Notes" | If discrepancy |
| **Day Summary** | | |
| Total Sales | "¥[amount]" | All methods |
| Transactions | "[count]" | Number of sales |
| Refunds | "¥[amount]" | If any |
| **Actions** | | |
| Save Report | "Close Day" | Finalizes |

---

## 3. Out of Scope for this Epic (MVP)
* Split payment across multiple methods
* Credit/debit functionality beyond Stripe Terminal
* Gift cards or loyalty point redemption as payment
* Tips/gratuity handling
* PayPay, IC card payments (pending Stripe support)
* Remote payment collection
* Layaway or installment payments
* Currency other than JPY
* Tax rates other than 10%
* Customizable receipt templates

## 4. Technical Considerations & Dependencies

### Hardware Integration:
* **Stripe Terminal SDK:** For BBPOS WisePad 3
* **Star Micronics SDK:** For mPOP printer/drawer
* Both via Bluetooth with React Native bridges

### Offline Capabilities:
```typescript
// Offline payment storage
interface OfflineStorage {
  queuedPayments: QueuedPayment[];
  dailyCashLog: CashTransaction[];
  lastSync: Date;
}

// Sync on reconnection
const syncOfflineData = async () => {
  const offline = await getOfflineData();
  
  // Process payments
  for (const payment of offline.queuedPayments) {
    await processPayment(payment);
  }
  
  // Sync cash transactions
  await syncCashTransactions(offline.dailyCashLog);
};
```

### Receipt Generation:
* Japanese font support (Noto Sans JP)
* 58mm thermal printer format
* ESC/POS commands for mPOP
* PDF generation for email receipts

### Performance Requirements:
* Checkout screen load: <1 second
* Payment processing: <5 seconds
* Receipt generation: <2 seconds
* Stock validation: <500ms

### Security:
* PCI compliance via Stripe
* Manager PINs hashed locally
* Audit trail for all transactions
* Refund approval logging