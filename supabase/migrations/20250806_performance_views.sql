-- ==============================================================================
-- SalonX Performance Optimization: Materialized Views for Dashboard Performance
-- ==============================================================================
--
-- Ultra-high performance materialized views for SalonX dashboard with:
-- - <50ms dashboard queries target
-- - Optimized for Japanese salon operations
-- - Multi-tenant RLS security
-- - Real-time sync compatibility
-- - Pre-computed revenue, capacity, and operational metrics
--
-- Performance Targets:
-- - Dashboard load: <3s total (tablet)
-- - Dashboard queries: <50ms each
-- - Complex reports: <200ms
-- - Real-time updates: <100ms
--
-- ==============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- ==============================================================================
-- MATERIALIZED VIEW 1: DASHBOARD METRICS (REAL-TIME)
-- ==============================================================================

CREATE MATERIALIZED VIEW mv_dashboard_metrics_realtime AS
WITH today_metrics AS (
  SELECT 
    t.salon_id,
    COUNT(DISTINCT t.id) as todays_transactions,
    SUM(t.total_amount) as todays_revenue,
    AVG(t.total_amount) as avg_transaction_value,
    COUNT(DISTINCT t.client_id) as unique_customers_today,
    
    -- Payment method breakdown
    SUM(CASE WHEN t.payment_method = 'cash' THEN t.total_amount ELSE 0 END) as cash_revenue,
    SUM(CASE WHEN t.payment_method = 'card' THEN t.total_amount ELSE 0 END) as card_revenue,
    SUM(CASE WHEN t.payment_method = 'other' THEN t.total_amount ELSE 0 END) as other_revenue,
    
    -- Hour-by-hour breakdown for peak analysis
    COUNT(DISTINCT EXTRACT(HOUR FROM t.created_at AT TIME ZONE 'Asia/Tokyo')) as active_hours,
    MAX(EXTRACT(HOUR FROM t.created_at AT TIME ZONE 'Asia/Tokyo')) as last_transaction_hour
    
  FROM transactions t
  WHERE t.payment_status = 'completed'
    AND t.voided_at IS NULL
    AND DATE(t.created_at AT TIME ZONE 'Asia/Tokyo') = CURRENT_DATE
  GROUP BY t.salon_id
),
appointment_metrics AS (
  SELECT 
    a.salon_id,
    COUNT(*) as todays_appointments,
    COUNT(*) FILTER (WHERE a.status = 'completed') as completed_appointments,
    COUNT(*) FILTER (WHERE a.status = 'cancelled') as cancelled_appointments,
    COUNT(*) FILTER (WHERE a.status = 'no_show') as no_show_appointments,
    COUNT(*) FILTER (WHERE a.is_walk_in = true) as walk_in_appointments,
    
    -- Next appointment time
    MIN(a.start_time) FILTER (WHERE a.start_time > NOW() AND a.status = 'confirmed') as next_appointment_time,
    
    -- Staff utilization today
    COUNT(DISTINCT a.staff_id) as active_staff_count,
    
    -- Average appointment duration
    AVG(EXTRACT(EPOCH FROM (a.end_time - a.start_time))/60) as avg_appointment_minutes
    
  FROM appointments a
  WHERE DATE(a.start_time AT TIME ZONE 'Asia/Tokyo') = CURRENT_DATE
  GROUP BY a.salon_id
),
inventory_alerts AS (
  SELECT 
    i.salon_id,
    COUNT(*) FILTER (WHERE i.current_stock = 0) as out_of_stock_count,
    COUNT(*) FILTER (WHERE i.current_stock <= i.minimum_stock AND i.current_stock > 0) as low_stock_count,
    COUNT(*) FILTER (WHERE i.current_stock > i.maximum_stock) as overstock_count,
    
    -- Total inventory value
    SUM(i.current_stock * p.cost_price) as total_inventory_value,
    
    -- Critical alerts
    COUNT(*) FILTER (WHERE i.current_stock <= (i.minimum_stock * 0.2)) as critical_stock_count
    
  FROM inventory i
  JOIN products p ON i.product_id = p.id
  WHERE p.is_active = true
    AND p.is_trackable = true
  GROUP BY i.salon_id
),
staff_performance AS (
  SELECT 
    u.salon_id,
    u.id as staff_id,
    u.name as staff_name,
    
    -- Today's performance
    COUNT(a.id) as todays_appointments,
    COALESCE(SUM(t.total_amount), 0) as todays_revenue,
    COALESCE(SUM(sc.commission_amount), 0) as estimated_commission,
    
    -- Efficiency metrics
    SUM(EXTRACT(EPOCH FROM (a.end_time - a.start_time))/60) as total_service_minutes,
    ROUND(
      COALESCE(SUM(t.total_amount), 0)::NUMERIC / 
      NULLIF(SUM(EXTRACT(EPOCH FROM (a.end_time - a.start_time))/60), 0),
      2
    ) as revenue_per_minute
    
  FROM users u
  LEFT JOIN appointments a ON u.id = a.staff_id 
    AND DATE(a.start_time AT TIME ZONE 'Asia/Tokyo') = CURRENT_DATE
    AND a.status = 'completed'
  LEFT JOIN transactions t ON a.id = t.appointment_id 
    AND t.payment_status = 'completed'
  LEFT JOIN staff_commissions sc ON u.id = sc.staff_id 
    AND DATE(sc.created_at AT TIME ZONE 'Asia/Tokyo') = CURRENT_DATE
    AND sc.status = 'pending'
  WHERE u.is_active = true
    AND u.role = 'staff'
  GROUP BY u.salon_id, u.id, u.name
)
SELECT 
  COALESCE(tm.salon_id, am.salon_id, ia.salon_id) as salon_id,
  
  -- Revenue metrics (税込 - including tax)
  COALESCE(tm.todays_revenue, 0) as todays_revenue_with_tax,
  COALESCE(tm.todays_transactions, 0) as todays_transaction_count,
  COALESCE(tm.avg_transaction_value, 0) as avg_transaction_value,
  COALESCE(tm.unique_customers_today, 0) as unique_customers_served,
  
  -- Payment breakdown
  COALESCE(tm.cash_revenue, 0) as cash_revenue,
  COALESCE(tm.card_revenue, 0) as card_revenue,
  COALESCE(tm.other_revenue, 0) as other_revenue,
  
  -- Appointment metrics
  COALESCE(am.todays_appointments, 0) as scheduled_appointments,
  COALESCE(am.completed_appointments, 0) as completed_appointments,
  COALESCE(am.cancelled_appointments, 0) as cancelled_appointments,
  COALESCE(am.no_show_appointments, 0) as no_show_appointments,
  COALESCE(am.walk_in_appointments, 0) as walk_in_appointments,
  
  -- Staff metrics
  COALESCE(am.active_staff_count, 0) as active_staff_today,
  COALESCE(am.avg_appointment_minutes, 0) as avg_appointment_duration,
  am.next_appointment_time,
  
  -- Inventory alerts
  COALESCE(ia.out_of_stock_count, 0) as products_out_of_stock,
  COALESCE(ia.low_stock_count, 0) as products_low_stock,
  COALESCE(ia.critical_stock_count, 0) as products_critical_stock,
  COALESCE(ia.total_inventory_value, 0) as total_inventory_value,
  
  -- Performance indicators
  CASE 
    WHEN tm.todays_revenue >= 50000 THEN 'excellent'     -- ¥50,000+
    WHEN tm.todays_revenue >= 30000 THEN 'good'          -- ¥30,000+
    WHEN tm.todays_revenue >= 15000 THEN 'average'       -- ¥15,000+
    ELSE 'below_target'
  END as revenue_performance,
  
  -- Operational efficiency
  ROUND(
    COALESCE(tm.todays_revenue::NUMERIC / NULLIF(am.active_staff_count, 0), 0),
    0
  ) as revenue_per_staff,
  
  -- Japanese formatting
  TO_CHAR(COALESCE(tm.todays_revenue, 0), 'FM¥999,999,999') as formatted_revenue,
  TO_CHAR(CURRENT_DATE, 'YYYY年MM月DD日') as formatted_date,
  
  -- Cache timestamp
  NOW() AT TIME ZONE 'Asia/Tokyo' as last_refreshed_jst
  
