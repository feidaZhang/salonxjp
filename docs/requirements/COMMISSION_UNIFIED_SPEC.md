# SalonX Commission Management System - Unified Specification
## Version 1.0 - January 2025

---

## Executive Summary

The SalonX Commission Management System provides transparent, accurate commission tracking across three integrated applications: POS Tablet (recording), Web Admin (configuration & approval), and Staff App (viewing). This document serves as the single source of truth for commission logic implementation across all systems.

---

## System Architecture

### Three-App Integration Model

```
┌─────────────────────────────────────────────────────────────────┐
│                     Commission System Architecture                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  POS Tablet (Flutter)          Web Admin (Next.js)               │
│  ┌──────────────────┐         ┌──────────────────┐              │
│  │ • Record trans.  │         │ • Configure rates │              │
│  │ • Assign staff   │         │ • Set tiers       │              │
│  │ • Trigger calc.  │         │ • Approve monthly │              │
│  │ • Handle refunds │         │ • Export payroll  │              │
│  └────────┬─────────┘         └────────┬─────────┘              │
│           │                             │                        │
│           ▼                             ▼                        │
│  ┌──────────────────────────────────────────────┐               │
│  │          Supabase Database (PostgreSQL)      │               │
│  │  • commission_rules                          │               │
│  │  • commission_calculations                   │               │
│  │  • commission_transactions                   │               │
│  │  • Triggers for auto-calculation             │               │
│  │  • RLS for access control                    │               │
│  └──────────────┬───────────────────────────────┘               │
│                 │                                                │
│                 ▼                                                │
│  ┌──────────────────────────────────────────────┐               │
│  │           Staff App (Next.js PWA)            │               │
│  │  • View own commission (staff)               │               │
│  │  • View team commission (managers)           │               │
│  │  • Real-time updates                         │               │
│  │  • Monthly summaries                         │               │
│  └──────────────────────────────────────────────┘               │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow Sequence

```mermaid
sequenceDiagram
    participant POS as POS Tablet
    participant DB as Supabase
    participant Calc as Calculation Engine
    participant Staff as Staff App
    participant Admin as Web Admin

    POS->>DB: 1. Record Transaction (staff_id, amount, services)
    DB->>Calc: 2. Trigger commission calculation
    Calc->>DB: 3. Store in commission_transactions
    DB->>Staff: 4. Real-time update (webhook)
    
    Note over DB: Hourly aggregation job
    
    DB->>DB: 5. Update commission_calculations
    
    Note over Admin: Month-end process
    
    Admin->>DB: 6. Review & approve monthly totals
    DB->>Staff: 7. Show approved commission
    Admin->>Admin: 8. Export for payroll
```

---

## Commission Structure

### Base Commission Rates (Role-Based)

```typescript
interface BaseCommissionRates {
  junior_stylist: 25;     // 25% of service revenue
  stylist: 30;            // 30% of service revenue
  senior_stylist: 35;     // 35% of service revenue
  manager: 40;            // 40% of service revenue
}
```

### Performance Tier Bonuses

```typescript
interface PerformanceTiers {
  bronze: {
    threshold_min: 300000;  // ¥300,000
    threshold_max: 499999;  // ¥499,999
    bonus_rate: 2;          // +2%
  };
  silver: {
    threshold_min: 500000;  // ¥500,000
    threshold_max: 799999;  // ¥799,999
    bonus_rate: 5;          // +5%
  };
  gold: {
    threshold_min: 800000;  // ¥800,000
    threshold_max: 999999;  // ¥999,999
    bonus_rate: 8;          // +8%
  };
  platinum: {
    threshold_min: 1000000; // ¥1,000,000+
    threshold_max: null;
    bonus_rate: 10;         // +10%
  };
}
```

### Product Commission

```typescript
interface ProductCommission {
  flat_rate: 10;           // 10% on all products
  configurable: true;      // Can be changed per salon
}
```

---

## Business Rules

### Commission Calculation Rules

1. **Base Calculation**
   - Commission is calculated on the FINAL price (after discounts)
   - Formula: `(final_price * commission_rate) / 100`
   - Amounts are rounded down to nearest yen

2. **Discount Handling**
   - If service is discounted, commission applies to discounted amount
   - Configurable per salon (can be changed to original price)
   - Default: Calculate on final price

3. **Staff Assignment**
   - Primary staff member receives 100% of commission
   - No split commission in MVP
   - Staff must be assigned at checkout

4. **Refund Processing**
   - Refunds automatically create negative commission entry
   - Applied immediately upon refund processing
   - Affects current month if within period, otherwise next month

5. **Tips and Nomination Fees**
   - NOT included in commission calculation
   - 100% goes directly to staff member
   - Tracked separately in database

6. **Month-End Processing**
   - Calculations finalized on last day of month at 23:59
   - Owner must approve before staff can see final amounts
   - Once approved, cannot be modified (only adjustments allowed)

### Access Control Rules

| Role | View Own | View Team | View All | Configure | Approve |
|------|----------|-----------|----------|-----------|---------|
| Staff | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manager | ✅ | ✅ | ❌ | ❌ | ❌ |
| Owner | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## Database Schema

### Core Tables

```sql
-- Commission configuration per salon
CREATE TABLE commission_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id UUID NOT NULL REFERENCES salons(id),
    
    -- Role-based rates
    junior_stylist_rate DECIMAL(5,2) DEFAULT 25.00,
    stylist_rate DECIMAL(5,2) DEFAULT 30.00,
    senior_stylist_rate DECIMAL(5,2) DEFAULT 35.00,
    manager_rate DECIMAL(5,2) DEFAULT 40.00,
    
    -- Product commission
    product_commission_rate DECIMAL(5,2) DEFAULT 10.00,
    
    -- Performance tiers
    tier_bronze_threshold DECIMAL(10,2) DEFAULT 300000,
    tier_bronze_bonus DECIMAL(5,2) DEFAULT 2.00,
    tier_silver_threshold DECIMAL(10,2) DEFAULT 500000,
    tier_silver_bonus DECIMAL(5,2) DEFAULT 5.00,
    tier_gold_threshold DECIMAL(10,2) DEFAULT 800000,
    tier_gold_bonus DECIMAL(5,2) DEFAULT 8.00,
    tier_platinum_threshold DECIMAL(10,2) DEFAULT 1000000,
    tier_platinum_bonus DECIMAL(5,2) DEFAULT 10.00,
    
    -- Configuration
    calculate_on_discounted BOOLEAN DEFAULT true,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES users(id),
    
    CONSTRAINT one_rule_per_salon UNIQUE(salon_id)
);

