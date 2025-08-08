-- ===================================================================
-- POS Core Backend Enhancements Migration
-- ===================================================================
-- 
-- This migration enhances the backend infrastructure for POS Core Sprint:
-- 1. Client search optimization with full-text search and ranking
-- 2. Real-time appointment integration for POS checkout
-- 3. Session management for staff persistence
-- 4. Performance optimizations and comprehensive indexing
-- 5. Advanced audit logging for POS operations
-- 
-- Security: All functions maintain RLS and salon_id isolation
-- Performance: <200ms target for complex client searches with 10K+ records
-- Multi-tenant: Perfect isolation through RLS policies

-- ===================================================================
-- 1. CLIENT SEARCH OPTIMIZATION
-- ===================================================================

-- Create full-text search indexes for client data
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gin;

-- Advanced GIN indexes for fast client searches
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_clients_search_gin
ON clients USING gin (
    (family_name || ' ' || given_name || ' ' || COALESCE(name_kana, '') || ' ' || COALESCE(phone, '') || ' ' || COALESCE(email, '')) gin_trgm_ops,
    salon_id
);

-- Specialized indexes for frequent search patterns
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_clients_name_search
ON clients USING btree (salon_id, family_name, given_name) 
WHERE family_name IS NOT NULL AND given_name IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_clients_phone_search
ON clients USING btree (salon_id, phone) 
WHERE phone IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_clients_recent_activity
ON clients USING btree (salon_id, last_visit DESC NULLS LAST, total_visits DESC, total_spent DESC);

