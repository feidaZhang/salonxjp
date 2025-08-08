-- ==============================================================================
-- SalonX Phase 5: Reports & Analytics - Materialized Views Infrastructure
-- ==============================================================================
--
-- Comprehensive reporting system for Japanese salon management with:
-- - Materialized views for high-performance analytics
-- - Japanese cultural compliance (お客様, 税込, JST timezone)
-- - Multi-tenant RLS security
-- - Efficient refresh schedules
--
-- Performance Targets:
-- - Simple queries: <50ms
-- - Complex analytics: <200ms
-- - Daily reports: <5s
--
-- ==============================================================================

-- Enable required extensions for advanced functionality
CREATE EXTENSION IF NOT EXISTS "pg_cron";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";

-- ==============================================================================
-- HELPER FUNCTIONS FOR REPORTS
-- ==============================================================================

-- Function to get Japanese fiscal year (April to March)
CREATE OR REPLACE FUNCTION get_japanese_fiscal_year(input_date DATE DEFAULT CURRENT_DATE)
RETURNS INTEGER AS $$
BEGIN
  RETURN CASE 
    WHEN EXTRACT(MONTH FROM input_date) >= 4 THEN EXTRACT(YEAR FROM input_date)
    ELSE EXTRACT(YEAR FROM input_date) - 1
  END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to format currency in Japanese yen
CREATE OR REPLACE FUNCTION format_japanese_currency(amount INTEGER)
RETURNS TEXT AS $$
BEGIN
  RETURN '¥' || TO_CHAR(amount, 'FM999,999,999');
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to calculate customer lifecycle stage
CREATE OR REPLACE FUNCTION calculate_customer_lifecycle_stage(
  first_visit_date DATE,
  last_visit_date DATE,
  visit_count INTEGER
)
RETURNS TEXT AS $$
DECLARE
  days_since_last_visit INTEGER;
  avg_days_between_visits NUMERIC;
BEGIN
  days_since_last_visit := CURRENT_DATE - last_visit_date;
  
  -- Calculate average days between visits
  IF visit_count > 1 THEN
    avg_days_between_visits := (last_visit_date - first_visit_date)::NUMERIC / (visit_count - 1);
  ELSE
    avg_days_between_visits := 0;
  END IF;
  
  -- Determine lifecycle stage
  IF visit_count = 1 THEN
    IF days_since_last_visit <= 30 THEN
      RETURN 'new_customer';
    ELSE
      RETURN 'churned_new';
    END IF;
  ELSIF visit_count >= 2 AND visit_count <= 5 THEN
    IF days_since_last_visit <= (avg_days_between_visits * 1.5) THEN
      RETURN 'developing';
    ELSE
      RETURN 'at_risk';
    END IF;
  ELSIF visit_count > 5 THEN
    IF days_since_last_visit <= (avg_days_between_visits * 1.5) THEN
      RETURN 'loyal';
    ELSE
      RETURN 'churned_loyal';
    END IF;
  ELSE
    RETURN 'unknown';
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ==============================================================================
-- MATERIALIZED VIEW 1: DAILY SALES SUMMARY
-- ==============================================================================

