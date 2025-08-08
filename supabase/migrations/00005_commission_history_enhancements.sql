-- ==============================================================================
-- Commission History Enhancements - SalonX Database Migration
-- ==============================================================================
--
-- Adds enhancements to the existing staff_commissions table to support
-- the comprehensive commission tracking and performance metrics system.
--
-- Changes:
-- - Add missing columns for detailed commission tracking
-- - Add indices for performance optimization
-- - Add helper functions for commission calculations
-- - Add additional RLS policies if needed
--
-- ==============================================================================

-- Add additional columns to staff_commissions table for better tracking
ALTER TABLE staff_commissions 
ADD COLUMN IF NOT EXISTS month DATE,
ADD COLUMN IF NOT EXISTS service_revenue INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS product_revenue INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS appointment_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS client_retention_rate DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS average_ticket INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS repeat_rate DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS notes TEXT,
ADD COLUMN IF NOT EXISTS calculated_by UUID REFERENCES auth.users(id);

-- Update the check constraint to include new columns
ALTER TABLE staff_commissions 
DROP CONSTRAINT IF EXISTS chk_commission_calculation;

ALTER TABLE staff_commissions 
ADD CONSTRAINT chk_commission_calculation CHECK (
  commission_amount >= 0 AND 
  service_amount >= 0 AND 
  product_amount >= 0 AND
  commission_rate >= 0 AND commission_rate <= 100 AND
  (service_revenue IS NULL OR service_revenue >= 0) AND
  (product_revenue IS NULL OR product_revenue >= 0) AND
  (appointment_count IS NULL OR appointment_count >= 0) AND
  (client_retention_rate IS NULL OR (client_retention_rate >= 0 AND client_retention_rate <= 100)) AND
  (repeat_rate IS NULL OR (repeat_rate >= 0 AND repeat_rate <= 100))
);

-- Add indices for performance optimization
CREATE INDEX IF NOT EXISTS idx_staff_commissions_month ON staff_commissions(staff_id, month);
CREATE INDEX IF NOT EXISTS idx_staff_commissions_status ON staff_commissions(salon_id, status);
CREATE INDEX IF NOT EXISTS idx_staff_commissions_created ON staff_commissions(salon_id, created_at);

-- Add unique constraint for staff/month combination to prevent duplicates
ALTER TABLE staff_commissions 
ADD CONSTRAINT IF NOT EXISTS unique_staff_month UNIQUE(staff_id, month);

-- ==============================================================================
-- HELPER FUNCTIONS FOR COMMISSION CALCULATIONS
-- ==============================================================================

-- Function to calculate staff revenue for a specific month
CREATE OR REPLACE FUNCTION calculate_staff_monthly_revenue(
  p_staff_id UUID,
  p_month DATE
)
RETURNS TABLE(
  service_revenue INTEGER,
  product_revenue INTEGER,
  appointment_count INTEGER,
  average_ticket INTEGER
) AS $$
DECLARE
  start_date DATE;
  end_date DATE;
BEGIN
  -- Calculate month boundaries
  start_date := date_trunc('month', p_month)::DATE;
  end_date := (date_trunc('month', p_month) + interval '1 month - 1 day')::DATE;
  
  RETURN QUERY
  SELECT 
    COALESCE(SUM(
      CASE WHEN ti.item_type = 'service' AND ti.staff_id = p_staff_id 
           THEN ti.total_price ELSE 0 END
    ), 0)::INTEGER as service_revenue,
    
    COALESCE(SUM(
      CASE WHEN ti.item_type = 'product' AND ti.staff_id = p_staff_id 
           THEN ti.total_price ELSE 0 END  
    ), 0)::INTEGER as product_revenue,
    
    COUNT(DISTINCT t.id)::INTEGER as appointment_count,
    
    CASE 
      WHEN COUNT(DISTINCT t.id) > 0 
      THEN (COALESCE(SUM(ti.total_price), 0) / COUNT(DISTINCT t.id))::INTEGER
      ELSE 0
    END as average_ticket
    
  FROM transactions t
  LEFT JOIN transaction_items ti ON t.id = ti.transaction_id
  WHERE t.staff_id = p_staff_id
    AND t.payment_status = 'completed'
    AND t.created_at::DATE BETWEEN start_date AND end_date;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate commission for a staff member
