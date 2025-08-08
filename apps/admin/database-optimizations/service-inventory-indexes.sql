-- ============================================================================
-- SalonX Service & Inventory Performance Optimization
-- Agent Zeta Database Performance Enhancement Phase 6
-- 
-- Critical Performance Features:
-- - Service query optimization indexes for <100ms response times
-- - Inventory stock tracking with real-time updates optimization
-- - Product search and catalog performance improvements
-- - Complex analytics query optimization
-- - Japanese compliance with performance monitoring
-- ============================================================================

-- ============================================================================
-- SERVICE OPTIMIZATION INDEXES
-- ============================================================================

-- Core service lookup optimization (salon + active status)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_salon_active 
  ON services(salon_id, is_active) 
  WHERE is_active = true;

-- Service category and ordering optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_category_order 
  ON services(salon_id, category, display_order);

-- Price range queries for service filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_price_range 
  ON services(salon_id, price) 
  WHERE is_active = true;

-- Service name search optimization with GIN index for full-text search
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_name_search 
  ON services USING GIN (to_tsvector('japanese', name || ' ' || description))
  WHERE is_active = true;

-- Duration-based service filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_duration 
  ON services(salon_id, duration_minutes, is_active) 
  WHERE is_active = true;

-- Service analytics optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_analytics 
  ON services(salon_id, created_at DESC, category, price, is_active)
  WHERE is_active = true;

-- ============================================================================
-- INVENTORY OPTIMIZATION INDEXES
-- ============================================================================

-- Critical stock level alerts optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_stock_alerts 
  ON inventory(salon_id, current_stock, minimum_stock, is_active) 
  WHERE current_stock <= minimum_stock AND is_active = true;

-- Real-time inventory movements tracking
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_movements_recent 
  ON inventory_movements(salon_id, created_at DESC, movement_type) 
  WHERE created_at > NOW() - INTERVAL '30 days';

-- Product search and barcode lookup optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_search 
  ON products(salon_id, name, barcode, is_active) 
  WHERE is_active = true;

-- Product name full-text search with Japanese support
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_name_search 
  ON products USING GIN (to_tsvector('japanese', name || ' ' || COALESCE(description, '')))
  WHERE is_active = true;

-- Category-based product filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_category 
  ON products(salon_id, category, is_active) 
  WHERE is_active = true;

-- Supplier and vendor optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_supplier 
  ON products(salon_id, supplier_id, is_active) 
  WHERE is_active = true;

-- Cost and pricing analysis
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_cost_analysis 
  ON products(salon_id, cost_price, selling_price, is_active) 
  WHERE is_active = true;

-- ============================================================================
-- INVENTORY MOVEMENTS OPTIMIZATION
-- ============================================================================

-- Movement type filtering (sales, restocks, adjustments)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_movements_type 
  ON inventory_movements(salon_id, movement_type, created_at DESC);

-- Product-specific movement history
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_movements_product 
  ON inventory_movements(product_id, created_at DESC, movement_type);

-- Staff member tracking for movements
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_movements_staff 
  ON inventory_movements(salon_id, staff_id, created_at DESC)
  WHERE staff_id IS NOT NULL;

-- Quantity and value analysis
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_movements_quantity 
  ON inventory_movements(salon_id, quantity, unit_cost, created_at DESC);

-- ============================================================================
-- REAL-TIME STOCK TRACKING INDEXES
-- ============================================================================

-- Live stock level monitoring
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_live_stock 
  ON inventory(salon_id, product_id, current_stock, updated_at DESC);

-- Low stock threshold monitoring
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_threshold_monitoring 
  ON inventory(salon_id, current_stock, minimum_stock, reorder_point) 
  WHERE current_stock <= reorder_point;

-- Stock value calculation optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_value_calc 
  ON inventory(salon_id, current_stock, average_cost) 
  WHERE current_stock > 0;

-- ============================================================================
-- SERVICE-INVENTORY RELATIONSHIP INDEXES
-- ============================================================================

-- Service product consumption tracking
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_service_products_usage 
  ON service_products(service_id, product_id, quantity_used);

-- Service cost calculation optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_service_cost_calc 
  ON service_products sp 
  USING btree(service_id, (sp.quantity_used * p.cost_price))
  WHERE EXISTS (SELECT 1 FROM products p WHERE p.id = sp.product_id);

-- ============================================================================
-- ANALYTICS AND REPORTING INDEXES
-- ============================================================================

-- Daily sales analytics optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_daily_analytics 
  ON transactions(salon_id, created_at::date, payment_status, total_amount) 
  WHERE payment_status = 'completed';

-- Service performance analytics
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_appointments_service_analytics 
  ON appointments(salon_id, service_id, start_time::date, status) 
  WHERE status IN ('confirmed', 'completed');

-- Inventory turnover analysis
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_turnover 
  ON inventory_movements(salon_id, product_id, created_at::date, movement_type, quantity)
  WHERE movement_type = 'sale';

-- Product popularity ranking
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_product_popularity 
  ON inventory_movements(product_id, created_at DESC, quantity)
  WHERE movement_type = 'sale' AND created_at > NOW() - INTERVAL '90 days';