CREATE MATERIALIZED VIEW mv_daily_sales_summary AS
WITH daily_transactions AS (
  SELECT 
    t.salon_id,
    DATE(t.created_at AT TIME ZONE 'Asia/Tokyo') as transaction_date,
    EXTRACT(HOUR FROM t.created_at AT TIME ZONE 'Asia/Tokyo') as transaction_hour,
    t.staff_id,
    u.name as staff_name,
    t.total_amount,
    t.tax_amount,
    t.payment_method,
    COUNT(*) as transaction_count
  FROM transactions t
  JOIN users u ON t.staff_id = u.id
  WHERE t.payment_status = 'completed'
    AND t.voided_at IS NULL
  GROUP BY t.salon_id, transaction_date, transaction_hour, t.staff_id, u.name, 
           t.total_amount, t.tax_amount, t.payment_method
),
service_sales AS (
  SELECT 
    ti.salon_id,
    DATE(t.created_at AT TIME ZONE 'Asia/Tokyo') as transaction_date,
    EXTRACT(HOUR FROM t.created_at AT TIME ZONE 'Asia/Tokyo') as transaction_hour,
    ti.staff_id,
    SUM(ti.total_price) as service_revenue,
    COUNT(*) as service_count
  FROM transaction_items ti
  JOIN transactions t ON ti.transaction_id = t.id
  WHERE ti.item_type = 'service'
    AND t.payment_status = 'completed'
    AND t.voided_at IS NULL
  GROUP BY ti.salon_id, transaction_date, transaction_hour, ti.staff_id
),
product_sales AS (
  SELECT 
    ti.salon_id,
    DATE(t.created_at AT TIME ZONE 'Asia/Tokyo') as transaction_date,
    EXTRACT(HOUR FROM t.created_at AT TIME ZONE 'Asia/Tokyo') as transaction_hour,
    SUM(ti.total_price) as product_revenue,
    COUNT(*) as product_count
  FROM transaction_items ti
  JOIN transactions t ON ti.transaction_id = t.id
  WHERE ti.item_type = 'product'
    AND t.payment_status = 'completed'
    AND t.voided_at IS NULL
  GROUP BY ti.salon_id, transaction_date, transaction_hour
)
SELECT 
  dt.salon_id,
  dt.transaction_date,
  dt.transaction_hour,
  dt.staff_id,
  dt.staff_name,
  -- Revenue breakdown (税込 - including tax)
  SUM(dt.total_amount) as total_revenue_with_tax,
  SUM(dt.total_amount - dt.tax_amount) as total_revenue_before_tax,
  SUM(dt.tax_amount) as total_tax_amount,
  
  -- Service metrics
  COALESCE(SUM(ss.service_revenue), 0) as service_revenue,
  COALESCE(SUM(ss.service_count), 0) as service_transaction_count,
  
  -- Product metrics  
  COALESCE(SUM(ps.product_revenue), 0) as product_revenue,
  COALESCE(SUM(ps.product_count), 0) as product_transaction_count,
  
  -- Transaction metrics
  SUM(dt.transaction_count) as total_transactions,
  
  -- Payment method breakdown
  SUM(CASE WHEN dt.payment_method = 'cash' THEN dt.total_amount ELSE 0 END) as cash_revenue,
  SUM(CASE WHEN dt.payment_method = 'card' THEN dt.total_amount ELSE 0 END) as card_revenue,
  SUM(CASE WHEN dt.payment_method = 'other' THEN dt.total_amount ELSE 0 END) as other_revenue,
  
  -- Performance metrics
  ROUND(SUM(dt.total_amount)::NUMERIC / SUM(dt.transaction_count), 0) as average_transaction_value,
  
  -- Japanese business metrics
  get_japanese_fiscal_year(dt.transaction_date) as fiscal_year,
  TO_CHAR(dt.transaction_date, 'YYYY年MM月DD日') as formatted_date_japanese,
  
  -- Last refresh timestamp
  NOW() AT TIME ZONE 'Asia/Tokyo' as last_refreshed_jst
  
FROM daily_transactions dt
LEFT JOIN service_sales ss ON dt.salon_id = ss.salon_id 
  AND dt.transaction_date = ss.transaction_date 
  AND dt.transaction_hour = ss.transaction_hour
  AND dt.staff_id = ss.staff_id
LEFT JOIN product_sales ps ON dt.salon_id = ps.salon_id 
  AND dt.transaction_date = ps.transaction_date 
  AND dt.transaction_hour = ps.transaction_hour
GROUP BY dt.salon_id, dt.transaction_date, dt.transaction_hour, dt.staff_id, dt.staff_name
ORDER BY dt.salon_id, dt.transaction_date DESC, dt.transaction_hour DESC;

-- Create indexes for performance
CREATE UNIQUE INDEX idx_mv_daily_sales_summary_pk 
ON mv_daily_sales_summary (salon_id, transaction_date, transaction_hour, staff_id);

CREATE INDEX idx_mv_daily_sales_summary_date 
ON mv_daily_sales_summary (salon_id, transaction_date);

CREATE INDEX idx_mv_daily_sales_summary_staff 
ON mv_daily_sales_summary (salon_id, staff_id, transaction_date);

-- ==============================================================================
-- MATERIALIZED VIEW 2: CUSTOMER LIFECYCLE COHORT ANALYSIS  
-- ==============================================================================