CREATE OR REPLACE FUNCTION calculate_monthly_commission(
  p_staff_id UUID,
  p_month DATE,
  p_commission_rate DECIMAL(5,2)
)
RETURNS TABLE(
  total_commission INTEGER,
  service_commission INTEGER,
  product_commission INTEGER,
  service_revenue INTEGER,
  product_revenue INTEGER,
  appointment_count INTEGER,
  average_ticket INTEGER
) AS $$
DECLARE
  revenue_data RECORD;
BEGIN
  -- Get revenue data
  SELECT * INTO revenue_data 
  FROM calculate_staff_monthly_revenue(p_staff_id, p_month);
  
  RETURN QUERY
  SELECT 
    (ROUND(revenue_data.service_revenue * p_commission_rate / 100) + 
     ROUND(revenue_data.product_revenue * p_commission_rate / 100))::INTEGER as total_commission,
    ROUND(revenue_data.service_revenue * p_commission_rate / 100)::INTEGER as service_commission,
    ROUND(revenue_data.product_revenue * p_commission_rate / 100)::INTEGER as product_commission,
    revenue_data.service_revenue,
    revenue_data.product_revenue,
    revenue_data.appointment_count,
    revenue_data.average_ticket;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to upsert commission record
CREATE OR REPLACE FUNCTION upsert_commission_record(
  p_staff_id UUID,
  p_month DATE,
  p_commission_rate DECIMAL(5,2),
  p_calculated_by UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  commission_data RECORD;
  commission_id UUID;
  existing_transaction_id UUID;
BEGIN
  -- Calculate commission data
  SELECT * INTO commission_data 
  FROM calculate_monthly_commission(p_staff_id, p_month, p_commission_rate);
  
  -- Find an existing transaction for this staff member in this month
  SELECT t.id INTO existing_transaction_id
  FROM transactions t
  WHERE t.staff_id = p_staff_id 
    AND t.payment_status = 'completed'
    AND t.created_at::DATE BETWEEN 
        date_trunc('month', p_month)::DATE AND 
        (date_trunc('month', p_month) + interval '1 month - 1 day')::DATE
  LIMIT 1;
  
  -- If no transaction found, we can't create commission record
  IF existing_transaction_id IS NULL THEN
    RAISE EXCEPTION 'No completed transactions found for staff % in month %', p_staff_id, p_month;
  END IF;
  
  -- Upsert commission record
  INSERT INTO staff_commissions (
    staff_id,
    transaction_id,
    month,
    service_amount,
    product_amount,
    service_revenue,
    product_revenue,
    appointment_count,
    average_ticket,
    commission_rate,
    commission_amount,
    status,
    calculated_by
  )
  VALUES (
    p_staff_id,
    existing_transaction_id,
    date_trunc('month', p_month)::DATE,
    commission_data.service_commission,
    commission_data.product_commission,
    commission_data.service_revenue,
    commission_data.product_revenue,
    commission_data.appointment_count,
    commission_data.average_ticket,
    p_commission_rate,
    commission_data.total_commission,
    'pending',
    COALESCE(p_calculated_by, auth.uid())
  )
  ON CONFLICT (staff_id, month)
  DO UPDATE SET
    service_amount = EXCLUDED.service_amount,
    product_amount = EXCLUDED.product_amount,
    service_revenue = EXCLUDED.service_revenue,
    product_revenue = EXCLUDED.product_revenue,
    appointment_count = EXCLUDED.appointment_count,
    average_ticket = EXCLUDED.average_ticket,
    commission_rate = EXCLUDED.commission_rate,
    commission_amount = EXCLUDED.commission_amount,
    calculated_by = EXCLUDED.calculated_by,
    created_at = NOW()
  RETURNING id INTO commission_id;
  
  RETURN commission_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- PERFORMANCE METRICS VIEWS
-- ==============================================================================

-- View for staff performance metrics
CREATE OR REPLACE VIEW staff_performance_metrics AS
SELECT 
  u.id as staff_id,
  u.name as staff_name,
  u.role,
  u.commission_rate,
  
  -- Current month metrics
  COALESCE(current_month.service_revenue, 0) as current_service_revenue,
  COALESCE(current_month.product_revenue, 0) as current_product_revenue,
  COALESCE(current_month.appointment_count, 0) as current_appointments,
  COALESCE(current_month.average_ticket, 0) as current_average_ticket,
  
  -- Previous month metrics  
  COALESCE(previous_month.service_revenue, 0) as previous_service_revenue,
  COALESCE(previous_month.product_revenue, 0) as previous_product_revenue,
  COALESCE(previous_month.appointment_count, 0) as previous_appointments,
  COALESCE(previous_month.average_ticket, 0) as previous_average_ticket,
  
  -- Commission data
  COALESCE(sc.commission_amount, 0) as current_commission,
  COALESCE(unpaid.unpaid_total, 0) as unpaid_commission
  
FROM users u
LEFT JOIN LATERAL calculate_staff_monthly_revenue(u.id, date_trunc('month', CURRENT_DATE)::DATE) current_month ON true
LEFT JOIN LATERAL calculate_staff_monthly_revenue(u.id, (date_trunc('month', CURRENT_DATE) - interval '1 month')::DATE) previous_month ON true
LEFT JOIN staff_commissions sc ON sc.staff_id = u.id AND sc.month = date_trunc('month', CURRENT_DATE)::DATE
LEFT JOIN LATERAL (
  SELECT SUM(commission_amount) as unpaid_total
  FROM staff_commissions 
  WHERE staff_id = u.id AND status = 'pending'
) unpaid ON true
WHERE u.is_active = true;

-- ==============================================================================
-- GRANT PERMISSIONS
-- ==============================================================================

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION calculate_staff_monthly_revenue(UUID, DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_monthly_commission(UUID, DATE, DECIMAL) TO authenticated;
GRANT EXECUTE ON FUNCTION upsert_commission_record(UUID, DATE, DECIMAL, UUID) TO authenticated;

-- Grant select on performance view
GRANT SELECT ON staff_performance_metrics TO authenticated;

-- ==============================================================================
-- VALIDATION
-- ==============================================================================

-- Validate migration
DO $$
DECLARE
  column_count INTEGER;
  index_count INTEGER;
  function_count INTEGER;
BEGIN
  -- Check new columns exist
  SELECT COUNT(*) INTO column_count
  FROM information_schema.columns 
  WHERE table_name = 'staff_commissions' 
    AND column_name IN ('month', 'service_revenue', 'product_revenue', 'appointment_count');
  
  IF column_count < 4 THEN
    RAISE EXCEPTION 'Commission table columns not added correctly: found %, expected 4+', column_count;
  END IF;
  
  -- Check indices exist
  SELECT COUNT(*) INTO index_count
  FROM pg_indexes 
  WHERE tablename = 'staff_commissions' 
    AND indexname LIKE 'idx_staff_commissions_%';
  
  IF index_count < 3 THEN
    RAISE EXCEPTION 'Commission indices not created correctly: found %, expected 3+', index_count;
  END IF;
  
  -- Check functions exist
  SELECT COUNT(*) INTO function_count
  FROM pg_proc p
  JOIN pg_namespace n ON p.pronamespace = n.oid
  WHERE n.nspname = 'public' 
    AND p.proname IN ('calculate_staff_monthly_revenue', 'calculate_monthly_commission', 'upsert_commission_record');
  
  IF function_count < 3 THEN
    RAISE EXCEPTION 'Commission functions not created correctly: found %, expected 3', function_count;
  END IF;
  
  RAISE NOTICE '✅ Commission History Enhancements Migration Completed Successfully';
  RAISE NOTICE '📊 Columns: %, Indices: %, Functions: %', column_count, index_count, function_count;
END;
$$;

-- ==============================================================================
-- COMMENTS
-- ==============================================================================

COMMENT ON FUNCTION calculate_staff_monthly_revenue(UUID, DATE) IS 'Calculate revenue metrics for a staff member for a specific month';
COMMENT ON FUNCTION calculate_monthly_commission(UUID, DATE, DECIMAL) IS 'Calculate commission amounts based on monthly revenue and commission rate';
COMMENT ON FUNCTION upsert_commission_record(UUID, DATE, DECIMAL, UUID) IS 'Insert or update commission record for a staff member';
COMMENT ON VIEW staff_performance_metrics IS 'Comprehensive performance metrics view for all active staff members';

-- ==============================================================================
-- END OF MIGRATION
-- ==============================================================================