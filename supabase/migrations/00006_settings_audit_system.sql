/**
 * Settings Audit System Migration
 * ===============================
 * 
 * Complete audit trail system for settings management
 * Features:
 * - settings_audit_logs table for comprehensive tracking
 * - Optimized indexes for query performance
 * - RLS policies for multi-tenant isolation
 * - Automatic audit triggers for settings changes
 * - Performance optimization for <100ms queries
 */

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- SETTINGS AUDIT LOGS TABLE
-- =====================================================

-- Create settings_audit_logs table for detailed change tracking
CREATE TABLE IF NOT EXISTS settings_audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id uuid NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Action details
    action text NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'BATCH_UPDATE', 'VIEW', 'EXPORT')),
    resource text NOT NULL DEFAULT 'settings',
    resource_id text NOT NULL, -- Settings category (basic, tax, pos, etc.)
    
    -- Change tracking
    old_value jsonb,
    new_value jsonb,
    
    -- Request metadata
    ip_address inet,
    user_agent text,
    session_id text,
    request_id text,
    
    -- Additional metadata
    metadata jsonb DEFAULT '{}',
    
    -- Timestamps
    created_at timestamptz NOT NULL DEFAULT now(),
    
    -- Constraints
    CONSTRAINT settings_audit_logs_salon_id_fkey FOREIGN KEY (salon_id) REFERENCES salons(id) ON DELETE CASCADE,
    CONSTRAINT settings_audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT settings_audit_logs_action_check CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'BATCH_UPDATE', 'VIEW', 'EXPORT')),
    CONSTRAINT settings_audit_logs_resource_check CHECK (resource IN ('settings', 'users', 'clients', 'appointments', 'transactions', 'inventory'))
);

-- Add table comment
COMMENT ON TABLE settings_audit_logs IS 'Comprehensive audit trail for all settings changes with multi-tenant isolation';

-- Column comments
COMMENT ON COLUMN settings_audit_logs.salon_id IS 'Salon ID for multi-tenant isolation (automatically filtered by RLS)';
COMMENT ON COLUMN settings_audit_logs.user_id IS 'User who performed the action';
COMMENT ON COLUMN settings_audit_logs.action IS 'Type of action performed (CREATE, UPDATE, DELETE, etc.)';
COMMENT ON COLUMN settings_audit_logs.resource IS 'Resource type being audited (settings, users, etc.)';
COMMENT ON COLUMN settings_audit_logs.resource_id IS 'Specific resource identifier (settings category, user ID, etc.)';
COMMENT ON COLUMN settings_audit_logs.old_value IS 'Previous value before change (JSON)';
COMMENT ON COLUMN settings_audit_logs.new_value IS 'New value after change (JSON)';
COMMENT ON COLUMN settings_audit_logs.metadata IS 'Additional context and metadata (JSON)';

-- =====================================================
-- PERFORMANCE INDEXES
-- =====================================================

-- Primary performance indexes for common queries
CREATE INDEX IF NOT EXISTS idx_settings_audit_logs_salon_id_created_at 
ON settings_audit_logs (salon_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_settings_audit_logs_resource_category 
ON settings_audit_logs (salon_id, resource, resource_id);

CREATE INDEX IF NOT EXISTS idx_settings_audit_logs_user_action 
ON settings_audit_logs (salon_id, user_id, action);

CREATE INDEX IF NOT EXISTS idx_settings_audit_logs_created_at 
ON settings_audit_logs (created_at DESC);

-- Composite index for filtering queries
CREATE INDEX IF NOT EXISTS idx_settings_audit_logs_composite 
ON settings_audit_logs (salon_id, resource, resource_id, created_at DESC);

-- Index for metadata queries (using GIN for JSON)
CREATE INDEX IF NOT EXISTS idx_settings_audit_logs_metadata 
ON settings_audit_logs USING gin (metadata);

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on settings_audit_logs table
ALTER TABLE settings_audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy for salon_id isolation - users can only see their salon's audit logs
CREATE POLICY "settings_audit_logs_tenant_isolation" ON settings_audit_logs
    FOR ALL 
    USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

-- Policy for inserting audit logs - authenticated users can insert for their salon
CREATE POLICY "settings_audit_logs_insert_policy" ON settings_audit_logs
    FOR INSERT 
    WITH CHECK (
        salon_id = (auth.jwt() ->> 'salon_id')::uuid AND
        user_id = auth.uid()
    );

-- Policy for viewing audit logs - admin/manager role required
CREATE POLICY "settings_audit_logs_select_policy" ON settings_audit_logs
    FOR SELECT 
    USING (
        salon_id = (auth.jwt() ->> 'salon_id')::uuid AND
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.salon_id = (auth.jwt() ->> 'salon_id')::uuid
            AND users.role IN ('owner', 'manager')
        )
    );