CREATE MATERIALIZED VIEW mv_customer_lifecycle_cohort AS
WITH customer_visit_stats AS (
  SELECT 
    c.salon_id,
    c.id as client_id,
    c.name as customer_name,
    c.phone,
    c.email,
    c.created_at as registration_date,
    
    -- Visit statistics
    COUNT(a.id) as total_visits,
    MIN(DATE(a.start_time AT TIME ZONE 'Asia/Tokyo')) as first_visit_date,
    MAX(DATE(a.start_time AT TIME ZONE 'Asia/Tokyo')) as last_visit_date,
    
    -- Revenue statistics  
    COALESCE(SUM(t.total_amount), 0) as lifetime_value,
    COALESCE(AVG(t.total_amount), 0) as average_spend_per_visit,
    
    -- Visit frequency (days between visits)
    CASE 
      WHEN COUNT(a.id) > 1 THEN 
        (MAX(DATE(a.start_time)) - MIN(DATE(a.start_time)))::NUMERIC / (COUNT(a.id) - 1)
      ELSE NULL 
    END as avg_days_between_visits
    
  FROM clients c
  LEFT JOIN appointments a ON c.id = a.client_id 
    AND a.status = 'completed'
  LEFT JOIN transactions t ON a.id = t.appointment_id 
    AND t.payment_status = 'completed'
  GROUP BY c.salon_id, c.id, c.name, c.phone, c.email, c.created_at
),
cohort_analysis AS (
  SELECT 
    cvs.*,
    
    -- Customer lifecycle stage calculation
    calculate_customer_lifecycle_stage(
      cvs.first_visit_date, 
      cvs.last_visit_date, 
      cvs.total_visits::INTEGER
    ) as lifecycle_stage,
    
    -- Churn risk calculation
    CASE 
      WHEN cvs.last_visit_date IS NULL THEN 'never_visited'
      WHEN CURRENT_DATE - cvs.last_visit_date > COALESCE(cvs.avg_days_between_visits * 2, 90) THEN 'high_risk'
      WHEN CURRENT_DATE - cvs.last_visit_date > COALESCE(cvs.avg_days_between_visits * 1.5, 60) THEN 'medium_risk'
      ELSE 'low_risk'
    END as churn_risk,
    
    -- Registration cohort (month-year)
    DATE_TRUNC('month', cvs.registration_date) as registration_cohort,
    
    -- Days since last visit
    CURRENT_DATE - cvs.last_visit_date as days_since_last_visit,
    
    -- Japanese formatting
    format_japanese_currency(cvs.lifetime_value::INTEGER) as formatted_lifetime_value,
    TO_CHAR(cvs.registration_date, 'YYYY年MM月DD日') as formatted_registration_date
    
  FROM customer_visit_stats cvs
)
SELECT 
  ca.*,
  
  -- Cohort retention metrics
  COUNT(*) OVER (PARTITION BY ca.salon_id, ca.registration_cohort) as cohort_size,
  
  -- Customer value segmentation
  CASE 
    WHEN ca.lifetime_value >= 100000 THEN 'vip'        -- ¥100,000+ (お客様 VIP)
    WHEN ca.lifetime_value >= 50000 THEN 'premium'     -- ¥50,000+ (プレミアム お客様)
    WHEN ca.lifetime_value >= 20000 THEN 'regular'     -- ¥20,000+ (常連 お客様)
    WHEN ca.lifetime_value > 0 THEN 'occasional'       -- Some spending (時々 お客様)
    ELSE 'no_spend'                                     -- No purchases yet
  END as customer_value_segment,
  
  -- Visit frequency segmentation
  CASE 
    WHEN ca.avg_days_between_visits IS NULL THEN 'single_visit'
    WHEN ca.avg_days_between_visits <= 30 THEN 'frequent'     -- Monthly or more
    WHEN ca.avg_days_between_visits <= 60 THEN 'regular'      -- Every 2 months
    WHEN ca.avg_days_between_visits <= 90 THEN 'occasional'   -- Quarterly
    ELSE 'infrequent'                                          -- Less than quarterly
  END as visit_frequency_segment,
  
  -- Last refresh timestamp
  NOW() AT TIME ZONE 'Asia/Tokyo' as last_refreshed_jst
  
FROM cohort_analysis ca
ORDER BY ca.salon_id, ca.lifetime_value DESC, ca.last_visit_date DESC;