FROM today_metrics tm
FULL OUTER JOIN appointment_metrics am ON tm.salon_id = am.salon_id
FULL OUTER JOIN inventory_alerts ia ON COALESCE(tm.salon_id, am.salon_id) = ia.salon_id;

-- Performance indexes
CREATE UNIQUE INDEX idx_mv_dashboard_metrics_salon 
ON mv_dashboard_metrics_realtime (salon_id);

-- ==============================================================================
-- MATERIALIZED VIEW 2: STAFF CAPACITY REAL-TIME
-- ==============================================================================

CREATE MATERIALIZED VIEW mv_staff_capacity_realtime AS
WITH staff_schedules_today AS (
  SELECT 
    ss.salon_id,
    ss.staff_id,
    u.name as staff_name,
    ss.start_time,
    ss.end_time,
    ss.break_start,
    ss.break_end,
    ss.is_available,
    
    -- Calculate available minutes
    CASE 
      WHEN ss.start_time IS NULL OR ss.end_time IS NULL THEN 0
      ELSE EXTRACT(EPOCH FROM (ss.end_time - ss.start_time))/60 -
           COALESCE(EXTRACT(EPOCH FROM (ss.break_end - ss.break_start))/60, 0)
    END as scheduled_minutes
    
  FROM staff_schedules ss
  JOIN users u ON ss.staff_id = u.id
  WHERE ss.date = CURRENT_DATE
    AND u.is_active = true
),
appointments_today AS (
  SELECT 
    a.salon_id,
    a.staff_id,
    COUNT(*) as appointment_count,
    SUM(EXTRACT(EPOCH FROM (a.end_time - a.start_time))/60) as booked_minutes,
    COUNT(*) FILTER (WHERE a.status = 'completed') as completed_count,
    COUNT(*) FILTER (WHERE a.status = 'confirmed' AND a.start_time > NOW()) as upcoming_count
    
  FROM appointments a
  WHERE DATE(a.start_time AT TIME ZONE 'Asia/Tokyo') = CURRENT_DATE
  GROUP BY a.salon_id, a.staff_id
),
staff_current_status AS (
  SELECT 
    a.staff_id,
    a.salon_id,
    CASE 
      WHEN a.start_time <= NOW() AND a.end_time > NOW() AND a.status = 'confirmed' THEN 'busy'
      WHEN EXISTS (
        SELECT 1 FROM appointments a2 
        WHERE a2.staff_id = a.staff_id 
          AND a2.start_time > NOW() 
          AND a2.start_time <= NOW() + INTERVAL '30 minutes'
          AND a2.status = 'confirmed'
      ) THEN 'next_appointment_soon'
      ELSE 'available'
    END as current_status,
    
    -- Next appointment details
    MIN(a.start_time) FILTER (WHERE a.start_time > NOW() AND a.status = 'confirmed') as next_appointment,
    MIN(EXTRACT(EPOCH FROM (a.start_time - NOW()))/60) FILTER (
      WHERE a.start_time > NOW() AND a.status = 'confirmed'
    ) as minutes_until_next
    
  FROM appointments a
  WHERE DATE(a.start_time AT TIME ZONE 'Asia/Tokyo') = CURRENT_DATE
  GROUP BY a.staff_id, a.salon_id
)
SELECT 
  COALESCE(sst.salon_id, at.salon_id, scs.salon_id) as salon_id,
  COALESCE(sst.staff_id, at.staff_id, scs.staff_id) as staff_id,
  COALESCE(sst.staff_name, 'Unknown Staff') as staff_name,
  
  -- Schedule information
  sst.start_time as shift_start,
  sst.end_time as shift_end,
  sst.break_start,
  sst.break_end,
  COALESCE(sst.is_available, false) as is_available_today,
  COALESCE(sst.scheduled_minutes, 0) as total_available_minutes,
  
  -- Appointment metrics
  COALESCE(at.appointment_count, 0) as todays_appointments,
  COALESCE(at.booked_minutes, 0) as minutes_booked,
  COALESCE(at.completed_count, 0) as completed_appointments,
  COALESCE(at.upcoming_count, 0) as upcoming_appointments,
  
  -- Capacity calculation
  CASE 
    WHEN sst.scheduled_minutes > 0 THEN 
      ROUND((COALESCE(at.booked_minutes, 0) * 100.0) / sst.scheduled_minutes, 1)
    ELSE 0
  END as capacity_utilization_percent,
  
  GREATEST(COALESCE(sst.scheduled_minutes, 0) - COALESCE(at.booked_minutes, 0), 0) as available_minutes_remaining,
  
  -- Current status
  COALESCE(scs.current_status, 
    CASE 
      WHEN sst.is_available = false OR sst.start_time IS NULL THEN 'off_duty'
      WHEN NOW()::time < sst.start_time OR NOW()::time > sst.end_time THEN 'off_shift'
      ELSE 'available'
    END
  ) as current_status,
  
  scs.next_appointment as next_appointment_time,
  COALESCE(scs.minutes_until_next, 0) as minutes_until_next_appointment,
  
  -- Performance indicators
  CASE 
    WHEN COALESCE(at.booked_minutes, 0) = 0 THEN 'no_bookings'
    WHEN (COALESCE(at.booked_minutes, 0) * 100.0) / NULLIF(sst.scheduled_minutes, 0) >= 90 THEN 'fully_booked'
    WHEN (COALESCE(at.booked_minutes, 0) * 100.0) / NULLIF(sst.scheduled_minutes, 0) >= 70 THEN 'busy'
    WHEN (COALESCE(at.booked_minutes, 0) * 100.0) / NULLIF(sst.scheduled_minutes, 0) >= 40 THEN 'moderate'
    ELSE 'light'
  END as workload_category,
  
  -- Can accept walk-ins
  CASE 
    WHEN sst.is_available = false OR sst.start_time IS NULL THEN false
    WHEN scs.current_status = 'available' AND 
         COALESCE(scs.minutes_until_next, 60) >= 30 THEN true
    ELSE false
  END as can_accept_walkin,
  
  -- Last refresh timestamp
  NOW() AT TIME ZONE 'Asia/Tokyo' as last_refreshed_jst
  