-- Advanced client search function with weighted ranking
CREATE OR REPLACE FUNCTION search_clients_optimized(
    p_salon_id UUID,
    p_query TEXT,
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    salon_id UUID,
    family_name TEXT,
    given_name TEXT,
    name_kana TEXT,
    phone TEXT,
    email TEXT,
    last_visit TIMESTAMPTZ,
    total_visits INTEGER,
    total_spent INTEGER,
    search_rank FLOAT
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    search_terms TEXT[];
    base_query TEXT;
BEGIN
    -- Security: Verify RLS by ensuring salon_id matches authenticated user
    IF NOT EXISTS (
        SELECT 1 FROM users 
        WHERE id = auth.uid() AND salon_id = p_salon_id
    ) THEN
        RAISE EXCEPTION 'Access denied: Invalid salon_id';
    END IF;

    -- Prepare search terms
    search_terms := string_to_array(lower(trim(p_query)), ' ');
    
    RETURN QUERY
    WITH client_search AS (
        SELECT 
            c.id,
            c.salon_id,
            c.family_name,
            c.given_name,
            c.name_kana,
            c.phone,
            c.email,
            c.last_visit,
            COALESCE(c.total_visits, 0) as total_visits,
            COALESCE(c.total_spent, 0) as total_spent,
            -- Weighted ranking: name matches highest, then phone, then email
            (
                -- Exact name match (highest weight)
                CASE WHEN lower(c.family_name || ' ' || c.given_name) = lower(p_query) THEN 100.0
                     WHEN lower(c.family_name) = lower(p_query) OR lower(c.given_name) = lower(p_query) THEN 90.0
                     ELSE 0.0
                END +
                -- Kana name match (high weight for Japanese)
                CASE WHEN c.name_kana IS NOT NULL AND lower(c.name_kana) LIKE lower(p_query || '%') THEN 80.0
                     ELSE 0.0
                END +
                -- Phone match (medium weight)
                CASE WHEN c.phone IS NOT NULL AND c.phone LIKE ('%' || p_query || '%') THEN 70.0
                     ELSE 0.0
                END +
                -- Email match (medium weight)
                CASE WHEN c.email IS NOT NULL AND lower(c.email) LIKE lower('%' || p_query || '%') THEN 60.0
                     ELSE 0.0
                END +
                -- Partial name matches (lower weight)
                CASE WHEN lower(c.family_name || ' ' || c.given_name) LIKE lower('%' || p_query || '%') THEN 40.0
                     ELSE 0.0
                END +
                -- Frequency bonus (loyal customers rank higher)
                CASE WHEN c.total_visits >= 10 THEN 10.0
                     WHEN c.total_visits >= 5 THEN 5.0
                     ELSE 0.0
                END +
                -- Recency bonus (recent customers rank higher)
                CASE WHEN c.last_visit IS NOT NULL AND c.last_visit > NOW() - INTERVAL '30 days' THEN 8.0
                     WHEN c.last_visit IS NOT NULL AND c.last_visit > NOW() - INTERVAL '90 days' THEN 4.0
                     ELSE 0.0
                END
            ) AS search_rank
        FROM clients c
        WHERE c.salon_id = p_salon_id
        AND (
            -- Full-text search using trigrams for fuzzy matching
            (c.family_name || ' ' || c.given_name || ' ' || COALESCE(c.name_kana, '') || ' ' || COALESCE(c.phone, '') || ' ' || COALESCE(c.email, '')) 
            % p_query
            OR
            -- Exact field matches for precision
            lower(c.family_name) LIKE lower('%' || p_query || '%')
            OR lower(c.given_name) LIKE lower('%' || p_query || '%')
            OR (c.name_kana IS NOT NULL AND lower(c.name_kana) LIKE lower('%' || p_query || '%'))
            OR (c.phone IS NOT NULL AND c.phone LIKE ('%' || p_query || '%'))
            OR (c.email IS NOT NULL AND lower(c.email) LIKE lower('%' || p_query || '%'))
        )
    )
    SELECT 
        cs.id,
        cs.salon_id,
        cs.family_name,
        cs.given_name,
        cs.name_kana,
        cs.phone,
        cs.email,
        cs.last_visit,
        cs.total_visits,
        cs.total_spent,
        cs.search_rank
    FROM client_search cs
    WHERE cs.search_rank > 0
    ORDER BY cs.search_rank DESC, cs.total_visits DESC, cs.last_visit DESC NULLS LAST
    LIMIT p_limit
    OFFSET p_offset;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION search_clients_optimized TO authenticated;

-- ===================================================================
-- 2. REAL-TIME APPOINTMENT INTEGRATION
-- ===================================================================

-- Function to get active/ongoing appointments for POS integration
CREATE OR REPLACE FUNCTION get_active_appointments_for_pos(
    p_salon_id UUID DEFAULT NULL
)
RETURNS TABLE (
    appointment_id UUID,
    client_id UUID,
    client_name TEXT,
    client_formal_name TEXT,
    staff_id UUID,
    staff_name TEXT,
    start_time TIMESTAMPTZ,
    end_time TIMESTAMPTZ,
    status TEXT,
    total_price INTEGER,
    services JSONB,
    can_checkout BOOLEAN,
    time_remaining_minutes INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_salon_id UUID;
BEGIN
    -- Get salon_id from authenticated user if not provided
    current_salon_id := COALESCE(
        p_salon_id,
        (SELECT salon_id FROM users WHERE id = auth.uid())
    );
    
    -- Security: Verify access to salon
    IF NOT EXISTS (
        SELECT 1 FROM users 
        WHERE id = auth.uid() AND salon_id = current_salon_id
    ) THEN
        RAISE EXCEPTION 'Access denied: Invalid salon access';
    END IF;

    RETURN QUERY
    SELECT 
        a.id as appointment_id,
        a.client_id,
        (c.family_name || ' ' || c.given_name) as client_name,
        (c.family_name || ' ' || c.given_name || ' 様') as client_formal_name,
        a.staff_id,
        s.name as staff_name,
        a.start_time,
        a.end_time,
        a.status,
        a.total_price,
        -- Aggregate services into JSONB
        COALESCE(
            json_agg(
                json_build_object(
                    'service_id', aps.service_id,
                    'service_name', srv.name,
                    'price', aps.price,
                    'duration_minutes', aps.duration_minutes,
                    'staff_id', aps.staff_id,
                    'staff_name', srv_staff.name
                )
                ORDER BY aps.display_order
            ), '[]'::json
        )::jsonb as services,
        -- Can checkout if appointment is confirmed or in progress
        (a.status IN ('confirmed', 'in_progress') 
         AND a.start_time <= NOW() 
         AND a.end_time >= NOW() - INTERVAL '30 minutes') as can_checkout,
        -- Calculate remaining time
        GREATEST(0, EXTRACT(EPOCH FROM (a.end_time - NOW())) / 60)::INTEGER as time_remaining_minutes
    FROM appointments a
    INNER JOIN clients c ON c.id = a.client_id
    INNER JOIN users s ON s.id = a.staff_id
    LEFT JOIN appointment_services aps ON aps.appointment_id = a.id
    LEFT JOIN services srv ON srv.id = aps.service_id
    LEFT JOIN users srv_staff ON srv_staff.id = aps.staff_id
    WHERE a.salon_id = current_salon_id
    AND a.status IN ('confirmed', 'in_progress')
    AND a.start_time::DATE = CURRENT_DATE
    AND (
        -- Currently happening or recently finished (within 30 minutes)
        (a.start_time <= NOW() AND a.end_time >= NOW() - INTERVAL '30 minutes')
        OR
        -- Starting within next hour
        (a.start_time <= NOW() + INTERVAL '1 hour' AND a.start_time > NOW())
    )
    GROUP BY a.id, a.client_id, c.family_name, c.given_name, a.staff_id, s.name, 
             a.start_time, a.end_time, a.status, a.total_price
    ORDER BY 
        CASE WHEN a.start_time <= NOW() AND a.end_time >= NOW() THEN 0 ELSE 1 END,
        a.start_time;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_active_appointments_for_pos TO authenticated;

-- Function to link transaction to appointment
CREATE OR REPLACE FUNCTION link_transaction_to_appointment(
    p_transaction_id UUID,
    p_appointment_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    user_salon_id UUID;
    transaction_salon_id UUID;
    appointment_salon_id UUID;
BEGIN
    -- Get user's salon_id for security validation
    SELECT salon_id INTO user_salon_id 
    FROM users WHERE id = auth.uid();
    
    IF user_salon_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;
    
    -- Verify transaction belongs to user's salon
    SELECT salon_id INTO transaction_salon_id
    FROM transactions WHERE id = p_transaction_id;
    
    IF transaction_salon_id != user_salon_id THEN
        RAISE EXCEPTION 'Access denied: Transaction not in user salon';
    END IF;
    
    -- Verify appointment belongs to user's salon
    SELECT salon_id INTO appointment_salon_id
    FROM appointments WHERE id = p_appointment_id;
    
    IF appointment_salon_id != user_salon_id THEN
        RAISE EXCEPTION 'Access denied: Appointment not in user salon';
    END IF;
    
    -- Update transaction with appointment link
    UPDATE transactions 
    SET appointment_id = p_appointment_id,
        updated_at = NOW()
    WHERE id = p_transaction_id;
    
    -- Update appointment status to completed if not already
    UPDATE appointments 
    SET status = CASE WHEN status = 'confirmed' THEN 'completed' ELSE status END,
        updated_at = NOW()
    WHERE id = p_appointment_id
    AND status IN ('confirmed', 'in_progress');
    
    -- Create audit log entry
    INSERT INTO audit_logs (
        salon_id, user_id, action, resource, resource_id, 
        new_data, created_at
    ) VALUES (
        user_salon_id, auth.uid(), 'transaction_appointment_linked', 'appointment', 
        p_appointment_id,
        json_build_object(
            'transaction_id', p_transaction_id,
            'appointment_id', p_appointment_id,
            'linked_at', NOW()
        ),
        NOW()
    );
    
    RETURN TRUE;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION link_transaction_to_appointment TO authenticated;

-- ===================================================================
-- 3. SESSION MANAGEMENT
-- ===================================================================

-- Staff session tracking table
CREATE TABLE IF NOT EXISTS staff_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id TEXT NOT NULL,
    session_token TEXT NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    last_activity TIMESTAMPTZ DEFAULT NOW(),
    pos_context JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '8 hours')
);

-- RLS policies for staff sessions
ALTER TABLE staff_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can manage own sessions" ON staff_sessions
FOR ALL USING (
    salon_id = (SELECT salon_id FROM users WHERE id = auth.uid())
    AND user_id = auth.uid()
);

CREATE POLICY "Managers can view salon sessions" ON staff_sessions
FOR SELECT USING (
    salon_id = (SELECT salon_id FROM users WHERE id = auth.uid())
    AND EXISTS (
        SELECT 1 FROM users 
        WHERE id = auth.uid() 
        AND role IN ('owner', 'manager')
    )
);

-- Indexes for session management
CREATE INDEX idx_staff_sessions_lookup ON staff_sessions (salon_id, user_id, is_active);
CREATE INDEX idx_staff_sessions_token ON staff_sessions (session_token) WHERE is_active = TRUE;
CREATE INDEX idx_staff_sessions_cleanup ON staff_sessions (expires_at) WHERE is_active = TRUE;

-- Function to create or update staff session
CREATE OR REPLACE FUNCTION manage_staff_session(
    p_device_id TEXT,
    p_pos_context JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (
    session_id UUID,
    session_token TEXT,
    expires_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    user_salon_id UUID;
    session_rec RECORD;
BEGIN
    -- Get user's salon_id
    SELECT salon_id INTO user_salon_id 
    FROM users WHERE id = auth.uid();
    
    IF user_salon_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;
    
    -- Deactivate any existing sessions for this user/device
    UPDATE staff_sessions 
    SET is_active = FALSE, last_activity = NOW()
    WHERE user_id = auth.uid() AND device_id = p_device_id AND is_active = TRUE;
    
    -- Create new session
    INSERT INTO staff_sessions (
        salon_id, user_id, device_id, session_token, pos_context, expires_at
    ) VALUES (
        user_salon_id, 
        auth.uid(), 
        p_device_id,
        encode(gen_random_bytes(32), 'base64'),
        p_pos_context,
        NOW() + INTERVAL '8 hours'
    )
    RETURNING id, session_token, expires_at INTO session_rec;
    
    RETURN QUERY SELECT session_rec.id, session_rec.session_token, session_rec.expires_at;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION manage_staff_session TO authenticated;

-- Function to update session activity
CREATE OR REPLACE FUNCTION update_session_activity(
    p_session_token TEXT,
    p_pos_context JSONB DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE staff_sessions 
    SET last_activity = NOW(),
        pos_context = COALESCE(p_pos_context, pos_context)
    WHERE session_token = p_session_token
    AND user_id = auth.uid()
    AND is_active = TRUE
    AND expires_at > NOW();
    
    RETURN FOUND;
END;
$$;

-- Grant execute permission  
GRANT EXECUTE ON FUNCTION update_session_activity TO authenticated;

-- ===================================================================
-- 4. TRANSACTION ENHANCEMENTS
-- ===================================================================

-- Add indexes for transaction performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_appointment_lookup
ON transactions (salon_id, appointment_id) WHERE appointment_id IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_daily_summary
ON transactions (salon_id, DATE(created_at), payment_status) WHERE payment_status = 'completed';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transaction_items_reporting
ON transaction_items (salon_id, item_type, DATE(created_at));

-- Enhanced transaction creation with appointment linking
CREATE OR REPLACE FUNCTION create_transaction_with_appointment(
    p_client_id UUID,
    p_appointment_id UUID,
    p_subtotal INTEGER,
    p_tax_amount INTEGER,
    p_discount_amount INTEGER DEFAULT 0,
    p_payment_method TEXT DEFAULT 'cash',
    p_amount_received INTEGER DEFAULT NULL,
    p_change_given INTEGER DEFAULT NULL,
    p_staff_id UUID DEFAULT NULL,
    p_notes TEXT DEFAULT NULL,
    p_items JSONB DEFAULT '[]'::jsonb
)
RETURNS TABLE (
    transaction_id UUID,
    receipt_number TEXT,
    success BOOLEAN,
    error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    user_salon_id UUID;
    new_transaction_id UUID;
    receipt_num TEXT;
    item JSONB;
    total_amount INTEGER;
BEGIN
    -- Get user's salon_id for security
    SELECT salon_id INTO user_salon_id 
    FROM users WHERE id = auth.uid();
    
    IF user_salon_id IS NULL THEN
        RETURN QUERY SELECT NULL::UUID, NULL::TEXT, FALSE, 'Authentication required';
        RETURN;
    END IF;
    
    -- Calculate total amount
    total_amount := p_subtotal + p_tax_amount - p_discount_amount;
    
    -- Generate receipt number
    SELECT CONCAT('R', user_salon_id::TEXT, '-', TO_CHAR(NOW(), 'YYYYMMDD'), '-', 
                  LPAD(NEXTVAL('receipt_sequence')::TEXT, 4, '0')) INTO receipt_num;
    
    -- Create transaction
    INSERT INTO transactions (
        salon_id, client_id, appointment_id, subtotal, tax_amount, 
        discount_amount, total_amount, payment_method, payment_status,
        amount_received, change_given, staff_id, notes, receipt_number,
        created_by
    ) VALUES (
        user_salon_id, p_client_id, p_appointment_id, p_subtotal, p_tax_amount,
        p_discount_amount, total_amount, p_payment_method, 'completed',
        p_amount_received, p_change_given, COALESCE(p_staff_id, auth.uid()), 
        p_notes, receipt_num, auth.uid()
    )
    RETURNING id INTO new_transaction_id;
    
    -- Insert transaction items
    FOR item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        INSERT INTO transaction_items (
            salon_id, transaction_id, item_type, item_id, item_name,
            quantity, unit_price, discount_amount, total_price, tax_rate,
            staff_id
        ) VALUES (
            user_salon_id, new_transaction_id, 
            (item->>'item_type')::TEXT,
            (item->>'item_id')::UUID,
            (item->>'item_name')::TEXT,
            (item->>'quantity')::INTEGER,
            (item->>'unit_price')::INTEGER,
            COALESCE((item->>'discount_amount')::INTEGER, 0),
            (item->>'total_price')::INTEGER,
            COALESCE((item->>'tax_rate')::NUMERIC, 0.10),
            COALESCE((item->>'staff_id')::UUID, auth.uid())
        );
    END LOOP;
    
    -- Update appointment if linked
    IF p_appointment_id IS NOT NULL THEN
        UPDATE appointments 
        SET status = 'completed', updated_at = NOW()
        WHERE id = p_appointment_id AND salon_id = user_salon_id;
    END IF;
    
    -- Create audit log
    INSERT INTO audit_logs (
        salon_id, user_id, action, resource, resource_id, new_data
    ) VALUES (
        user_salon_id, auth.uid(), 'transaction_created', 'transaction', 
        new_transaction_id,
        json_build_object(
            'total_amount', total_amount,
            'payment_method', p_payment_method,
            'appointment_id', p_appointment_id,
            'receipt_number', receipt_num
        )
    );
    
    RETURN QUERY SELECT new_transaction_id, receipt_num, TRUE, NULL::TEXT;
EXCEPTION
    WHEN OTHERS THEN
        RETURN QUERY SELECT NULL::UUID, NULL::TEXT, FALSE, SQLERRM;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION create_transaction_with_appointment TO authenticated;

-- ===================================================================
-- 5. PERFORMANCE OPTIMIZATIONS
-- ===================================================================

-- Sequence for receipt numbers
CREATE SEQUENCE IF NOT EXISTS receipt_sequence START 1000;

-- Materialized view for daily POS metrics (refreshed every hour)
CREATE MATERIALIZED VIEW IF NOT EXISTS daily_pos_metrics AS
SELECT 
    t.salon_id,
    DATE(t.created_at) as transaction_date,
    COUNT(*) as transaction_count,
    COUNT(DISTINCT t.client_id) as unique_customers,
    COUNT(*) FILTER (WHERE t.appointment_id IS NOT NULL) as appointment_transactions,
    COUNT(*) FILTER (WHERE t.payment_method = 'cash') as cash_transactions,
    COUNT(*) FILTER (WHERE t.payment_method = 'card') as card_transactions,
    SUM(t.total_amount) as total_revenue,
    AVG(t.total_amount) as average_transaction,
    SUM(ti.total_price) FILTER (WHERE ti.item_type = 'service') as service_revenue,
    SUM(ti.total_price) FILTER (WHERE ti.item_type = 'product') as product_revenue,
    MAX(t.created_at) as last_updated
FROM transactions t
LEFT JOIN transaction_items ti ON ti.transaction_id = t.id
WHERE t.payment_status = 'completed'
GROUP BY t.salon_id, DATE(t.created_at);

-- Index for materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_pos_metrics_unique
ON daily_pos_metrics (salon_id, transaction_date);

-- Function to refresh POS metrics
CREATE OR REPLACE FUNCTION refresh_pos_metrics()
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY daily_pos_metrics;
END;
$$;

-- ===================================================================
-- 6. AUDIT LOGGING ENHANCEMENTS
-- ===================================================================

-- Enhanced audit logging for POS operations
CREATE OR REPLACE FUNCTION log_pos_operation(
    p_operation_type TEXT,
    p_resource_type TEXT,
    p_resource_id UUID,
    p_operation_data JSONB DEFAULT '{}'::jsonb,
    p_client_info JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    user_salon_id UUID;
    audit_id UUID;
BEGIN
    -- Get user's salon_id
    SELECT salon_id INTO user_salon_id 
    FROM users WHERE id = auth.uid();
    
    IF user_salon_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required for audit logging';
    END IF;
    
    -- Insert audit log with enhanced POS-specific data
    INSERT INTO audit_logs (
        salon_id, user_id, action, resource, resource_id, 
        new_data, ip_address, user_agent, created_at
    ) VALUES (
        user_salon_id, auth.uid(), p_operation_type, p_resource_type, p_resource_id,
        p_operation_data || json_build_object(
            'client_info', p_client_info,
            'timestamp', NOW(),
            'session_id', (SELECT session_token FROM staff_sessions 
                          WHERE user_id = auth.uid() AND is_active = TRUE 
                          ORDER BY last_activity DESC LIMIT 1)
        ),
        (p_client_info->>'ip_address')::TEXT,
        (p_client_info->>'user_agent')::TEXT,
        NOW()
    )
    RETURNING id INTO audit_id;
    
    RETURN audit_id;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION log_pos_operation TO authenticated;

-- ===================================================================
-- 7. DATA CLEANUP & MAINTENANCE
-- ===================================================================

-- Function to cleanup expired sessions (run daily)
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    cleanup_count INTEGER;
BEGIN
    UPDATE staff_sessions 
    SET is_active = FALSE
    WHERE expires_at < NOW() - INTERVAL '24 hours'
    AND is_active = TRUE;
    
    GET DIAGNOSTICS cleanup_count = ROW_COUNT;
    
    -- Delete very old inactive sessions (older than 30 days)
    DELETE FROM staff_sessions 
    WHERE expires_at < NOW() - INTERVAL '30 days'
    AND is_active = FALSE;
    
    RETURN cleanup_count;
END;
$$;

-- ===================================================================
-- 8. PERFORMANCE MONITORING
-- ===================================================================

-- View for monitoring query performance
CREATE OR REPLACE VIEW pos_performance_metrics AS
SELECT 
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes,
    n_live_tup as live_rows,
    n_dead_tup as dead_rows,
    last_vacuum,
    last_autovacuum,
    last_analyze,
    last_autoanalyze
FROM pg_stat_user_tables 
WHERE tablename IN ('clients', 'transactions', 'transaction_items', 'appointments', 'staff_sessions')
ORDER BY n_live_tup DESC;

-- Grant access to performance metrics view
GRANT SELECT ON pos_performance_metrics TO authenticated;

-- ===================================================================
-- 9. FINAL OPTIMIZATIONS
-- ===================================================================

-- Analyze tables for optimal query planning
ANALYZE clients, transactions, transaction_items, appointments, staff_sessions;

-- Update table statistics
UPDATE pg_class SET reltuples = (SELECT COUNT(*) FROM clients) WHERE relname = 'clients';
UPDATE pg_class SET reltuples = (SELECT COUNT(*) FROM transactions) WHERE relname = 'transactions';

COMMENT ON FUNCTION search_clients_optimized IS 'Optimized client search with weighted ranking and fuzzy matching. Target: <200ms for 10K+ clients';
COMMENT ON FUNCTION get_active_appointments_for_pos IS 'Get appointments ready for POS checkout with real-time status';
COMMENT ON FUNCTION create_transaction_with_appointment IS 'Atomic transaction creation with appointment linking and comprehensive audit trail';
COMMENT ON TABLE staff_sessions IS 'Session persistence for tablet POS with device tracking and context preservation';

-- Success notification
DO $$
BEGIN
    RAISE NOTICE 'POS Core Backend Enhancements migration completed successfully';
    RAISE NOTICE 'Features added: Advanced client search, appointment integration, session management, audit logging';
    RAISE NOTICE 'Performance targets: Client search <200ms, transaction processing <100ms';
END $$;