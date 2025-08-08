# Commission Calculation Engine

## Overview

The commission system in BeautyHub Staff App provides flexible, transparent calculations that salon owners can configure while giving staff clear visibility into their earnings.

## Commission Rule Structure

### Rule Types

1. **Service Commission** - Percentage of service revenue
2. **Product Commission** - Percentage of retail sales  
3. **Tier Bonus** - Additional percentage when reaching sales milestones

### Database Configuration

```sql
-- Example commission rules for a salon
INSERT INTO commission_rules (salon_id, name, rule_type, conditions, commission_type, commission_value) VALUES
-- Service commissions
(salon_id, 'Basic Cut Commission', 'service', '{"service_category": "cut"}', 'percentage', 25),
(salon_id, 'Color Service Commission', 'service', '{"service_category": "color"}', 'percentage', 30),
(salon_id, 'Perm Commission', 'service', '{"service_category": "perm"}', 'percentage', 35),
(salon_id, 'Treatment Commission', 'service', '{"service_category": "treatment"}', 'percentage', 20),

-- Product commission
(salon_id, 'Retail Product Sales', 'product', '{}', 'percentage', 10),

-- Tier bonuses (applied on top of base commission)
(salon_id, 'Silver Tier Bonus', 'tier_bonus', '{"monthly_sales_min": 500000, "monthly_sales_max": 799999}', 'percentage', 5),
(salon_id, 'Gold Tier Bonus', 'tier_bonus', '{"monthly_sales_min": 800000, "monthly_sales_max": 999999}', 'percentage', 8),
(salon_id, 'Platinum Tier Bonus', 'tier_bonus', '{"monthly_sales_min": 1000000}', 'percentage', 10);
```

## Calculation Flow

### 1. Real-time Calculation (Per Transaction)

```mermaid
flowchart TD
    A[POS Transaction Complete] --> B[Webhook Received]
    B --> C{Valid Transaction?}
    C -->|No| D[Log Error]
    C -->|Yes| E[Identify Staff & Services]
    E --> F[Apply Service Rules]
    F --> G[Apply Product Rules]
    G --> H[Calculate Base Commission]
    H --> I[Store in commission_calculations]
    I --> J[Send Notification]
```

### 2. Monthly Aggregation

```mermaid
flowchart TD
    A[End of Day Process] --> B[Sum Daily Transactions]
    B --> C[Calculate Monthly Total]
    C --> D{Tier Bonus Achieved?}
    D -->|Yes| E[Apply Tier Bonus]
    D -->|No| F[Base Commission Only]
    E --> G[Update Monthly Record]
    F --> G
    G --> H[Update Staff Dashboard]
```

## Calculation Examples

### Example 1: Simple Service

```typescript
// Transaction: Hair Cut ¥5,000
const transaction = {
  service: "Hair Cut",
  category: "cut",
  amount: 5000,
  staff_id: "xxx"
};

// Rule: 25% for cuts
const commission = 5000 * 0.25 = 1250;

// Display:
"カット ¥5,000 × 25% = ¥1,250"
```

### Example 2: Multiple Services + Products

```typescript
// Transaction
const transaction = {
  services: [
    { name: "Cut", category: "cut", amount: 5000 },
    { name: "Color", category: "color", amount: 8000 }
  ],
  products: [
    { name: "Shampoo", amount: 3000 }
  ],
  total: 16000
};

// Calculation
const cutCommission = 5000 * 0.25;      // ¥1,250
const colorCommission = 8000 * 0.30;    // ¥2,400
const productCommission = 3000 * 0.10;  // ¥300
const totalCommission = 3950;           // ¥3,950

// Display:
"カット ¥5,000 × 25% = ¥1,250
カラー ¥8,000 × 30% = ¥2,400
シャンプー ¥3,000 × 10% = ¥300
合計: ¥3,950"
```

### Example 3: With Tier Bonus

```typescript
// Monthly totals
const monthlyStats = {
  total_sales: 850000,
  base_commission: 212500  // 25% average
};

// Gold tier achieved (¥800,000+)
const tierBonus = 850000 * 0.08;  // ¥68,000

// Total commission
const totalCommission = 212500 + 68000;  // ¥280,500

// Display:
"月間売上: ¥850,000
基本歩合 (25%): ¥212,500
ゴールドボーナス (8%): ¥68,000
合計歩合: ¥280,500"
```

## Implementation Details

### Commission Calculation Function

```sql
-- PostgreSQL function for commission calculation
CREATE OR REPLACE FUNCTION calculate_commission(
    p_staff_id UUID,
    p_amount DECIMAL,
    p_service_category VARCHAR,
    p_transaction_type VARCHAR
) RETURNS DECIMAL AS $$
DECLARE
    v_commission_rate DECIMAL;
    v_commission DECIMAL;
BEGIN
    -- Get applicable commission rate
    SELECT commission_value INTO v_commission_rate
    FROM commission_rules
    WHERE salon_id = (SELECT salon_id FROM users WHERE id = p_staff_id)
    AND is_active = true
    AND rule_type = p_transaction_type
    AND (
        conditions IS NULL OR
        conditions @> jsonb_build_object('service_category', p_service_category)
    )
    ORDER BY created_at DESC
    LIMIT 1;
    
    -- Calculate commission
    v_commission := p_amount * (v_commission_rate / 100);
    
    RETURN v_commission;
END;
$$ LANGUAGE plpgsql;
```