FROM staff_schedules_today sst
FULL OUTER JOIN appointments_today at ON sst.salon_id = at.salon_id AND sst.staff_id = at.staff_id
FULL OUTER JOIN staff_current_status scs ON COALESCE(sst.salon_id, at.salon_id) = scs.salon_id 
  AND COALESCE(sst.staff_id, at.staff_id) = scs.staff_id
ORDER BY salon_id, current_status, staff_name;

-- Performance indexes
CREATE UNIQUE INDEX idx_mv_staff_capacity_pk 
ON mv_staff_capacity_realtime (salon_id, staff_id);

CREATE INDEX idx_mv_staff_capacity_status 
ON mv_staff_capacity_realtime (salon_id, current_status);

CREATE INDEX idx_mv_staff_capacity_walkin 
ON mv_staff_capacity_realtime (salon_id, can_accept_walkin) 
WHERE can_accept_walkin = true;

-- ==============================================================================
-- MATERIALIZED VIEW 3: REVENUE TRENDS (7-DAY ROLLING)
-- ==============================================================================

CREATE MATERIALIZED VIEW mv_revenue_trends_7day AS
WITH daily_revenue AS (
  SELECT 
    t.salon_id,
    DATE(t.created_at AT TIME ZONE 'Asia/Tokyo') as transaction_date,
    COUNT(DISTINCT t.id) as transaction_count,
    SUM(t.total_amount) as daily_revenue,
    AVG(t.total_amount) as avg_transaction_value,
    COUNT(DISTINCT t.client_id) as unique_customers,
    
    -- Service vs product breakdown
    SUM(CASE WHEN ti.item_type = 'service' THEN ti.total_price ELSE 0 END) as service_revenue,
    SUM(CASE WHEN ti.item_type = 'product' THEN ti.total_price ELSE 0 END) as product_revenue,
    
    -- Payment method breakdown
    SUM(CASE WHEN t.payment_method = 'cash' THEN t.total_amount ELSE 0 END) as cash_revenue,
    SUM(CASE WHEN t.payment_method = 'card' THEN t.total_amount ELSE 0 END) as card_revenue
    
  FROM transactions t
  LEFT JOIN transaction_items ti ON t.id = ti.transaction_id
  WHERE t.payment_status = 'completed'
    AND t.voided_at IS NULL
    AND t.created_at >= CURRENT_DATE - INTERVAL '7 days'
  GROUP BY t.salon_id, transaction_date
),
rolling_averages AS (
  SELECT 
    dr.*,
    
    -- 7-day rolling averages
    AVG(dr.daily_revenue) OVER (
      PARTITION BY dr.salon_id 
      ORDER BY dr.transaction_date 
      ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) as revenue_7day_avg,
    
    AVG(dr.transaction_count) OVER (
      PARTITION BY dr.salon_id 
      ORDER BY dr.transaction_date 
      ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) as transactions_7day_avg,
    
    -- Trend calculation (day-over-day)
    LAG(dr.daily_revenue, 1) OVER (
      PARTITION BY dr.salon_id 
      ORDER BY dr.transaction_date
    ) as prev_day_revenue,
    
    -- Week-over-week comparison
    LAG(dr.daily_revenue, 7) OVER (
      PARTITION BY dr.salon_id 
      ORDER BY dr.transaction_date
    ) as same_day_last_week_revenue
    
  FROM daily_revenue dr
)
SELECT 
  ra.salon_id,
  ra.transaction_date,
  EXTRACT(DOW FROM ra.transaction_date) as day_of_week,
  TO_CHAR(ra.transaction_date, 'Day') as day_name,
  TO_CHAR(ra.transaction_date, 'YYYY年MM月DD日') as formatted_date_japanese,
  
  -- Core metrics
  ra.transaction_count,
  ra.daily_revenue,
  ra.avg_transaction_value,
  ra.unique_customers,
  
  -- Revenue breakdown
  ra.service_revenue,
  ra.product_revenue,
  ROUND((ra.service_revenue * 100.0) / NULLIF(ra.daily_revenue, 0), 1) as service_revenue_percent,
  ROUND((ra.product_revenue * 100.0) / NULLIF(ra.daily_revenue, 0), 1) as product_revenue_percent,
  
  -- Payment breakdown
  ra.cash_revenue,
  ra.card_revenue,
  ROUND((ra.cash_revenue * 100.0) / NULLIF(ra.daily_revenue, 0), 1) as cash_percent,
  
  -- Trend analysis
  ROUND(ra.revenue_7day_avg, 0) as revenue_7day_average,
  ROUND(ra.transactions_7day_avg, 1) as transactions_7day_average,
  
  -- Day-over-day growth
  CASE 
    WHEN ra.prev_day_revenue IS NOT NULL AND ra.prev_day_revenue > 0 THEN
      ROUND(((ra.daily_revenue - ra.prev_day_revenue) * 100.0) / ra.prev_day_revenue, 1)
    ELSE NULL
  END as day_over_day_growth_percent,
  
  -- Week-over-week growth
  CASE 
    WHEN ra.same_day_last_week_revenue IS NOT NULL AND ra.same_day_last_week_revenue > 0 THEN
      ROUND(((ra.daily_revenue - ra.same_day_last_week_revenue) * 100.0) / ra.same_day_last_week_revenue, 1)
    ELSE NULL
  END as week_over_week_growth_percent,
  
  -- Performance indicators
  CASE 
    WHEN ra.daily_revenue >= ra.revenue_7day_avg * 1.2 THEN 'excellent'
    WHEN ra.daily_revenue >= ra.revenue_7day_avg * 1.1 THEN 'above_average'
    WHEN ra.daily_revenue >= ra.revenue_7day_avg * 0.9 THEN 'average'
    WHEN ra.daily_revenue >= ra.revenue_7day_avg * 0.8 THEN 'below_average'
    ELSE 'poor'
  END as performance_vs_average,
  
  -- Japanese currency formatting
  TO_CHAR(ra.daily_revenue, 'FM¥999,999,999') as formatted_revenue,
  TO_CHAR(ra.revenue_7day_avg, 'FM¥999,999,999') as formatted_7day_avg,
  
  -- Cache timestamp
  NOW() AT TIME ZONE 'Asia/Tokyo' as last_refreshed_jst
  
