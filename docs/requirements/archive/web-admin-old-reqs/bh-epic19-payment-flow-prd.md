# PRD: Payment Flow Enhancement

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 1.0
**Date:** June 25, 2025
**Status:** Draft for Review
**Author:** Chief Technology Officer (CTO)

---

## 0. Notes for Implementation
* **Technology Stack:** React Native with TypeScript for iPad app. Integration with Stripe Terminal SDK and mPOP printer SDK.
* **Styling & Design System:** All UI components must adhere to BeautyHub design system.
* **Language:** All UI text in **Japanese first**.
* **Modality:** This enhancement is exclusively for the **iPad POS** application.
* **Dependencies:** Requires updates to POS Epic 5 and API specification.

## 1. Enhancement Overview

This PRD addresses critical payment flow gaps in the current POS system, adding support for split payments, partial refunds, failed payment recovery, deposit management, dispute resolution, and enhanced daily reconciliation. These features are essential for Japanese salon operations where payment flexibility and accurate cash handling are paramount.

---

## 2. Features within this Enhancement

### Feature PF.1: Split Payment Support
* **Feature Description & User Goal:** Enable customers to pay using multiple payment methods (cash + card, multiple cards) for a single transaction.
* **Modality:** iPad POS
* **Priority:** MVP Critical

#### Split Payment Types:
1. **Cash + Card** - Most common in Japan
2. **Multiple Cards** - Different amounts on each
3. **Card + Points** (future consideration)

#### Component Specification (`Modal: Split Payment` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | 分割払い | Close button |
| **Total Amount** | 合計: ¥12,500 | Large, prominent |
| **Payment Methods** | | |
| Method 1 | 現金 | Default first |
| - Amount Input | ¥5,000 | Numeric keypad |
| - Remaining | 残り: ¥7,500 | Auto-calculated |
| Add Method | + 支払方法を追加 | Max 3 methods |
| Method 2 | カード | Dropdown select |
| - Amount Input | ¥7,500 | Auto-fills remaining |
| **Validation** | | |
| Total Check | Must equal invoice | Real-time |
| Warning | 合計が一致しません | If mismatch |
| **Process Button** | 決済を処理 | When balanced |

#### Processing Flow:
```typescript
interface SplitPayment {
  payments: Array<{
    method: 'cash' | 'card';
    amount: number;
    stripePaymentIntentId?: string;
    cashTendered?: number;
    change?: number;
  }>;
  validateTotal(): boolean;
  processSequentially(): Promise<PaymentResult>;
  rollbackOnFailure(): Promise<void>;
}
```

#### API Endpoint Enhancement:
```json
POST /api/v1/pos/checkout
{
  "appointmentId": "uuid",
  "items": [...],
  "payments": [
    {
      "method": "cash",
      "amount": 5000,
      "tendered": 5000
    },
    {
      "method": "card",
      "amount": 7500,
      "stripePaymentIntentId": "pi_xxxxx"
    }
  ]
}
```

---

### Feature PF.2: Partial Refund Workflow
* **Feature Description & User Goal:** Process refunds for specific items or amounts while maintaining audit trail.
* **Modality:** iPad POS
* **Priority:** MVP Critical

#### Refund Types:
1. **Item-level** - Specific service/product
2. **Custom amount** - Partial amount of item
3. **Full refund** - Entire transaction

#### Component Specification (`Screen: Refund Process` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Original Sale** | 元の取引 | |
| Receipt # | BH-20250620-001 | Searchable |
| Date/Time | 2025/06/20 14:30 | Reference |
| Total | ¥12,500 | Original amount |
| **Items List** | | |
| Service/Product | Name, price | Checkboxes |
| Quantity | For products | Adjustable |
| Refund Amount | Per item | Editable |
| **Refund Summary** | | |
| Selected Items | 2 items | Count |
| Refund Total | ¥8,000 | Calculated |
| **Reason** | 返金理由 | Required dropdown |
| - Options | 顧客都合 / 品質問題 / その他 | |
| Notes | メモ | Optional text |
| **Authorization** | | |
| Manager PIN | 管理者PIN | Required |
| **Process** | 返金を処理 | Final action |

#### Refund Audit Trail:
```typescript
interface RefundRecord {
  originalSaleId: string;
  refundId: string;
  items: RefundItem[];
  totalRefunded: number;
  reason: RefundReason;
  notes?: string;
  authorizedBy: string;
  processedBy: string;
  timestamp: Date;
  paymentMethod: 'cash' | 'card' | 'original_method';
  stripeRefundId?: string;
}
```

---

### Feature PF.3: Failed Payment Recovery
* **Feature Description & User Goal:** Handle card declines and payment failures gracefully with recovery options.
* **Modality:** iPad POS
* **Priority:** MVP Must-Have

#### Failure Scenarios:
1. **Card Declined** - Insufficient funds, etc.
2. **Network Timeout** - Connection issues
3. **Device Error** - Terminal problems

#### Component Specification (`Modal: Payment Failed` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Error Icon** | ⚠️ | Red, animated |
| **Title** | 決済エラー | Bold |
| **Message** | Based on error type | Clear explanation |
| **Error Details** | | |
| - Declined | カードが拒否されました | |
| - Network | 通信エラー | |
| - Device | 端末エラー | |
| **Recovery Options** | | |
| Retry | もう一度試す | Same payment |
| New Card | 別のカードを使用 | Different card |
| Cash | 現金で支払う | Switch method |
| Split | 分割払い | Multiple methods |
| **Actions** | | |
| Primary | Selected option | Context-aware |
| Cancel | 取引をキャンセル | Void transaction |

