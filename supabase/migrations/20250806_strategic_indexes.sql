-- ==============================================================================
-- SalonX Performance Optimization: Strategic Indexes for Multi-Tenant Performance
-- ==============================================================================
--
-- Ultra-optimized indexes for SalonX multi-tenant architecture with:
-- - <50ms query target for 95% of operations
-- - Perfect salon_id isolation with RLS optimization
-- - Japanese text search optimization (名前, 名前かな)
-- - Concurrent index creation for zero downtime
-- - Partial indexes to minimize storage overhead
--
-- Performance Targets:
-- - Simple queries: <50ms
-- - Complex queries: <200ms
-- - Full-text search: <100ms
-- - Multi-table joins: <150ms
-- - Real-time sync queries: <25ms
--
-- ==============================================================================

-- Enable required extensions for advanced indexing
CREATE EXTENSION IF NOT EXISTS "btree_gin";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ==============================================================================
-- CORE TENANT ISOLATION INDEXES (HIGHEST PRIORITY)
-- ==============================================================================

-- Ultra-fast salon_id lookup for RLS policies
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_rls_salon_auth
ON users (salon_id, id, is_active) 
WHERE is_active = true;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_clients_rls_salon_optimization  
ON clients (salon_id, id) 
INCLUDE (name, phone, email);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_rls_salon_optimization
ON appointments (salon_id, id, status) 
INCLUDE (client_id, staff_id, start_time);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_rls_salon_optimization
ON transactions (salon_id, id, payment_status)
INCLUDE (client_id, total_amount, created_at);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_rls_salon_optimization
ON services (salon_id, id, is_active)
INCLUDE (name, price, duration_minutes)
WHERE is_active = true;

-- ==============================================================================
-- JAPANESE TEXT SEARCH OPTIMIZATION
-- ==============================================================================

-- Client search optimization (名前 + 名前かな + phone)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_clients_japanese_search_trgm
ON clients USING GIN (
  (name || ' ' || COALESCE(name_kana, '') || ' ' || COALESCE(phone, '')) gin_trgm_ops
)
WHERE salon_id IS NOT NULL;

-- Service search optimization (Japanese service names)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_japanese_search_trgm
ON services USING GIN (
  (name || ' ' || COALESCE(name_kana, '') || ' ' || COALESCE(description, '')) gin_trgm_ops
)
WHERE is_active = true;

-- Product search optimization (inventory and POS)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_japanese_search_trgm
ON products USING GIN (
  (name || ' ' || COALESCE(name_kana, '') || ' ' || COALESCE(sku, '') || ' ' || COALESCE(category, '')) gin_trgm_ops
)
WHERE is_active = true;

-- Full-text search with Japanese dictionary
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_clients_fulltext_japanese
ON clients USING GIN (
  to_tsvector('japanese', name || ' ' || COALESCE(name_kana, '') || ' ' || COALESCE(notes, ''))
)
WHERE salon_id IS NOT NULL;

-- ==============================================================================
-- HIGH-FREQUENCY QUERY OPTIMIZATION
-- ==============================================================================

-- Dashboard queries - today's appointments by salon and staff
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_dashboard_today
ON appointments (salon_id, staff_id, DATE(start_time AT TIME ZONE 'Asia/Tokyo'), status)
INCLUDE (client_id, start_time, end_time);

-- POS queries - recent transactions for reconciliation
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_pos_recent
ON transactions (salon_id, DATE(created_at AT TIME ZONE 'Asia/Tokyo'), payment_status)
INCLUDE (staff_id, total_amount, payment_method)
WHERE payment_status IN ('completed', 'pending');

-- Real-time sync queries - changes since timestamp
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_realtime_sync
ON appointments (salon_id, updated_at)
INCLUDE (id, client_id, staff_id, status)
WHERE updated_at IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_clients_realtime_sync
ON clients (salon_id, updated_at)
INCLUDE (id, name, phone)
WHERE updated_at IS NOT NULL;