FROM rolling_averages ra
ORDER BY ra.salon_id, ra.transaction_date DESC;

-- Performance indexes
CREATE UNIQUE INDEX idx_mv_revenue_trends_pk 
ON mv_revenue_trends_7day (salon_id, transaction_date);

CREATE INDEX idx_mv_revenue_trends_performance 
ON mv_revenue_trends_7day (salon_id, performance_vs_average);

-- ==============================================================================
-- RLS POLICIES FOR MATERIALIZED VIEWS
-- ==============================================================================

-- Enable RLS
ALTER MATERIALIZED VIEW mv_dashboard_metrics_realtime ENABLE ROW LEVEL SECURITY;
ALTER MATERIALIZED VIEW mv_staff_capacity_realtime ENABLE ROW LEVEL SECURITY;
ALTER MATERIALIZED VIEW mv_revenue_trends_7day ENABLE ROW LEVEL SECURITY;

-- Salon isolation policies (all staff can view their salon's data)
CREATE POLICY "Salon staff can view dashboard metrics" ON mv_dashboard_metrics_realtime
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.salon_id = mv_dashboard_metrics_realtime.salon_id
    AND users.id = auth.uid()
    AND users.is_active = true
  )
);

CREATE POLICY "Salon staff can view capacity metrics" ON mv_staff_capacity_realtime
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.salon_id = mv_staff_capacity_realtime.salon_id
    AND users.id = auth.uid()
    AND users.is_active = true
  )
);

