# PRD: EPIC 7 - iPad Daily Dashboard & End-of-Day Process

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 2.0 (Updated for React Native & Japanese Business Practices)
**Date:** June 17, 2025
**Status:** Approved for Development
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Technology Stack:** All UI components must be implemented using **React Native with TypeScript**.
* **Styling & Design System:** All UI components must adhere to the styles, colors, typography, and component principles defined in the **"BeautyHub MVP - Foundations v3.0"** document.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first**.
* **Modality:** This epic is exclusively for the **iPad (Landscape Orientation)** application.

## 1. Epic Overview

This epic provides comprehensive daily business management tools including a real-time dashboard accessible to all staff and a structured End-of-Day (EOD) process following Japanese business practices (締め処理 - shime shori). The dashboard displays key operational metrics with customizable date ranges, while the EOD process ensures proper daily closure with appointment reconciliation, cash verification, transaction review, and automated reporting to salon owners. This system improves daily operational awareness and ensures accurate financial records for Japanese tax compliance.

---

## 2. Features within this Epic

### Feature 7.1: Real-Time Daily Dashboard
* **Feature Description & User Goal:** Provide all staff with immediate access to key daily metrics and operational status.
* **Modality:** iPad
* **Priority:** MVP Must-Have

#### Dashboard Metrics:
1. **Sales Performance**
   - Total revenue (real-time)
   - Transaction count
   - Average ticket value
   - vs. Daily target (if set)

2. **Appointment Metrics**
   - Total bookings
   - Completed appointments
   - No-shows
   - Completion rate %

3. **Operational Alerts**
   - Low stock products
   - Upcoming appointments
   - Pending sync items

#### Component Specification (`Screen: Daily Dashboard` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "Daily Dashboard" | With sync status |
| **Date Filter** | Start Date - End Date | Default: Today |
| Quick Filters | Today \| Yesterday \| This Week | One-tap options |
| **Sales Section** | | |
| Total Sales | "¥125,000" | Large, prominent |
| vs Target | "85% of ¥150,000" | Progress bar |
| Transactions | "23 sales" | With growth arrow |
| Avg Ticket | "¥5,435" | Calculated |
| **Appointments Section** | | |
| Total Booked | "28 appointments" | For period |
| Completed | "23 completed" | Green |
| No-Shows | "2 no-shows" | Red |
| In Progress | "3 in progress" | Blue |
| Completion Rate | "92%" | Visual gauge |
| **Alerts Section** | | |
| Low Stock | "3 products low" | Tap for details |
| Next Hour | "5 appointments" | Quick preview |
| Sync Status | "All synced ✓" | Or pending count |
| **Payment Breakdown** | | |
| Cash | "¥45,000 (36%)" | Pie chart section |
| Card | "¥80,000 (64%)" | Pie chart section |
| **Refresh** | Pull to refresh | Manual update |

#### Real-time Updates:
```typescript
// Subscribe to real-time changes
useEffect(() => {
  const subscription = supabase
    .from('sales')
    .on('INSERT', handleNewSale)
    .on('UPDATE', handleSaleUpdate)
    .subscribe();

  const appointmentSub = supabase
    .from('appointments')
    .on('UPDATE', handleAppointmentUpdate)
    .subscribe();

  return () => {
    subscription.unsubscribe();
    appointmentSub.unsubscribe();
  };
}, []);
```

#### API Specifications:

##### GET /api/v1/dashboard/daily-metrics
**Request:**
```json
{
  "startDate": "2025-06-17",
  "endDate": "2025-06-17",
  "salonId": "uuid"
}
```

**Response:**
```json
{
  "sales": {
    "total": 125000,
    "count": 23,
    "average": 5435,
    "target": 150000,
    "byPaymentMethod": {
      "cash": 45000,
      "card": 80000
    }
  },
  "appointments": {
    "total": 28,
    "completed": 23,
    "noShows": 2,
    "inProgress": 3,
    "completionRate": 0.92
  },
  "alerts": {
    "lowStock": [
      { "productId": "uuid", "name": "Shampoo A", "remaining": 3 }
    ],
    "upcomingAppointments": 5,
    "pendingSync": 0
  },
  "lastUpdated": "2025-06-17T14:30:00Z"
}
```

---

### Feature 7.2: Comprehensive End-of-Day Process (締め処理)
* **Feature Description & User Goal:** Provide a structured, Japanese-compliant daily closure process with multiple verification steps.
* **Modality:** iPad
* **Priority:** MVP Must-Have

#### EOD Process Flow:
1. **Initiation** - Staff selects "Close Day" function
2. **Sales Reconciliation** - Review all transactions
3. **Appointment Reconciliation** - Verify completions/no-shows
4. **Cash Count** - Physical cash verification
5. **Staff Verification** - Confirm all staff clocked out
6. **Variance Review** - Address any discrepancies
7. **Manager Approval** - Final authorization
8. **Report Generation** - Automated daily report (日報)