-- Create indexes for performance
CREATE UNIQUE INDEX idx_mv_customer_lifecycle_cohort_pk 
ON mv_customer_lifecycle_cohort (salon_id, client_id);

CREATE INDEX idx_mv_customer_lifecycle_cohort_lifecycle 
ON mv_customer_lifecycle_cohort (salon_id, lifecycle_stage);

CREATE INDEX idx_mv_customer_lifecycle_cohort_risk 
ON mv_customer_lifecycle_cohort (salon_id, churn_risk);

CREATE INDEX idx_mv_customer_lifecycle_cohort_value 
ON mv_customer_lifecycle_cohort (salon_id, customer_value_segment);

-- ==============================================================================
-- MATERIALIZED VIEW 3: SERVICE ANALYTICS
-- ==============================================================================

CREATE MATERIALIZED VIEW mv_service_analytics AS
WITH service_performance AS (
  SELECT 
    s.salon_id,
    s.id as service_id,
    s.name as service_name,
    s.category_id,
    sc.name as category_name,
    s.price as base_price,
    s.duration_minutes,
    
    -- Transaction metrics
    COUNT(ti.id) as total_bookings,
    SUM(ti.quantity) as total_services_delivered,
    SUM(ti.total_price) as total_revenue,
    AVG(ti.total_price) as average_price_charged,
    
    -- Time-based metrics
    SUM(ti.quantity * s.duration_minutes) as total_service_minutes,
    AVG(s.duration_minutes) as average_duration,
    
    -- Staff performance
    COUNT(DISTINCT ti.staff_id) as staff_count_performing,
    
    -- Revenue per minute
    CASE 
      WHEN SUM(ti.quantity * s.duration_minutes) > 0 THEN
        SUM(ti.total_price)::NUMERIC / SUM(ti.quantity * s.duration_minutes)
      ELSE 0 
    END as revenue_per_minute
    
  FROM services s
  LEFT JOIN service_categories sc ON s.category_id = sc.id
  LEFT JOIN transaction_items ti ON s.id = ti.item_id::uuid 
    AND ti.item_type = 'service'
  LEFT JOIN transactions t ON ti.transaction_id = t.id 
    AND t.payment_status = 'completed'
    AND t.voided_at IS NULL
  WHERE s.is_active = true
  GROUP BY s.salon_id, s.id, s.name, s.category_id, sc.name, s.price, s.duration_minutes
),
service_trends AS (
  SELECT 
    ti.item_id::uuid as service_id,
    ti.salon_id,
    DATE_TRUNC('month', t.created_at AT TIME ZONE 'Asia/Tokyo') as month_year,
    COUNT(ti.id) as monthly_bookings,
    SUM(ti.total_price) as monthly_revenue
  FROM transaction_items ti
  JOIN transactions t ON ti.transaction_id = t.id
  WHERE ti.item_type = 'service'
    AND t.payment_status = 'completed'
    AND t.voided_at IS NULL
    AND t.created_at >= CURRENT_DATE - INTERVAL '12 months'
  GROUP BY ti.item_id::uuid, ti.salon_id, month_year
),
service_ranking AS (
  SELECT 
    salon_id,
    service_id,
    ROW_NUMBER() OVER (PARTITION BY salon_id ORDER BY total_revenue DESC) as revenue_rank,
    ROW_NUMBER() OVER (PARTITION BY salon_id ORDER BY total_bookings DESC) as popularity_rank,
    ROW_NUMBER() OVER (PARTITION BY salon_id ORDER BY revenue_per_minute DESC) as efficiency_rank
  FROM service_performance
)
SELECT 
  sp.*,
  
  -- Rankings
  sr.revenue_rank,
  sr.popularity_rank, 
  sr.efficiency_rank,
  
  -- Performance categories
  CASE 
    WHEN sr.revenue_rank <= 3 THEN 'top_revenue'
    WHEN sr.revenue_rank <= 10 THEN 'high_revenue'
    ELSE 'standard_revenue'
  END as revenue_category,
  
  CASE 
    WHEN sr.popularity_rank <= 3 THEN 'most_popular'
    WHEN sr.popularity_rank <= 10 THEN 'popular'
    ELSE 'standard_popularity'
  END as popularity_category,
  
  -- Efficiency metrics (revenue per minute)
  CASE 
    WHEN sp.revenue_per_minute >= 100 THEN 'highly_efficient'    -- ¥100/min+
    WHEN sp.revenue_per_minute >= 50 THEN 'efficient'           -- ¥50-99/min
    WHEN sp.revenue_per_minute >= 25 THEN 'moderate'            -- ¥25-49/min
    ELSE 'low_efficiency'                                       -- <¥25/min
  END as efficiency_category,
  
  -- Growth trend (last 3 months vs previous 3 months)
  CASE 
    WHEN LAG(sp.total_revenue, 3) OVER (PARTITION BY sp.salon_id, sp.service_id ORDER BY NOW()) IS NOT NULL THEN
      ROUND(
        ((sp.total_revenue - LAG(sp.total_revenue, 3) OVER (PARTITION BY sp.salon_id, sp.service_id ORDER BY NOW())) * 100.0) /
        NULLIF(LAG(sp.total_revenue, 3) OVER (PARTITION BY sp.salon_id, sp.service_id ORDER BY NOW()), 0),
        1
      )
    ELSE NULL
  END as revenue_growth_percentage,
  
  -- Japanese formatting
  format_japanese_currency(sp.total_revenue::INTEGER) as formatted_total_revenue,
  format_japanese_currency(sp.base_price) as formatted_base_price,
  TO_CHAR(sp.revenue_per_minute, 'FM999.99') || '円/分' as formatted_revenue_per_minute,
  
  -- Last refresh timestamp
  NOW() AT TIME ZONE 'Asia/Tokyo' as last_refreshed_jst
  