CREATE POLICY "Salon staff can view revenue trends" ON mv_revenue_trends_7day
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.salon_id = mv_revenue_trends_7day.salon_id
    AND users.id = auth.uid()
    AND users.is_active = true
  )
);

-- ==============================================================================
-- REFRESH FUNCTIONS
-- ==============================================================================

-- Dashboard metrics refresh (every 5 minutes)
CREATE OR REPLACE FUNCTION refresh_dashboard_metrics()
RETURNS VOID AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_dashboard_metrics_realtime;
  RAISE NOTICE '✅ Dashboard metrics refreshed at %', NOW() AT TIME ZONE 'Asia/Tokyo';
END;
$$ LANGUAGE plpgsql;

-- Staff capacity refresh (every 2 minutes)
CREATE OR REPLACE FUNCTION refresh_staff_capacity()
RETURNS VOID AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_staff_capacity_realtime;
  RAISE NOTICE '✅ Staff capacity refreshed at %', NOW() AT TIME ZONE 'Asia/Tokyo';
END;
$$ LANGUAGE plpgsql;

-- Revenue trends refresh (every 10 minutes)
CREATE OR REPLACE FUNCTION refresh_revenue_trends()
RETURNS VOID AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_revenue_trends_7day;
  RAISE NOTICE '✅ Revenue trends refreshed at %', NOW() AT TIME ZONE 'Asia/Tokyo';
