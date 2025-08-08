-- End of Day (EOD) System Database Schema
-- Comprehensive tables for EOD reconciliation and POS locking

-- EOD Reports table to store comprehensive daily reports
CREATE TABLE IF NOT EXISTS eod_reports (
  id TEXT PRIMARY KEY,
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE NOT NULL,
  report_date DATE NOT NULL,
  generated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  generated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Core financial data
  total_revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_transactions INTEGER NOT NULL DEFAULT 0,
  cash_counted DECIMAL(10,2) NOT NULL DEFAULT 0,
  cash_variance DECIMAL(10,2) NOT NULL DEFAULT 0,
  
  -- Complete report data as JSONB for flexibility
  report_data JSONB NOT NULL DEFAULT '{}',
  
  -- Status and notes
  status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'approved')),
  notes TEXT,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Constraints
  UNIQUE(salon_id, report_date)
);

-- POS Locks table to track system locks
CREATE TABLE IF NOT EXISTS pos_locks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE NOT NULL,
  
  -- Lock details
  locked_by UUID REFERENCES users(id) ON DELETE SET NULL NOT NULL,
  locked_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  lock_reason TEXT NOT NULL DEFAULT 'end_of_day_completion',
  eod_report_id TEXT REFERENCES eod_reports(id) ON DELETE SET NULL,
  
  -- Unlock details (if unlocked)
  unlocked_by UUID REFERENCES users(id) ON DELETE SET NULL,
  unlocked_at TIMESTAMPTZ,
  unlock_reason TEXT,
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_eod_reports_salon_date ON eod_reports(salon_id, report_date DESC);
CREATE INDEX IF NOT EXISTS idx_eod_reports_generated_by ON eod_reports(generated_by);
CREATE INDEX IF NOT EXISTS idx_pos_locks_salon_active ON pos_locks(salon_id, is_active);
CREATE INDEX IF NOT EXISTS idx_pos_locks_locked_by ON pos_locks(locked_by);

-- Add RLS policies for multi-tenant security
ALTER TABLE eod_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos_locks ENABLE ROW LEVEL SECURITY;

-- EOD Reports policies
CREATE POLICY "Users can only access reports from their salon" ON eod_reports
  FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id'::text);

-- POS Locks policies  
CREATE POLICY "Users can only access locks from their salon" ON pos_locks
  FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id'::text);

-- Add manager PIN column to users table if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'manager_pin') THEN
        ALTER TABLE users ADD COLUMN manager_pin TEXT;
    END IF;
END $$;

-- Database functions for EOD operations

-- Function to get daily transaction stats
CREATE OR REPLACE FUNCTION get_daily_transaction_stats(
  p_salon_id UUID,
  p_date DATE DEFAULT CURRENT_DATE
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_revenue', COALESCE(SUM(total_amount), 0),
    'transaction_count', COUNT(*),
    'cash_transactions', COUNT(*) FILTER (WHERE payment_method = 'cash'),
    'card_transactions', COUNT(*) FILTER (WHERE payment_method = 'card'),
    'digital_transactions', COUNT(*) FILTER (WHERE payment_method = 'digital'),
    'average_transaction', COALESCE(AVG(total_amount), 0),
    'largest_transaction', COALESCE(MAX(total_amount), 0),
    'smallest_transaction', COALESCE(MIN(total_amount), 0)
  )
  INTO result
  FROM transactions 
  WHERE salon_id = p_salon_id
    AND DATE(created_at) = p_date
    AND payment_status = 'completed';
    
  RETURN result;
END;
$$;

-- Function to calculate expected cash balance
CREATE OR REPLACE FUNCTION calculate_expected_cash_balance(
  p_salon_id UUID,
  p_date DATE DEFAULT CURRENT_DATE
)
RETURNS DECIMAL(10,2)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  cash_sales DECIMAL(10,2);
  opening_balance DECIMAL(10,2) := 10000; -- Default opening balance
BEGIN
  -- Get total cash sales for the day
  SELECT COALESCE(SUM(total_amount), 0)
  INTO cash_sales
  FROM transactions
  WHERE salon_id = p_salon_id
    AND DATE(created_at) = p_date
    AND payment_method = 'cash'
    AND payment_status = 'completed';
    
  RETURN opening_balance + cash_sales;