-- Real-time updates performance index for conflict service validation
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_realtime_updates
ON appointments (salon_id, staff_id, updated_at DESC)
INCLUDE (id, start_time, end_time, status)
WHERE updated_at IS NOT NULL;

-- Client real-time updates performance index
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_clients_realtime_updates
ON clients (salon_id, updated_at DESC)
INCLUDE (id, name, phone, name_kana)
WHERE updated_at IS NOT NULL;

-- Staff availability for real-time conflict checking  
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_staff_schedules_availability
ON staff_schedules (salon_id, staff_id, date, is_available)
INCLUDE (start_time, end_time, break_start, break_end)
WHERE is_available = true;

-- Staff schedule optimization - current day availability
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_staff_schedules_current_day
ON staff_schedules (salon_id, date, staff_id)
INCLUDE (start_time, end_time, is_available)
WHERE is_available = true;

-- ==============================================================================
-- APPOINTMENT MANAGEMENT OPTIMIZATION
-- ==============================================================================

-- Calendar view queries - appointments by date range and staff
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_calendar_view
ON appointments (salon_id, start_time, staff_id)
INCLUDE (client_id, end_time, status)
WHERE status IN ('confirmed', 'completed');

-- Appointment conflicts detection
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_conflict_detection
ON appointments (staff_id, start_time, end_time)
INCLUDE (salon_id, status)
WHERE status = 'confirmed';

-- Client appointment history (recent first)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_client_history
ON appointments (client_id, start_time DESC)
INCLUDE (staff_id, status, total_price)
WHERE status IN ('completed', 'confirmed');

-- Walk-in appointment tracking
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_walkins
ON appointments (salon_id, DATE(start_time AT TIME ZONE 'Asia/Tokyo'), is_walk_in)
INCLUDE (client_id, staff_id, status)
WHERE is_walk_in = true;

-- ==============================================================================
-- FINANCIAL REPORTING OPTIMIZATION
-- ==============================================================================

-- Revenue reporting - daily/monthly/yearly aggregation
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_revenue_reporting
ON transactions (salon_id, DATE(created_at AT TIME ZONE 'Asia/Tokyo'), payment_status)
INCLUDE (total_amount, tax_amount, staff_id)
WHERE payment_status = 'completed';

-- Staff commission calculations
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transaction_items_commission
ON transaction_items (staff_id, DATE(created_at AT TIME ZONE 'Asia/Tokyo'))
INCLUDE (total_price, item_type, salon_id)
WHERE staff_id IS NOT NULL;

-- Monthly financial summaries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_monthly_summary
ON transactions (salon_id, DATE_TRUNC('month', created_at AT TIME ZONE 'Asia/Tokyo'))
INCLUDE (total_amount, payment_method, staff_id)
WHERE payment_status = 'completed';

-- Cash management optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cash_management_daily
ON cash_management (salon_id, date)
INCLUDE (opening_balance, closing_balance, cash_sales);

-- ==============================================================================
-- INVENTORY MANAGEMENT OPTIMIZATION
-- ==============================================================================

-- Stock level monitoring (low stock alerts)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_stock_alerts
ON inventory (salon_id, (current_stock <= minimum_stock))
INCLUDE (product_id, current_stock, minimum_stock)
WHERE current_stock <= minimum_stock;

-- Product movement tracking
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_movements_tracking
ON inventory_movements (salon_id, product_id, created_at DESC)
INCLUDE (movement_type, quantity, reference_id);

-- Critical stock (out of stock)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_critical_stock
ON inventory (salon_id, current_stock)
INCLUDE (product_id, minimum_stock)
WHERE current_stock = 0;

-- Purchase order optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_purchase_orders_status
ON purchase_orders (salon_id, status, order_date DESC)
INCLUDE (supplier_name, total_amount)
WHERE status IN ('pending', 'ordered');