END;
$$ LANGUAGE plpgsql;

-- Master refresh function for all performance views
CREATE OR REPLACE FUNCTION refresh_all_performance_views()
RETURNS VOID AS $$
BEGIN
  PERFORM refresh_dashboard_metrics();
  PERFORM refresh_staff_capacity();
  PERFORM refresh_revenue_trends();
  
  RAISE NOTICE '✅ All performance views refreshed successfully';
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- GRANT PERMISSIONS
-- ==============================================================================

GRANT SELECT ON mv_dashboard_metrics_realtime TO authenticated;
GRANT SELECT ON mv_staff_capacity_realtime TO authenticated;
GRANT SELECT ON mv_revenue_trends_7day TO authenticated;

GRANT EXECUTE ON FUNCTION refresh_dashboard_metrics() TO authenticated;
GRANT EXECUTE ON FUNCTION refresh_staff_capacity() TO authenticated;
GRANT EXECUTE ON FUNCTION refresh_revenue_trends() TO authenticated;
GRANT EXECUTE ON FUNCTION refresh_all_performance_views() TO authenticated;

-- ==============================================================================
-- INITIAL REFRESH
-- ==============================================================================

-- Perform initial population of all views
SELECT refresh_all_performance_views();

-- ==============================================================================
-- PERFORMANCE MONITORING
-- ==============================================================================