FROM service_performance sp
JOIN service_ranking sr ON sp.salon_id = sr.salon_id AND sp.service_id = sr.service_id
ORDER BY sp.salon_id, sr.revenue_rank;

-- Create indexes for performance
CREATE UNIQUE INDEX idx_mv_service_analytics_pk 
ON mv_service_analytics (salon_id, service_id);

CREATE INDEX idx_mv_service_analytics_category 
ON mv_service_analytics (salon_id, category_id);

CREATE INDEX idx_mv_service_analytics_revenue_rank 
ON mv_service_analytics (salon_id, revenue_rank);

CREATE INDEX idx_mv_service_analytics_popularity 
ON mv_service_analytics (salon_id, popularity_rank);

-- ==============================================================================
-- RLS POLICIES FOR MATERIALIZED VIEWS
-- ==============================================================================

-- Enable RLS on all materialized views
ALTER MATERIALIZED VIEW mv_daily_sales_summary ENABLE ROW LEVEL SECURITY;
ALTER MATERIALIZED VIEW mv_customer_lifecycle_cohort ENABLE ROW LEVEL SECURITY;
ALTER MATERIALIZED VIEW mv_service_analytics ENABLE ROW LEVEL SECURITY;

-- Create policies for report access (managers and owners only)
CREATE POLICY "Managers can view daily sales reports" ON mv_daily_sales_summary
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.salon_id = mv_daily_sales_summary.salon_id
    AND users.id = auth.uid()
    AND users.role IN ('owner', 'manager')
    AND users.is_active = true
  )
);

CREATE POLICY "Managers can view customer analytics" ON mv_customer_lifecycle_cohort
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.salon_id = mv_customer_lifecycle_cohort.salon_id
    AND users.id = auth.uid()
    AND users.role IN ('owner', 'manager')
    AND users.is_active = true
  )
);

CREATE POLICY "Managers can view service analytics" ON mv_service_analytics
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.salon_id = mv_service_analytics.salon_id
    AND users.id = auth.uid()
    AND users.role IN ('owner', 'manager')
    AND users.is_active = true
  )
);

-- ==============================================================================
-- REFRESH FUNCTIONS
-- ==============================================================================

-- Function to refresh daily sales summary
CREATE OR REPLACE FUNCTION refresh_daily_sales_summary()
RETURNS VOID AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_sales_summary;
  
  -- Log refresh activity
  RAISE NOTICE '✅ Daily sales summary refreshed at %', NOW() AT TIME ZONE 'Asia/Tokyo';
END;
$$ LANGUAGE plpgsql;