-- Individual commission records
CREATE TABLE commission_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id UUID NOT NULL REFERENCES salons(id),
    staff_id UUID NOT NULL REFERENCES users(id),
    transaction_id UUID NOT NULL REFERENCES transactions(id),
    
    -- Transaction details
    transaction_date DATE NOT NULL,
    service_amount DECIMAL(10,2),
    product_amount DECIMAL(10,2),
    original_amount DECIMAL(10,2),
    discount_amount DECIMAL(10,2),
    final_amount DECIMAL(10,2),
    
    -- Commission calculation
    commission_rate DECIMAL(5,2),
    commission_amount DECIMAL(10,2),
    
    -- Type
    transaction_type TEXT CHECK (transaction_type IN ('service', 'product', 'refund')),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_commission_staff_date (staff_id, transaction_date),
    INDEX idx_commission_salon_month (salon_id, transaction_date)
);

-- Monthly aggregated commissions
CREATE TABLE commission_calculations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id UUID NOT NULL REFERENCES salons(id),
    staff_id UUID NOT NULL REFERENCES users(id),
    
    -- Period
    year INTEGER NOT NULL,
    month INTEGER NOT NULL,
    
    -- Totals
    total_sales DECIMAL(12,2) DEFAULT 0,
    service_sales DECIMAL(12,2) DEFAULT 0,
    product_sales DECIMAL(12,2) DEFAULT 0,
    
    -- Commission breakdown
    base_commission DECIMAL(12,2) DEFAULT 0,
    tier_bonus DECIMAL(12,2) DEFAULT 0,
    adjustments DECIMAL(12,2) DEFAULT 0,
    total_commission DECIMAL(12,2) DEFAULT 0,
    
    -- Performance tier achieved
    performance_tier TEXT,
    
    -- Status
    status TEXT DEFAULT 'calculating' CHECK (status IN ('calculating', 'pending_approval', 'approved', 'paid')),
    
    -- Approval
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT unique_staff_month UNIQUE(staff_id, year, month)
);

-- RLS Policies
ALTER TABLE commission_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_calculations ENABLE ROW LEVEL SECURITY;

-- Staff can only see their own
CREATE POLICY staff_view_own ON commission_transactions
    FOR SELECT
    USING (staff_id = auth.uid());

CREATE POLICY staff_view_own_calc ON commission_calculations
    FOR SELECT
    USING (staff_id = auth.uid());

-- Managers can see all in their salon
CREATE POLICY manager_view_all ON commission_transactions
    FOR SELECT
    USING (
        salon_id IN (
            SELECT salon_id FROM users 
            WHERE id = auth.uid() AND role = 'manager'
        )
    );

-- Owners can see and modify everything
CREATE POLICY owner_full_access ON commission_transactions
    FOR ALL
    USING (
        salon_id IN (
            SELECT salon_id FROM users 
            WHERE id = auth.uid() AND role = 'owner'
        )
    );