END;
$$;

-- Function to check if POS is locked
CREATE OR REPLACE FUNCTION is_pos_locked(p_salon_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  lock_exists BOOLEAN := FALSE;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM pos_locks 
    WHERE salon_id = p_salon_id 
      AND is_active = TRUE
  ) INTO lock_exists;
  
  RETURN lock_exists;
END;
$$;

-- Function to get staff performance for EOD
CREATE OR REPLACE FUNCTION get_staff_performance_today(p_salon_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(
    json_build_object(
      'staff_id', u.id,
      'staff_name', u.name,
      'total_transactions', COALESCE(staff_stats.transaction_count, 0),
      'total_revenue', COALESCE(staff_stats.total_revenue, 0),
      'service_revenue', COALESCE(staff_stats.service_revenue, 0),
      'product_revenue', COALESCE(staff_stats.product_revenue, 0),
      'average_transaction', COALESCE(staff_stats.average_transaction, 0),
      'commission_earned', COALESCE(staff_stats.total_revenue * u.commission_rate, 0)
    )
  )
  INTO result
  FROM users u
  LEFT JOIN (
    SELECT 
      t.staff_id,
      COUNT(*) as transaction_count,
      SUM(t.total_amount) as total_revenue,
      SUM(CASE WHEN ti.item_type = 'service' THEN ti.total_price ELSE 0 END) as service_revenue,
      SUM(CASE WHEN ti.item_type = 'product' THEN ti.total_price ELSE 0 END) as product_revenue,
      AVG(t.total_amount) as average_transaction
    FROM transactions t
    LEFT JOIN transaction_items ti ON t.id = ti.transaction_id
    WHERE t.salon_id = p_salon_id
      AND DATE(t.created_at) = CURRENT_DATE
      AND t.payment_status = 'completed'
    GROUP BY t.staff_id
  ) staff_stats ON u.id = staff_stats.staff_id
  WHERE u.salon_id = p_salon_id 
    AND u.is_active = TRUE;
    
  RETURN COALESCE(result, '[]'::json);
END;
$$;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON eod_reports TO authenticated;
GRANT ALL ON pos_locks TO authenticated;
GRANT EXECUTE ON FUNCTION get_daily_transaction_stats TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_expected_cash_balance TO authenticated;
GRANT EXECUTE ON FUNCTION is_pos_locked TO authenticated;
GRANT EXECUTE ON FUNCTION get_staff_performance_today TO authenticated;

-- Add triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_eod_reports_updated_at
  BEFORE UPDATE ON eod_reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_pos_locks_updated_at
  BEFORE UPDATE ON pos_locks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Insert some sample data for testing (only if in development)
-- This would typically be handled by seed scripts
INSERT INTO eod_reports (
  id,
  salon_id,
  report_date,
  generated_by,
  total_revenue,
  total_transactions,
  cash_counted,
  cash_variance,
  report_data
) VALUES (
  'EOD-SAMPLE-001',
  (SELECT id FROM salons LIMIT 1),
  CURRENT_DATE - INTERVAL '1 day',
  (SELECT id FROM users WHERE role IN ('manager', 'owner') LIMIT 1),
  125000,
  18,
  45000,
  500,
  '{
    "summary": {
      "totalRevenue": 125000,
      "totalTransactions": 18,
      "averageTransaction": 6944,
      "peakHour": "14:00"
    },
    "staffPerformance": [
      {
        "staffId": "staff-1",
        "staffName": "田中 美香",
        "totalRevenue": 75000,
        "transactions": 12
      }
    ]
  }'
) ON CONFLICT (salon_id, report_date) DO NOTHING;

-- Comments for documentation
COMMENT ON TABLE eod_reports IS 'Comprehensive end-of-day reports with financial reconciliation';
COMMENT ON TABLE pos_locks IS 'POS system lock tracking for business closure management';
COMMENT ON FUNCTION get_daily_transaction_stats IS 'Generate comprehensive daily transaction statistics';
COMMENT ON FUNCTION calculate_expected_cash_balance IS 'Calculate expected cash drawer balance based on transactions';
COMMENT ON FUNCTION is_pos_locked IS 'Check if POS system is currently locked for a salon';
COMMENT ON FUNCTION get_staff_performance_today IS 'Generate staff performance metrics for current day';