-- View for monitoring materialized view sizes and performance
CREATE OR REPLACE VIEW mv_performance_monitor AS
SELECT 
  schemaname,
  matviewname,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||matviewname)) as view_size,
  ispopulated,
  CASE 
    WHEN matviewname LIKE '%realtime%' THEN 'High frequency (2-5min)'
    WHEN matviewname LIKE '%trends%' THEN 'Medium frequency (10min)'
    ELSE 'Standard frequency (1hr)'
  END as recommended_refresh_interval
FROM pg_matviews
WHERE schemaname = 'public' 
  AND matviewname LIKE 'mv_%'
ORDER BY pg_total_relation_size(schemaname||'.'||matviewname) DESC;

-- ==============================================================================
-- VALIDATION
-- ==============================================================================

DO $$
DECLARE
  view_count INTEGER;
  index_count INTEGER;
  policy_count INTEGER;
BEGIN
  -- Count performance views
  SELECT COUNT(*) INTO view_count
  FROM pg_matviews
  WHERE schemaname = 'public'
  AND matviewname LIKE 'mv_%'
  AND matviewname IN ('mv_dashboard_metrics_realtime', 'mv_staff_capacity_realtime', 'mv_revenue_trends_7day');
  
  -- Count performance indexes
  SELECT COUNT(*) INTO index_count
  FROM pg_indexes
  WHERE schemaname = 'public'
  AND indexname LIKE 'idx_mv_%';
  
  -- Count RLS policies
  SELECT COUNT(*) INTO policy_count
  FROM pg_policy p
  JOIN pg_class c ON p.polrelid = c.oid
  WHERE c.relnamespace = 'public'::regnamespace
  AND c.relname LIKE 'mv_%';
  
  -- Validation
  IF view_count < 3 THEN
    RAISE EXCEPTION 'Performance views incomplete: Expected 3, found %', view_count;
  END IF;
  
  IF index_count < 5 THEN
    RAISE EXCEPTION 'Performance indexes incomplete: Expected 5+, found %', index_count;
  END IF;
  
  IF policy_count < 3 THEN
    RAISE EXCEPTION 'RLS policies incomplete: Expected 3+, found %', policy_count;
  END IF;
  
  RAISE NOTICE '✅ Performance Views Deployed Successfully';
  RAISE NOTICE '📊 Views: %, Indexes: %, Policies: %', view_count, index_count, policy_count;
  RAISE NOTICE '🚀 Target: Dashboard <50ms, Reports <200ms';
  RAISE NOTICE '🇯🇵 Japanese compliance: Currency formatting, JST timezone';
END;
$$;

-- ==============================================================================
-- DOCUMENTATION
-- ==============================================================================

COMMENT ON MATERIALIZED VIEW mv_dashboard_metrics_realtime IS 'Real-time dashboard metrics with <50ms query target';
COMMENT ON MATERIALIZED VIEW mv_staff_capacity_realtime IS 'Staff availability and capacity utilization in real-time';
COMMENT ON MATERIALIZED VIEW mv_revenue_trends_7day IS '7-day revenue trend analysis with growth indicators';

COMMENT ON FUNCTION refresh_dashboard_metrics() IS 'Refresh dashboard metrics (scheduled every 5 minutes)';
COMMENT ON FUNCTION refresh_staff_capacity() IS 'Refresh staff capacity (scheduled every 2 minutes)';
COMMENT ON FUNCTION refresh_revenue_trends() IS 'Refresh revenue trends (scheduled every 10 minutes)';

-- ==============================================================================
-- END OF PERFORMANCE VIEWS MIGRATION
-- ==============================================================================