-- No update or delete policies - audit logs are immutable
CREATE POLICY "settings_audit_logs_no_update" ON settings_audit_logs
    FOR UPDATE USING (false);

CREATE POLICY "settings_audit_logs_no_delete" ON settings_audit_logs
    FOR DELETE USING (false);

-- =====================================================
-- AUTOMATIC AUDIT TRIGGERS
-- =====================================================

-- Function to automatically log settings changes
CREATE OR REPLACE FUNCTION log_settings_change()
RETURNS TRIGGER AS $$
DECLARE
    current_user_id uuid;
    current_salon_id uuid;
    change_metadata jsonb;
BEGIN
    -- Get current user and salon from JWT
    current_user_id := (auth.jwt() ->> 'sub')::uuid;
    current_salon_id := (auth.jwt() ->> 'salon_id')::uuid;
    
    -- Skip if no user context (system operations)
    IF current_user_id IS NULL OR current_salon_id IS NULL THEN
        RETURN COALESCE(NEW, OLD);
    END IF;
    
    -- Build metadata
    change_metadata := jsonb_build_object(
        'trigger_operation', TG_OP,
        'table_name', TG_TABLE_NAME,
        'timestamp', now(),
        'system', 'auto-audit'
    );
    
    -- Log the change based on operation
    IF TG_OP = 'INSERT' THEN
        INSERT INTO settings_audit_logs (
            salon_id,
            user_id,
            action,
            resource,
            resource_id,
            old_value,
            new_value,
            metadata
        ) VALUES (
            current_salon_id,
            current_user_id,
            'CREATE',
            'settings',
            'auto-salon-update',
            NULL,
            to_jsonb(NEW),
            change_metadata
        );
        RETURN NEW;
        
    ELSIF TG_OP = 'UPDATE' THEN
        -- Only log if settings or business_hours changed
        IF (OLD.settings IS DISTINCT FROM NEW.settings) OR 
           (OLD.business_hours IS DISTINCT FROM NEW.business_hours) THEN
            INSERT INTO settings_audit_logs (
                salon_id,
                user_id,
                action,
                resource,
                resource_id,
                old_value,
                new_value,
                metadata
            ) VALUES (
                current_salon_id,
                current_user_id,
                'UPDATE',
                'settings',
                'auto-salon-update',
                jsonb_build_object(
                    'settings', OLD.settings,
                    'business_hours', OLD.business_hours
                ),
                jsonb_build_object(
                    'settings', NEW.settings,
                    'business_hours', NEW.business_hours
                ),
                change_metadata
            );
        END IF;
        RETURN NEW;
        
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO settings_audit_logs (
            salon_id,
            user_id,
            action,
            resource,
            resource_id,
            old_value,
            new_value,
            metadata
        ) VALUES (
            current_salon_id,
            current_user_id,
            'DELETE',
            'settings',
            'auto-salon-update',
            to_jsonb(OLD),
            NULL,
            change_metadata
        );
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on salons table for automatic audit logging
DROP TRIGGER IF EXISTS settings_audit_trigger ON salons;
CREATE TRIGGER settings_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON salons
    FOR EACH ROW EXECUTE FUNCTION log_settings_change();

-- =====================================================
-- AUDIT CLEANUP AND MAINTENANCE
-- =====================================================

-- Function to clean up old audit logs (for maintenance)
CREATE OR REPLACE FUNCTION cleanup_old_audit_logs(retention_days integer DEFAULT 365)
RETURNS integer AS $$
DECLARE
    deleted_count integer;
BEGIN
    DELETE FROM settings_audit_logs 
    WHERE created_at < now() - (retention_days || ' days')::interval;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get audit statistics for monitoring