-- ==============================================================================
-- STAFF MANAGEMENT OPTIMIZATION
-- ==============================================================================

-- Active staff lookup
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_active_staff
ON users (salon_id, role, is_active)
INCLUDE (name, commission_rate, phone)
WHERE is_active = true;

-- Staff performance tracking
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_staff_commissions_performance
ON staff_commissions (salon_id, staff_id, DATE(created_at AT TIME ZONE 'Asia/Tokyo'))
INCLUDE (commission_amount, status)
WHERE status IN ('pending', 'approved');

-- Staff break management
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_staff_breaks_current
ON staff_breaks (salon_id, staff_id, break_start, break_end)
INCLUDE (break_type, is_paid)
WHERE break_end >= NOW() OR break_end IS NULL;

-- ==============================================================================
-- AUDIT AND COMPLIANCE OPTIMIZATION
-- ==============================================================================

-- Audit log queries - recent activity by salon
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_recent_activity
ON audit_logs (salon_id, created_at DESC)
INCLUDE (user_id, action, resource);

-- Change tracking optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_resource_changes
ON audit_logs (salon_id, resource, resource_id, created_at DESC)
INCLUDE (action, user_id);

-- Security monitoring - failed operations
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_security
ON audit_logs (salon_id, action, created_at DESC)
WHERE action LIKE '%fail%' OR action LIKE '%error%';

-- ==============================================================================
-- NOTIFICATION SYSTEM OPTIMIZATION
-- ==============================================================================

-- Unread notifications for users
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_unread
ON notifications (salon_id, user_id, is_read, created_at DESC)
WHERE is_read = false;

-- System notifications by type
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_by_type
ON notifications (salon_id, type, created_at DESC)
INCLUDE (title, is_read);

-- ==============================================================================
-- SYNC QUEUE OPTIMIZATION (OFFLINE SUPPORT)
-- ==============================================================================

-- Pending sync operations
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sync_queue_pending
ON sync_queue (salon_id, status, created_at)
INCLUDE (table_name, operation, retry_count)
WHERE status IN ('pending', 'processing');

-- Failed sync operations for retry
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sync_queue_failed
ON sync_queue (salon_id, status, retry_count, created_at)
INCLUDE (table_name, error_message)
WHERE status = 'failed' AND retry_count < 5;

-- Device-specific sync tracking
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sync_queue_device
ON sync_queue (salon_id, device_id, created_at DESC)
INCLUDE (status, table_name);

-- ==============================================================================
-- COMPOSITE INDEXES FOR COMPLEX QUERIES
-- ==============================================================================

-- Appointment booking availability check
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_availability_check
ON appointments (salon_id, staff_id, start_time, end_time, status)
WHERE status IN ('confirmed', 'completed');

-- Client lifetime value calculation
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_client_lifetime_value
ON transactions (client_id, payment_status, created_at)
INCLUDE (total_amount)
WHERE payment_status = 'completed' AND client_id IS NOT NULL;

-- Service popularity analysis
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_service_popularity
ON transaction_items (salon_id, item_type, item_id, DATE(created_at AT TIME ZONE 'Asia/Tokyo'))
INCLUDE (quantity, total_price)
WHERE item_type = 'service';

-- Product sales velocity
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_product_sales_velocity
ON transaction_items (salon_id, item_type, item_id, DATE(created_at AT TIME ZONE 'Asia/Tokyo'))
INCLUDE (quantity, total_price)
WHERE item_type = 'product';

-- ==============================================================================
-- INDEX MAINTENANCE AND MONITORING
-- ==============================================================================

-- View for monitoring index usage and performance
CREATE OR REPLACE VIEW v_index_performance_monitor AS
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as times_used,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched,
  pg_size_pretty(pg_relation_size(indexname::regclass)) as index_size,
  CASE 
    WHEN idx_scan = 0 THEN 'UNUSED - Consider dropping'
    WHEN idx_scan < 10 THEN 'LOW Usage'
    WHEN idx_scan < 100 THEN 'MODERATE Usage'
    ELSE 'HIGH Usage'
  END as usage_category
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC, pg_relation_size(indexname::regclass) DESC;