#### Component Specification (`Screen: EOD Process` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Step 1: Sales Summary** | | |
| Header | "Step 1/6: Sales Summary" | Progress indicator |
| Total Sales | "¥125,000" | Day's total |
| Transaction List | Scrollable table | Time, amount, method |
| Refunds | "2 refunds: -¥8,000" | If any |
| Net Sales | "¥117,000" | After refunds |
| Action | "Confirm Sales ✓" | Next step |
| **Step 2: Appointments** | | |
| Scheduled | "28 appointments" | Total for day |
| Completed | "23 completed" | Green checkmarks |
| No-Shows | "2 no-shows" | Red indicators |
| Cancelled | "3 cancelled" | Strike-through |
| Unresolved | Flag appointments | Needs attention |
| Action | "Mark No-Shows" | Update status |
| **Step 3: Cash Count** | | |
| Expected Cash | "¥45,000" | From POS |
| Opening Float | "+ ¥20,000" | Morning amount |
| Cash Sales | "+ ¥45,000" | Day's cash |
| Cash Refunds | "- ¥3,000" | If any |
| Change Given | "- ¥17,000" | Total change |
| Expected Total | "= ¥45,000" | Calculated |
| Actual Count | Input field | Staff enters |
| Variance | "¥[difference]" | Red if not zero |
| Notes | Text area | Explain variance |
| **Step 4: Staff Status** | | |
| Staff List | All working today | With status |
| Clock Out Status | ✓ or ⚠️ | Visual indicators |
| Hours Worked | "8.5 hours" | Per staff |
| Action | "Confirm All Out" | Verification |
| **Step 5: Review** | | |
| Summary Display | All reconciliations | Read-only |
| Variances | Highlighted in red | With explanations |
| System Issues | Any sync failures | Log entries |
| Confirmation | "Ready to Close?" | Final check |
| **Step 6: Approval** | | |
| Manager PIN | Password field | Required |
| Digital Signature | Signature pad | Japanese hanko equivalent |
| Timestamp | "Closed at: [time]" | Audit trail |

#### Japanese Business Compliance (日報 Format):
```
=====================================
        営業日報 (Daily Business Report)
        ビューティーハブ [Salon Name]
=====================================
日付: 2025年6月17日
作成時刻: 22:30
承認者: 田中 (Manager)
=====================================

【売上概要】
総売上高: ¥125,000
返金額: ¥8,000
純売上高: ¥117,000
取引件数: 23件

【支払方法別】
現金: ¥45,000 (38.5%)
カード: ¥72,000 (61.5%)

【予約状況】
予約総数: 28件
完了: 23件 (82.1%)
キャンセル: 3件
無断キャンセル: 2件

【スタッフ実績】
田中: ¥45,000 (10件)
鈴木: ¥38,000 (8件)
山田: ¥34,000 (5件)

【在庫警告】
シャンプーA: 残3個
トリートメントB: 残2個

【現金照合】
期待額: ¥45,000
実数額: ¥44,800
差異: -¥200
理由: 釣り銭ミスの可能性

【承認】
確認者: 山田 太郎
承認者: 田中 花子
=====================================
```

#### API Specifications:

##### POST /api/v1/eod/close-day
**Request:**
```json
{
  "date": "2025-06-17",
  "salesSummary": {
    "total": 125000,
    "refunds": 8000,
    "net": 117000
  },
  "cashReconciliation": {
    "expected": 45000,
    "actual": 44800,
    "variance": -200,
    "notes": "Possible change error"
  },
  "appointments": {
    "completed": 23,
    "noShows": 2,
    "cancelled": 3
  },
  "approvedBy": "manager_uuid",
  "signature": "base64_signature_image"
}
```

**Response:**
```json
{
  "reportId": "EOD-20250617-001",
  "status": "closed",
  "emailSent": true,
  "pdfUrl": "https://storage.../eod-report.pdf"
}
```

---

### Feature 7.3: Automated Daily Reporting
* **Feature Description & User Goal:** Generate and distribute comprehensive daily reports to salon management.
* **Modality:** Backend Service
* **Priority:** MVP Must-Have

#### Report Contents:
1. **Executive Summary**
   - Key metrics vs targets
   - Notable achievements
   - Issues requiring attention

2. **Detailed Sections**
   - Complete transaction log
   - Staff performance summary
   - Inventory alerts
   - System health status

3. **Compliance Documentation**
   - Digital signatures
   - Timestamp audit trail
   - Variance explanations

#### Email Report Format:
```
Subject: [BeautyHub] Daily Report - [Salon Name] - 2025/06/17

Dear [Owner Name],

Today's business summary for [Salon Name]:

PERFORMANCE HIGHLIGHTS
• Total Revenue: ¥117,000 (78% of target)
• Appointments: 23/28 completed (82%)
• Top Performer: Tanaka-san (¥45,000)

ALERTS
• Cash variance: -¥200 (under investigation)
• Low stock: 3 products need reordering
• No-shows: 2 clients (follow-up required)

Full report attached (PDF).

Best regards,
BeautyHub System
```

---

## 3. Out of Scope for this Epic (MVP)
* Predictive analytics or forecasting
* Comparative analysis with other salons
* Automated staff scheduling based on performance
* Integration with external BI tools
* Custom report builders
* Multi-location consolidated reporting
* Automated inventory reordering
* Client behavior analytics
* Real-time notifications for metrics
* Video summaries or multimedia reports

## 4. Technical Considerations & Dependencies

### Performance Requirements:
* Dashboard load: <2 seconds
* Real-time updates: <1 second latency
* EOD process: <5 minutes total
* Report generation: <10 seconds

### Data Retention:
* Daily snapshots: 2 years
* Detailed logs: 90 days
* EOD reports: 7 years (tax requirement)

### Security & Compliance:
* Manager PIN for EOD approval
* Digital signature storage
* Audit trail for all EOD actions
* Encrypted report transmission

### Integration Points:
* POS system for transaction data
* Calendar for appointment status
* Inventory for stock levels
* Staff system for attendance
* Email service for report delivery

### Japanese Compliance:
* 日報 (nippou) format standards
* Sequential numbering system
* Proper variance documentation
* Digital hanko equivalent
* Tax authority requirements