-- ============================================================================
-- PERFORMANCE MONITORING INDEXES
-- ============================================================================

-- Query performance tracking
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_performance_queries 
  ON query_performance_log(table_name, query_type, execution_time_ms, created_at DESC);

-- Error tracking and monitoring
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_error_tracking 
  ON error_log(salon_id, error_type, created_at DESC)
  WHERE created_at > NOW() - INTERVAL '7 days';

-- ============================================================================
-- PERFORMANCE FUNCTIONS FOR SERVICES AND INVENTORY
-- ============================================================================

-- Optimized service search with ranking
CREATE OR REPLACE FUNCTION search_services_optimized(
  search_term TEXT,
  category_filter TEXT DEFAULT NULL,
  price_min DECIMAL DEFAULT NULL,
  price_max DECIMAL DEFAULT NULL,
  limit_count INTEGER DEFAULT 20
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  description TEXT,
  category TEXT,
  price DECIMAL,
  duration_minutes INTEGER,
  search_rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.id,
    s.name,
    s.description,
    s.category,
    s.price,
    s.duration_minutes,
    ts_rank(to_tsvector('japanese', s.name || ' ' || s.description), plainto_tsquery('japanese', search_term)) as search_rank
  FROM services s
  WHERE 
    s.salon_id = (auth.jwt() ->> 'salon_id')::uuid
    AND s.is_active = true
    AND (
      search_term IS NULL OR 
      to_tsvector('japanese', s.name || ' ' || s.description) @@ plainto_tsquery('japanese', search_term)
    )
    AND (category_filter IS NULL OR s.category = category_filter)
    AND (price_min IS NULL OR s.price >= price_min)
    AND (price_max IS NULL OR s.price <= price_max)
  ORDER BY search_rank DESC, s.name
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Optimized inventory stock check with alerts
CREATE OR REPLACE FUNCTION get_inventory_status_optimized()
RETURNS TABLE (
  id UUID,
  product_id UUID,
  product_name TEXT,
  current_stock INTEGER,
  minimum_stock INTEGER,
  reorder_point INTEGER,
  stock_status TEXT,
  stock_value DECIMAL,
  days_until_stockout INTEGER
) AS $$
BEGIN
  RETURN QUERY
  WITH stock_analysis AS (
    SELECT 
      i.id,
      i.product_id,
      p.name as product_name,
      i.current_stock,
      i.minimum_stock,
      i.reorder_point,
      CASE 
        WHEN i.current_stock <= 0 THEN '在庫切れ'  -- Out of stock
        WHEN i.current_stock <= i.minimum_stock THEN '在庫不足'  -- Low stock
        WHEN i.current_stock <= i.reorder_point THEN '発注推奨'  -- Reorder recommended
        ELSE '在庫充分'  -- Stock sufficient
      END as stock_status,
      (i.current_stock * i.average_cost) as stock_value,
      
      -- Calculate days until stockout based on average daily usage
      CASE 
        WHEN avg_daily_usage.daily_usage > 0 THEN 
          (i.current_stock / avg_daily_usage.daily_usage)::INTEGER
        ELSE 999  -- No usage pattern, assume long-term stock
      END as days_until_stockout
      
    FROM inventory i
    JOIN products p ON i.product_id = p.id
    LEFT JOIN (
      -- Calculate average daily usage over last 30 days
      SELECT 
        product_id,
        AVG(ABS(quantity)) as daily_usage
      FROM inventory_movements
      WHERE 
        movement_type = 'sale' 
        AND created_at > NOW() - INTERVAL '30 days'
      GROUP BY product_id
    ) avg_daily_usage ON i.product_id = avg_daily_usage.product_id
    WHERE 
      i.salon_id = (auth.jwt() ->> 'salon_id')::uuid
      AND p.is_active = true
  )
  SELECT 
    sa.id,
    sa.product_id,
    sa.product_name,
    sa.current_stock,
    sa.minimum_stock,
    sa.reorder_point,
    sa.stock_status,
    sa.stock_value,
    sa.days_until_stockout
  FROM stock_analysis sa
  ORDER BY 
    CASE sa.stock_status
      WHEN '在庫切れ' THEN 1
      WHEN '在庫不足' THEN 2
      WHEN '発注推奨' THEN 3
      ELSE 4
    END,
    sa.days_until_stockout ASC,
    sa.product_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Real-time inventory update with performance tracking
CREATE OR REPLACE FUNCTION update_inventory_stock_optimized(
  product_id_param UUID,
  quantity_change INTEGER,
  movement_type_param TEXT,
  reference_id_param UUID DEFAULT NULL,
  notes_param TEXT DEFAULT NULL
)
RETURNS TABLE (
  success BOOLEAN,
  new_stock_level INTEGER,
  stock_status TEXT,
  execution_time_ms NUMERIC
) AS $$
DECLARE
  start_time TIMESTAMP;
  end_time TIMESTAMP;
  current_stock_level INTEGER;
  new_stock_level INTEGER;
  stock_status_text TEXT;
BEGIN
  start_time := clock_timestamp();
  
  -- Get current stock level
  SELECT current_stock INTO current_stock_level
  FROM inventory 
  WHERE product_id = product_id_param 
    AND salon_id = (auth.jwt() ->> 'salon_id')::uuid;
  
  IF current_stock_level IS NULL THEN
    RETURN QUERY SELECT false, 0, '商品が見つかりません', 0::NUMERIC;
    RETURN;
  END IF;
  
  -- Calculate new stock level
  new_stock_level := current_stock_level + quantity_change;
  
  -- Prevent negative stock
  IF new_stock_level < 0 THEN
    RETURN QUERY SELECT false, current_stock_level, '在庫不足のため更新できません', 0::NUMERIC;
    RETURN;
  END IF;
  
  -- Update inventory
  UPDATE inventory 
  SET 
    current_stock = new_stock_level,
    updated_at = NOW()
  WHERE product_id = product_id_param 
    AND salon_id = (auth.jwt() ->> 'salon_id')::uuid;
  
  -- Record movement
  INSERT INTO inventory_movements (
    salon_id,
    product_id,
    movement_type,
    quantity,
    reference_id,
    notes,
    staff_id,
    created_at
  ) VALUES (
    (auth.jwt() ->> 'salon_id')::uuid,
    product_id_param,
    movement_type_param,
    quantity_change,
    reference_id_param,
    notes_param,
    (auth.jwt() ->> 'user_id')::uuid,
    NOW()
  );
  
  -- Determine stock status
  SELECT 
    CASE 
      WHEN new_stock_level <= 0 THEN '在庫切れ'
      WHEN new_stock_level <= minimum_stock THEN '在庫不足'
      WHEN new_stock_level <= reorder_point THEN '発注推奨'
      ELSE '在庫充分'
    END INTO stock_status_text
  FROM inventory
  WHERE product_id = product_id_param 
    AND salon_id = (auth.jwt() ->> 'salon_id')::uuid;
  
  end_time := clock_timestamp();
  
  RETURN QUERY SELECT 
    true, 
    new_stock_level, 
    stock_status_text,
    EXTRACT(EPOCH FROM (end_time - start_time)) * 1000;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- PERFORMANCE VALIDATION TESTS
-- ============================================================================

-- Test service search performance
DO $$
DECLARE
  start_time TIMESTAMP;
  end_time TIMESTAMP;
  duration_ms NUMERIC;
BEGIN
  start_time := clock_timestamp();
  
  PERFORM * FROM search_services_optimized('カット', NULL, NULL, NULL, 10);
  
  end_time := clock_timestamp();
  duration_ms := EXTRACT(EPOCH FROM (end_time - start_time)) * 1000;
  
  RAISE NOTICE 'Service search function executed in % ms', ROUND(duration_ms, 2);
  
  IF duration_ms > 100 THEN
    RAISE WARNING 'Service search function exceeded 100ms target: % ms', ROUND(duration_ms, 2);
  ELSE
    RAISE NOTICE 'Service search function meets performance target: % ms < 100ms', ROUND(duration_ms, 2);
  END IF;
END $$;

-- Test inventory status performance
DO $$
DECLARE
  start_time TIMESTAMP;
  end_time TIMESTAMP;
  duration_ms NUMERIC;
BEGIN
  start_time := clock_timestamp();
  
  PERFORM * FROM get_inventory_status_optimized();
  
  end_time := clock_timestamp();
  duration_ms := EXTRACT(EPOCH FROM (end_time - start_time)) * 1000;
  
  RAISE NOTICE 'Inventory status function executed in % ms', ROUND(duration_ms, 2);
  
  IF duration_ms > 100 THEN
    RAISE WARNING 'Inventory status function exceeded 100ms target: % ms', ROUND(duration_ms, 2);
  ELSE
    RAISE NOTICE 'Inventory status function meets performance target: % ms < 100ms', ROUND(duration_ms, 2);
  END IF;
END $$;

-- ============================================================================
-- COMMENTS AND DOCUMENTATION
-- ============================================================================

COMMENT ON FUNCTION search_services_optimized(TEXT, TEXT, DECIMAL, DECIMAL, INTEGER) IS 
'Optimized service search with full-text search and ranking. Targets <100ms response time with proper Japanese text processing.';

COMMENT ON FUNCTION get_inventory_status_optimized() IS 
'Comprehensive inventory status check with stock alerts and Japanese status messages. Includes predictive stockout analysis.';

COMMENT ON FUNCTION update_inventory_stock_optimized(UUID, INTEGER, TEXT, UUID, TEXT) IS 
'Real-time inventory stock update with performance tracking and Japanese status messages. Includes business logic validation.';

-- Index usage documentation
COMMENT ON INDEX idx_services_salon_active IS 
'Primary service lookup index for active services by salon. Critical for <100ms query performance.';

COMMENT ON INDEX idx_inventory_stock_alerts IS 
'Stock alert monitoring index for real-time low stock notifications. Enables <500ms alert response.';

COMMENT ON INDEX idx_products_name_search IS 
'Japanese full-text search index for product names and descriptions. Optimized for salon product catalogs.';