-- Index bloat monitoring
CREATE OR REPLACE VIEW v_index_bloat_monitor AS
SELECT 
  current_database() as database_name,
  schemaname,
  tablename,
  indexname,
  pg_size_pretty(pg_relation_size(schemaname||'.'||indexname)) as index_size,
  CASE 
    WHEN pg_relation_size(schemaname||'.'||indexname) > 100 * 1024 * 1024 THEN 'Large (>100MB)'
    WHEN pg_relation_size(schemaname||'.'||indexname) > 10 * 1024 * 1024 THEN 'Medium (>10MB)'
    ELSE 'Small (<10MB)'
  END as size_category
FROM pg_indexes
WHERE schemaname = 'public'
AND indexname LIKE 'idx_%'
ORDER BY pg_relation_size(schemaname||'.'||indexname) DESC;

-- ==============================================================================
-- JAPANESE SEARCH FUNCTIONS
-- ==============================================================================

-- Optimized client search function using new indexes
CREATE OR REPLACE FUNCTION search_clients_optimized(
  p_salon_id UUID,
  p_search_term TEXT,
  p_limit INTEGER DEFAULT 20
)
RETURNS TABLE (
  client_id UUID,
  client_name TEXT,
  client_phone TEXT,
  name_kana TEXT,
  last_visit_date TIMESTAMPTZ,
  similarity_score REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    c.phone,
    c.name_kana,
    MAX(a.start_time) as last_visit,
    GREATEST(
      similarity(c.name, p_search_term),
      similarity(COALESCE(c.name_kana, ''), p_search_term),
      similarity(COALESCE(c.phone, ''), p_search_term)
    ) as sim_score
  FROM clients c
  LEFT JOIN appointments a ON c.id = a.client_id AND a.status = 'completed'
  WHERE c.salon_id = p_salon_id
    AND (
      c.name ILIKE '%' || p_search_term || '%'
      OR c.name_kana ILIKE '%' || p_search_term || '%'
      OR c.phone ILIKE '%' || p_search_term || '%'
      OR (c.name || ' ' || COALESCE(c.name_kana, '') || ' ' || COALESCE(c.phone, '')) % p_search_term
    )
  GROUP BY c.id, c.name, c.phone, c.name_kana
  ORDER BY sim_score DESC, last_visit DESC NULLS LAST
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- ==============================================================================
-- PERFORMANCE ANALYSIS FUNCTIONS
-- ==============================================================================

-- Function to analyze query performance
CREATE OR REPLACE FUNCTION analyze_query_performance()
RETURNS TABLE (
  table_name TEXT,
  index_usage_ratio NUMERIC,
  sequential_scans BIGINT,
  index_scans BIGINT,
  recommendation TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    stat.relname::TEXT,
    CASE 
      WHEN (stat.seq_scan + stat.idx_scan) = 0 THEN 0
      ELSE ROUND((stat.idx_scan::NUMERIC / (stat.seq_scan + stat.idx_scan)) * 100, 2)
    END as idx_usage_ratio,
    stat.seq_scan,
    stat.idx_scan,
    CASE 
      WHEN stat.seq_scan > stat.idx_scan AND stat.seq_scan > 1000 THEN 'Consider adding indexes'
      WHEN stat.idx_scan = 0 AND stat.seq_scan > 100 THEN 'Indexes may be unused'
      WHEN (stat.idx_scan::NUMERIC / (stat.seq_scan + stat.idx_scan)) > 0.9 THEN 'Good index usage'
      ELSE 'Monitor performance'
    END as recommendation
  FROM pg_stat_user_tables stat
  WHERE stat.schemaname = 'public'
  ORDER BY (stat.seq_scan + stat.idx_scan) DESC;
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- MAINTENANCE PROCEDURES
-- ==============================================================================

-- Procedure to update table statistics
CREATE OR REPLACE FUNCTION update_table_statistics()
RETURNS VOID AS $$
BEGIN
  -- Update statistics for all major tables
  ANALYZE users;
  ANALYZE clients;
  ANALYZE appointments;
  ANALYZE services;
  ANALYZE products;
  ANALYZE transactions;
  ANALYZE transaction_items;
  ANALYZE inventory;
  ANALYZE staff_schedules;
  
  RAISE NOTICE '✅ Table statistics updated for query planner optimization';
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- GRANT PERMISSIONS
-- ==============================================================================

GRANT SELECT ON v_index_performance_monitor TO authenticated;
GRANT SELECT ON v_index_bloat_monitor TO authenticated;
GRANT EXECUTE ON FUNCTION search_clients_optimized(UUID, TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION analyze_query_performance() TO authenticated;
GRANT EXECUTE ON FUNCTION update_table_statistics() TO authenticated;

-- ==============================================================================
-- VALIDATION AND MONITORING
-- ==============================================================================

DO $$
DECLARE
  index_count INTEGER;
  search_index_count INTEGER;
  performance_index_count INTEGER;
BEGIN
  -- Count total strategic indexes created
  SELECT COUNT(*) INTO index_count
  FROM pg_indexes
  WHERE schemaname = 'public'
  AND indexname LIKE 'idx_%'
  AND indexname ~ '(rls|optimization|japanese|dashboard|pos|realtime|calendar|revenue|stock|commission|audit|sync)';
  
  -- Count Japanese search indexes
  SELECT COUNT(*) INTO search_index_count
  FROM pg_indexes
  WHERE schemaname = 'public'
  AND indexname LIKE 'idx_%japanese%';
  
  -- Count performance-critical indexes
  SELECT COUNT(*) INTO performance_index_count
  FROM pg_indexes
  WHERE schemaname = 'public'
  AND indexname LIKE 'idx_%'
  AND indexname ~ '(realtime|dashboard|rls|optimization)';
  
  -- Validation
  IF index_count < 25 THEN
    RAISE EXCEPTION 'Strategic indexes incomplete: Expected 25+, found %', index_count;
  END IF;
  
  IF search_index_count < 4 THEN
    RAISE EXCEPTION 'Japanese search indexes incomplete: Expected 4+, found %', search_index_count;
  END IF;
  
  IF performance_index_count < 8 THEN
    RAISE EXCEPTION 'Performance indexes incomplete: Expected 8+, found %', performance_index_count;
  END IF;
  
  RAISE NOTICE '✅ Strategic Indexes Deployed Successfully';
  RAISE NOTICE '📊 Total Indexes: %, Japanese Search: %, Performance: %', 
    index_count, search_index_count, performance_index_count;
  RAISE NOTICE '🚀 Target: Queries <50ms, Search <100ms, Complex <200ms';
  RAISE NOTICE '🇯🇵 Japanese text search optimized: 名前, 名前かな, trigram matching';
END;
$$;

-- Update statistics after index creation
SELECT update_table_statistics();

-- ==============================================================================
-- DOCUMENTATION
-- ==============================================================================

COMMENT ON FUNCTION search_clients_optimized IS 'High-performance client search with Japanese text matching and similarity scoring';
COMMENT ON FUNCTION analyze_query_performance IS 'Analyze table scan vs index usage ratios for performance monitoring';
COMMENT ON FUNCTION update_table_statistics IS 'Update PostgreSQL table statistics for optimal query planning';

COMMENT ON VIEW v_index_performance_monitor IS 'Monitor index usage patterns to identify unused or underutilized indexes';
COMMENT ON VIEW v_index_bloat_monitor IS 'Monitor index sizes to identify potential bloat and maintenance needs';

-- ==============================================================================
-- END OF STRATEGIC INDEXES MIGRATION
-- ==============================================================================