```

### Database Triggers

```sql
-- Trigger to calculate commission on transaction insert
CREATE OR REPLACE FUNCTION calculate_commission_on_transaction()
RETURNS TRIGGER AS $$
DECLARE
    v_commission_rate DECIMAL(5,2);
    v_commission_amount DECIMAL(10,2);
    v_staff_role TEXT;
    v_rules commission_rules;
BEGIN
    -- Get staff role
    SELECT role INTO v_staff_role
    FROM users
    WHERE id = NEW.staff_id;
    
    -- Get commission rules
    SELECT * INTO v_rules
    FROM commission_rules
    WHERE salon_id = NEW.salon_id;
    
    -- Determine base commission rate
    CASE v_staff_role
        WHEN 'junior_stylist' THEN v_commission_rate := v_rules.junior_stylist_rate;
        WHEN 'stylist' THEN v_commission_rate := v_rules.stylist_rate;
        WHEN 'senior_stylist' THEN v_commission_rate := v_rules.senior_stylist_rate;
        WHEN 'manager' THEN v_commission_rate := v_rules.manager_rate;
        ELSE v_commission_rate := 0;
    END CASE;
    
    -- Calculate commission amount
    IF v_rules.calculate_on_discounted THEN
        v_commission_amount := FLOOR((NEW.final_amount * v_commission_rate) / 100);
    ELSE
        v_commission_amount := FLOOR((NEW.original_amount * v_commission_rate) / 100);
    END IF;
    
    -- Insert commission record
    INSERT INTO commission_transactions (
        salon_id,
        staff_id,
        transaction_id,
        transaction_date,
        service_amount,
        product_amount,
        original_amount,
        discount_amount,
        final_amount,
        commission_rate,
        commission_amount,
        transaction_type
    ) VALUES (
        NEW.salon_id,
        NEW.staff_id,
        NEW.id,
        NEW.created_at::DATE,
        NEW.service_total,
        NEW.product_total,
        NEW.subtotal,
        NEW.discount_total,
        NEW.total_amount,
        v_commission_rate,
        v_commission_amount,
        CASE 
            WHEN NEW.service_total > 0 THEN 'service'
            ELSE 'product'
        END
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calculate_commission_after_transaction
AFTER INSERT ON transactions
FOR EACH ROW
EXECUTE FUNCTION calculate_commission_on_transaction();

-- Trigger for refund handling
CREATE OR REPLACE FUNCTION handle_refund_commission()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'refunded' AND OLD.status != 'refunded' THEN
        -- Create negative commission entry
        INSERT INTO commission_transactions (
            salon_id,
            staff_id,
            transaction_id,
            transaction_date,
            final_amount,
            commission_amount,
            transaction_type
        )
        SELECT 
            salon_id,
            staff_id,
            transaction_id,
            CURRENT_DATE,
            -final_amount,
            -commission_amount,
            'refund'
        FROM commission_transactions
        WHERE transaction_id = NEW.id
        AND transaction_type != 'refund';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER handle_refund_commission_trigger
AFTER UPDATE ON transactions
FOR EACH ROW
EXECUTE FUNCTION handle_refund_commission();
```

---

## API Specifications

### POS Tablet → Database

```typescript
// Webhook triggered after successful checkout
POST /webhook/transaction-complete
{
  "transaction_id": "uuid",
  "salon_id": "uuid",
  "staff_id": "uuid",          // Primary staff member
  "customer_id": "uuid",
  "services": [
    {
      "id": "uuid",
      "name": "カット",
      "original_price": 5000,
      "discount_amount": 500,
      "final_price": 4500
    }
  ],
  "products": [
    {
      "id": "uuid",
      "name": "シャンプー",
      "quantity": 1,
      "unit_price": 3000,
      "total": 3000
    }
  ],
  "subtotal": 8000,
  "discount_total": 500,
  "tax_amount": 750,
  "total_amount": 8250,
  "payment_method": "cash",
  "tips": 0,
  "created_at": "2025-01-27T14:30:00Z"
}
```

### Web Admin APIs

```typescript
// Get commission configuration
GET /api/v1/admin/commission/rules
Response: {
  "salon_id": "uuid",
  "rules": {
    "base_rates": {
      "junior_stylist": 25,
      "stylist": 30,
      "senior_stylist": 35,
      "manager": 40
    },
    "product_rate": 10,
    "performance_tiers": {...},
    "calculate_on_discounted": true
  }
}

// Update commission configuration
PUT /api/v1/admin/commission/rules
{
  "base_rates": {...},
  "product_rate": 10,
  "performance_tiers": {...},
  "calculate_on_discounted": true
}

// Get monthly commission for approval
GET /api/v1/admin/commission/monthly?year=2025&month=1
Response: {
  "period": "2025-01",
  "staff_commissions": [
    {
      "staff_id": "uuid",
      "staff_name": "田中 太郎",
      "role": "senior_stylist",
      "total_sales": 850000,
      "base_commission": 297500,
      "tier_bonus": 68000,
      "adjustments": 0,
      "total_commission": 365500,
      "performance_tier": "gold",
      "status": "pending_approval"
    }
  ],
  "totals": {
    "total_sales": 3400000,
    "total_commission": 1190000
  }
}

// Approve monthly commission
POST /api/v1/admin/commission/approve
{
  "year": 2025,
  "month": 1,
  "staff_ids": ["uuid1", "uuid2"],
  "notes": "1月分承認"
}

// Export for payroll
GET /api/v1/admin/commission/export?year=2025&month=1&format=csv
Response: CSV file with commission details
```

### Staff App APIs

```typescript
// Get own commission (staff)
GET /api/v1/staff/commission/mine?year=2025&month=1
Response: {
  "period": "2025-01",
  "summary": {
    "total_sales": 850000,
    "base_commission": 297500,
    "tier_bonus": 68000,
    "total_commission": 365500,
    "performance_tier": "gold",
    "status": "approved"
  },
  "daily_breakdown": [
    {
      "date": "2025-01-15",
      "sales": 45000,
      "commission": 15750,
      "transactions": 8
    }
  ],
  "transactions": [
    {
      "date": "2025-01-15T10:30:00Z",
      "customer_name": "佐藤 様",
      "service": "カット + カラー",
      "amount": 13000,
      "commission_rate": 35,
      "commission": 4550
    }
  ]
}

// Get team commission (managers only)
GET /api/v1/staff/commission/team?year=2025&month=1
Response: {
  "period": "2025-01",
  "team_members": [
    {
      "staff_id": "uuid",
      "name": "山田 花子",
      "role": "stylist",
      "total_sales": 650000,
      "total_commission": 227500,
      "performance_tier": "silver"
    }
  ],
  "team_totals": {
    "total_sales": 3400000,
    "total_commission": 1190000,
    "average_per_staff": 238000
  }
}
```

---

## Implementation Phases

### Phase 1: Database & Core Logic (Days 1-2)
- Create commission tables
- Implement calculation triggers
- Set up RLS policies
- Test with sample data

### Phase 2: POS Integration (Days 3-4)
- Add staff assignment to checkout
- Implement transaction webhook
- Handle refund logic
- Silent commission recording

### Phase 3: Web Admin Configuration (Days 5-6)
- Build commission rules UI
- Create approval workflow
- Implement payroll export
- Add adjustment capabilities

### Phase 4: Staff App Display (Days 7-8)
- Real-time commission display
- Manager team view
- Monthly summaries
- Performance tier visualization

### Phase 5: Testing & Validation (Days 9-10)
- End-to-end testing
- Performance testing
- Security validation
- User acceptance testing

---

## Security Considerations

1. **Data Access**
   - Row Level Security enforced at database level
   - JWT tokens validate user identity
   - API middleware checks role permissions

2. **Audit Trail**
   - All configuration changes logged
   - Approval actions recorded with timestamp
   - Adjustment history maintained

3. **Data Protection**
   - Commission data encrypted at rest
   - HTTPS for all API communications
   - No bulk export without owner approval

---

## Performance Requirements

- Commission calculation: < 100ms per transaction
- Real-time updates: < 1 second to Staff App
- Monthly aggregation: < 5 seconds for 10,000 transactions
- Report generation: < 3 seconds
- Concurrent users: Support 100+ staff viewing simultaneously

---

## Monitoring & Alerts

1. **Calculation Accuracy**
   - Daily reconciliation with POS totals
   - Alert if variance > ¥100

2. **System Health**
   - Monitor calculation trigger performance
   - Alert if processing delay > 5 seconds

3. **Business Alerts**
   - Notify owner when month-end approval needed
   - Alert staff when commission approved

---

## Appendix: Calculation Examples

### Example 1: Simple Service
```
Service: カット
Original Price: ¥5,000
Discount: 10% (¥500)
Final Price: ¥4,500

Staff: Senior Stylist (35% base rate)
Monthly Sales So Far: ¥850,000 (Gold tier: +8%)

Commission Calculation:
Base: ¥4,500 × 35% = ¥1,575
Tier Bonus: ¥4,500 × 8% = ¥360
Total Commission: ¥1,935
```

### Example 2: Refund Scenario
```
Original Transaction: ¥10,000
Commission Earned: ¥3,500

Refund Processed: Full refund
Refund Entry: -¥10,000
Commission Reversal: -¥3,500

Net Commission: ¥0
```

---

*This specification serves as the authoritative guide for implementing commission management across all SalonX applications.*