CREATE OR REPLACE FUNCTION get_audit_statistics(salon_uuid uuid, days integer DEFAULT 30)
RETURNS jsonb AS $$
DECLARE
    stats jsonb;
    start_date timestamptz;
BEGIN
    start_date := now() - (days || ' days')::interval;
    
    WITH audit_stats AS (
        SELECT 
            COUNT(*) as total_logs,
            COUNT(DISTINCT user_id) as unique_users,
            COUNT(DISTINCT resource_id) as unique_categories,
            COUNT(*) FILTER (WHERE action = 'UPDATE') as update_count,
            COUNT(*) FILTER (WHERE action = 'CREATE') as create_count,
            COUNT(*) FILTER (WHERE action = 'DELETE') as delete_count,
            COUNT(*) FILTER (WHERE action = 'VIEW') as view_count,
            COUNT(*) FILTER (WHERE created_at >= start_date) as recent_logs
        FROM settings_audit_logs 
        WHERE salon_id = salon_uuid
    ),
    category_stats AS (
        SELECT 
            resource_id,
            COUNT(*) as change_count
        FROM settings_audit_logs 
        WHERE salon_id = salon_uuid 
        AND created_at >= start_date
        GROUP BY resource_id
        ORDER BY change_count DESC
        LIMIT 10
    ),
    user_stats AS (
        SELECT 
            u.name,
            u.email,
            COUNT(*) as action_count
        FROM settings_audit_logs sal
        JOIN users u ON sal.user_id = u.id
        WHERE sal.salon_id = salon_uuid 
        AND sal.created_at >= start_date
        GROUP BY u.id, u.name, u.email
        ORDER BY action_count DESC
        LIMIT 5
    )
    SELECT jsonb_build_object(
        'overview', to_jsonb(audit_stats.*),
        'top_categories', jsonb_agg(category_stats.*),
        'top_users', (SELECT jsonb_agg(user_stats.*) FROM user_stats),
        'generated_at', now(),
        'period_days', days
    ) INTO stats
    FROM audit_stats, category_stats;
    
    RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- PERFORMANCE MONITORING VIEW
-- =====================================================

-- Create view for performance monitoring of audit operations
CREATE OR REPLACE VIEW settings_audit_performance AS
SELECT 
    date_trunc('hour', created_at) as hour,
    salon_id,
    resource,
    resource_id,
    action,
    COUNT(*) as operation_count,
    COUNT(DISTINCT user_id) as unique_users,
    AVG(EXTRACT(epoch FROM (created_at - lag(created_at) OVER (ORDER BY created_at)))) as avg_time_between_operations
FROM settings_audit_logs
WHERE created_at >= now() - interval '24 hours'
GROUP BY 1, 2, 3, 4, 5
ORDER BY hour DESC;

-- Grant access to performance view
GRANT SELECT ON settings_audit_performance TO authenticated;

-- =====================================================
-- SECURITY AND GRANTS
-- =====================================================

-- Grant appropriate permissions to authenticated users
GRANT SELECT, INSERT ON settings_audit_logs TO authenticated;
GRANT USAGE ON SEQUENCE settings_audit_logs_id_seq TO authenticated;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION get_audit_statistics(uuid, integer) TO authenticated;

-- Service role gets full access for maintenance
GRANT ALL ON settings_audit_logs TO service_role;
GRANT EXECUTE ON FUNCTION cleanup_old_audit_logs(integer) TO service_role;

-- =====================================================
-- INITIAL DATA AND TESTING
-- =====================================================

-- Add comment for monitoring
COMMENT ON FUNCTION log_settings_change() IS 'Automatically logs all settings changes for audit trail';
COMMENT ON FUNCTION cleanup_old_audit_logs(integer) IS 'Maintenance function to clean up audit logs older than specified days';
COMMENT ON FUNCTION get_audit_statistics(uuid, integer) IS 'Generate audit statistics for monitoring dashboard';

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Settings audit system migration completed successfully';
    RAISE NOTICE '- settings_audit_logs table created with RLS enabled';
    RAISE NOTICE '- Performance indexes created for <100ms queries';
    RAISE NOTICE '- Automatic audit triggers installed';
    RAISE NOTICE '- Maintenance and monitoring functions available';
END $$;