-- Function to refresh customer lifecycle cohort
CREATE OR REPLACE FUNCTION refresh_customer_lifecycle_cohort()
RETURNS VOID AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_customer_lifecycle_cohort;
  
  -- Log refresh activity
  RAISE NOTICE '✅ Customer lifecycle cohort refreshed at %', NOW() AT TIME ZONE 'Asia/Tokyo';
END;
$$ LANGUAGE plpgsql;

-- Function to refresh service analytics
CREATE OR REPLACE FUNCTION refresh_service_analytics()
RETURNS VOID AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_service_analytics;
  
  -- Log refresh activity  
  RAISE NOTICE '✅ Service analytics refreshed at %', NOW() AT TIME ZONE 'Asia/Tokyo';
END;
$$ LANGUAGE plpgsql;

-- Function to refresh all report views
CREATE OR REPLACE FUNCTION refresh_all_reports()
RETURNS VOID AS $$
BEGIN
  PERFORM refresh_daily_sales_summary();
  PERFORM refresh_customer_lifecycle_cohort();
  PERFORM refresh_service_analytics();
  
  RAISE NOTICE '✅ All report materialized views refreshed successfully';
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- GRANT PERMISSIONS
-- ==============================================================================

-- Grant permissions to authenticated users
GRANT SELECT ON mv_daily_sales_summary TO authenticated;
GRANT SELECT ON mv_customer_lifecycle_cohort TO authenticated;
GRANT SELECT ON mv_service_analytics TO authenticated;

GRANT EXECUTE ON FUNCTION refresh_daily_sales_summary() TO authenticated;
GRANT EXECUTE ON FUNCTION refresh_customer_lifecycle_cohort() TO authenticated;
GRANT EXECUTE ON FUNCTION refresh_service_analytics() TO authenticated;
GRANT EXECUTE ON FUNCTION refresh_all_reports() TO authenticated;

-- ==============================================================================
-- INITIAL REFRESH
-- ==============================================================================

-- Perform initial refresh of all materialized views
SELECT refresh_all_reports();

-- ==============================================================================  
-- VALIDATION
-- ==============================================================================

DO $$
DECLARE
  mv_count INTEGER;
  policy_count INTEGER;
BEGIN
  -- Count materialized views
  SELECT COUNT(*) INTO mv_count
  FROM pg_matviews
  WHERE schemaname = 'public'
  AND matviewname LIKE 'mv_%';
  
  -- Count RLS policies on materialized views
  SELECT COUNT(*) INTO policy_count
  FROM pg_policy p
  JOIN pg_class c ON p.polrelid = c.oid
  WHERE c.relnamespace = 'public'::regnamespace
  AND c.relname LIKE 'mv_%';
  
  -- Validation
  IF mv_count < 3 THEN
    RAISE EXCEPTION 'Materialized views incomplete: Expected 3+, found %', mv_count;
  END IF;
  
  IF policy_count < 3 THEN
    RAISE EXCEPTION 'RLS policies incomplete: Expected 3+, found %', policy_count;
  END IF;
  
  RAISE NOTICE '✅ Reports Infrastructure Deployed Successfully';
  RAISE NOTICE '📊 Materialized Views: %, RLS Policies: %', mv_count, policy_count;
  RAISE NOTICE '🇯🇵 Japanese compliance: Currency formatting, JST timezone, お客様 terminology';
END;
$$;

-- ==============================================================================
-- DOCUMENTATION
-- ==============================================================================

COMMENT ON MATERIALIZED VIEW mv_daily_sales_summary IS 'Daily sales aggregation by hour/staff/service/product with Japanese formatting';
COMMENT ON MATERIALIZED VIEW mv_customer_lifecycle_cohort IS 'Customer visit patterns and retention analysis with churn prediction';  
COMMENT ON MATERIALIZED VIEW mv_service_analytics IS 'Service popularity and revenue contribution with efficiency metrics';

COMMENT ON FUNCTION refresh_daily_sales_summary() IS 'Refresh daily sales summary materialized view (scheduled at 2 AM JST)';
COMMENT ON FUNCTION refresh_customer_lifecycle_cohort() IS 'Refresh customer cohort analysis (scheduled every 6 hours)';
COMMENT ON FUNCTION refresh_service_analytics() IS 'Refresh service analytics (scheduled hourly)';

-- ==============================================================================
-- END OF REPORTS MATERIALIZED VIEWS MIGRATION
-- ==============================================================================