### Real-time Update Trigger

```sql
-- Trigger to update commission on transaction
CREATE OR REPLACE FUNCTION update_commission_on_transaction()
RETURNS TRIGGER AS $$
BEGIN
    -- Update daily commission cache
    INSERT INTO commission_calculations (
        user_id,
        salon_id,
        year,
        month,
        total_sales,
        calculation_details
    ) VALUES (
        NEW.staff_id,
        NEW.salon_id,
        EXTRACT(YEAR FROM NEW.transaction_date),
        EXTRACT(MONTH FROM NEW.transaction_date),
        NEW.amount,
        jsonb_build_array(
            jsonb_build_object(
                'date', NEW.transaction_date,
                'transaction_id', NEW.id,
                'service_name', NEW.service_name,
                'amount', NEW.amount,
                'commission_rate', NEW.commission_rate,
                'commission_amount', NEW.commission_amount
            )
        )
    )
    ON CONFLICT (user_id, year, month) DO UPDATE
    SET 
        total_sales = commission_calculations.total_sales + NEW.amount,
        calculation_details = commission_calculations.calculation_details || 
            jsonb_build_array(
                jsonb_build_object(
                    'date', NEW.transaction_date,
                    'transaction_id', NEW.id,
                    'service_name', NEW.service_name,
                    'amount', NEW.amount,
                    'commission_rate', NEW.commission_rate,
                    'commission_amount', NEW.commission_amount
                )
            ),
        updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

## Edge Cases & Special Handling

### 1. Refunds/Cancellations

```typescript
// When a service is refunded
const handleRefund = (transaction) => {
  // Create negative commission entry
  const refundEntry = {
    ...transaction,
    amount: -transaction.amount,
    commission_amount: -transaction.commission_amount,
    type: 'refund'
  };
  
  // This will subtract from monthly total
};
```

### 2. Partial Services

```typescript
// Assistant helped with service
const handleAssistantWork = (transaction) => {
  const mainStylist = transaction.staff_id;
  const assistant = transaction.assistant_id;
  
  // Split could be configured per salon
  const mainCommission = transaction.commission * 0.7;
  const assistantCommission = transaction.commission * 0.3;
};
```

### 3. No-shows

- No transaction = No commission
- Only completed, paid services generate commission

### 4. Tips

- Tips are NOT included in commission calculations
- Tips go 100% to staff (tracked separately)

## Display Format

### Staff Dashboard View

```javascript
// Commission breakdown component
const CommissionBreakdown = ({ data }) => {
  return (
    <div>
      <h3>歩合計算詳細</h3>
      
      {/* Summary */}
      <div className="summary">
        <div>基本歩合: ¥{data.base_commission.toLocaleString()}</div>
        <div>ボーナス: ¥{data.tier_bonus.toLocaleString()}</div>
        <div>調整: ¥{data.adjustments.toLocaleString()}</div>
        <div>合計: ¥{data.total.toLocaleString()}</div>
      </div>
      
      {/* Detailed breakdown */}
      <div className="details">
        {data.transactions.map(tx => (
          <div key={tx.id}>
            {tx.service_name} ¥{tx.amount.toLocaleString()} 
            × {tx.commission_rate}% 
            = ¥{tx.commission_amount.toLocaleString()}
          </div>
        ))}
      </div>
    </div>
  );
};
```

## Monthly Finalization

### End of Month Process

1. **Lock Period** - Last day of month at 23:59
2. **Final Calculation** - Include all transactions up to cutoff
3. **Apply Tier Bonuses** - Based on final monthly total
4. **Generate Report** - Detailed PDF for records
5. **Status Update** - Change from 'calculating' to 'final'

### Manual Adjustments

- Only salon owners can make adjustments
- All adjustments logged with reason
- Adjustments appear as separate line item
- Staff notified of any adjustments

## Security & Audit

### Data Access

- Staff can only view their own commissions
- All access logged in audit table
- No bulk export functionality
- Watermarked display on sensitive screens

### Verification

```sql
-- Verify commission calculation matches POS
SELECT 
    cc.month,
    cc.total_sales,
    cc.total_commission,
    pos.total_sales as pos_total,
    ABS(cc.total_sales - pos.total_sales) as difference
FROM commission_calculations cc
JOIN pos_monthly_totals pos ON 
    cc.user_id = pos.staff_id AND
    cc.year = pos.year AND
    cc.month = pos.month
WHERE ABS(cc.total_sales - pos.total_sales) > 1;
```

## Performance Optimization

### Caching Strategy

1. **Real-time Cache** - Current day in memory
2. **Daily Aggregation** - Previous days in database
3. **Monthly Summary** - Pre-calculated totals
4. **Historical Data** - Archived after 2 years

### Query Optimization

```sql
-- Index for fast commission queries
CREATE INDEX idx_commission_calc_lookup 
ON commission_calculations(user_id, year DESC, month DESC);

-- Materialized view for dashboard
CREATE MATERIALIZED VIEW staff_commission_summary AS
SELECT 
    user_id,
    year,
    month,
    total_sales,
    total_commission,
    status
FROM commission_calculations
WITH DATA;

-- Refresh hourly
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('refresh-commission-summary', '0 * * * *', 
  'REFRESH MATERIALIZED VIEW CONCURRENTLY staff_commission_summary');
```