#### Recovery Flow:
```typescript
interface PaymentRecovery {
  attemptNumber: number;
  maxAttempts: 3;
  failureReason: string;
  
  async retry(): Promise<PaymentResult>;
  async switchMethod(newMethod: PaymentMethod): Promise<PaymentResult>;
  async splitPayment(): Promise<PaymentResult>;
  logFailure(): void;
}
```

---

### Feature PF.4: Deposit & Prepayment Management
* **Feature Description & User Goal:** Handle advance payments for online bookings and manage deposits.
* **Modality:** iPad POS + Store Web
* **Priority:** MVP Must-Have

#### Deposit Types:
1. **Booking deposits** - Fixed amount or percentage
2. **Full prepayment** - 100% advance
3. **Package prepayment** - Multi-service bundles

#### Component Specification (`Deposit Tracking` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Appointment Info** | | |
| Deposit Status | デポジット済み ✓ | Green indicator |
| Amount Paid | ¥3,000 | Prepaid amount |
| Payment Date | 2025/06/18 | When paid |
| **At Checkout** | | |
| Total Due | ¥12,500 | Full amount |
| Less Deposit | -¥3,000 | Auto-deducted |
| Balance Due | ¥9,500 | Remaining |
| **Refund Option** | | |
| If Cancelled | デポジット返金 | Manager approval |

#### Database Schema Addition:
```sql
CREATE TABLE payment_deposits (
  id UUID PRIMARY KEY,
  appointment_id UUID REFERENCES appointments(id),
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(20),
  stripe_payment_intent_id VARCHAR(255),
  status VARCHAR(20), -- held, applied, refunded
  paid_at TIMESTAMPTZ,
  applied_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ
);
```

---

### Feature PF.5: Payment Dispute Resolution
* **Feature Description & User Goal:** Handle customer payment disputes and chargebacks efficiently.
* **Modality:** iPad POS + Web Admin
* **Priority:** MVP Must-Have

#### Dispute Types:
1. **Same-day disputes** - Immediate resolution
2. **Chargebacks** - Credit card disputes
3. **Amount disputes** - Pricing disagreements

#### Component Specification (`Dispute Management` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Quick Actions** | 当日の問題解決 | iPad access |
| View Receipt | レシート確認 | Original record |
| Adjust Amount | 金額調整 | With reason |
| Issue Credit | クレジット発行 | Future use |
| **Documentation** | | |
| Photos | 証拠写真 | Receipt, work |
| Notes | 詳細メモ | What happened |
| **Resolution** | | |
| Action Taken | 対応内容 | Required |
| Manager Sign | 承認 | Digital signature |

---

### Feature PF.6: Enhanced Daily Cash Reconciliation
* **Feature Description & User Goal:** Detailed cash tracking with denomination counting and variance investigation.
* **Modality:** iPad POS
* **Priority:** MVP Must-Have

#### Enhanced EOD Cash Count:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Denomination Count** | 現金種別カウント | |
| ¥10,000 bills | 枚数: [ 5 ] | = ¥50,000 |
| ¥5,000 bills | 枚数: [ 3 ] | = ¥15,000 |
| ¥1,000 bills | 枚数: [ 12 ] | = ¥12,000 |
| ¥500 coins | 枚数: [ 4 ] | = ¥2,000 |
| ¥100 coins | 枚数: [ 15 ] | = ¥1,500 |
| ¥50 coins | 枚数: [ 2 ] | = ¥100 |
| ¥10 coins | 枚数: [ 30 ] | = ¥300 |
| ¥5 coins | 枚数: [ 10 ] | = ¥50 |
| ¥1 coins | 枚数: [ 50 ] | = ¥50 |
| **Total Counted** | 合計: ¥81,000 | Auto-sum |
| **Expected** | 予想額: ¥81,200 | From system |
| **Variance** | 差異: -¥200 | Highlighted |
| **Investigation** | | |
| Common Causes | よくある原因 | Checklist |
| - Change error | お釣りミス ☑ | |
| - Missing receipt | レシート不明 ☐ | |
| - Other | その他 ☐ | |
| Notes | 詳細: | Required if variance |

#### Reconciliation Report:
```
=================================
   現金照合レポート
   2025年6月20日 22:00
=================================
開始現金: ¥20,000
現金売上: ¥75,000
現金返金: -¥3,000
お釣り: -¥11,000
---------------------------------
予想現金: ¥81,200
実際現金: ¥81,000
差異: -¥200 (0.25%)
---------------------------------
原因: お釣りミスの可能性
確認者: 田中太郎
=================================
```

---

## 3. Technical Considerations

### State Management:
```typescript
interface POSState {
  currentSale: {
    items: SaleItem[];
    payments: Payment[];
    deposits: Deposit[];
  };
  reconciliation: {
    expectedCash: number;
    actualCash: number;
    denominations: DenominationCount;
    variance: number;
    notes: string;
  };
}
```

### Error Handling:
- Network resilience with retry logic
- Rollback mechanisms for partial failures
- Clear error messages in Japanese
- Audit trail for all payment actions

### Performance Requirements:
- Payment processing: <3 seconds
- Refund authorization: <2 seconds
- Receipt retrieval: <1 second
- Cash count calculation: Real-time

### Security Requirements:
- Manager PIN for refunds/voids
- Encrypted payment data
- PCI compliance via Stripe
- Audit logs for all transactions

---

## 4. Migration & Training

### Data Migration:
- Historical transaction compatibility
- Deposit record creation for existing bookings

### Staff Training Topics:
1. Split payment process
2. Refund authorization
3. Failed payment handling
4. Cash counting procedure
5. Dispute documentation

### Rollout Strategy:
1. Beta test with single salon
2. Staff training sessions
3. Phased rollout by region
4. 24/7 support during transition