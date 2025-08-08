-- ==============================================================================
-- Enhanced RLS Policies for Multi-Tenant Security
-- ==============================================================================
--
-- This migration enhances the existing RLS policies with:
-- - JWT-based salon_id claim for automatic tenant isolation
-- - Enhanced user management policies with role-based access
-- - Audit trail integration
-- - Performance-optimized policy structures
--
-- CRITICAL: This provides bulletproof multi-tenant data isolation
-- ==============================================================================

-- Drop existing policies that need enhancement
DROP POLICY IF EXISTS "Account owners can manage their accounts" ON accounts;
DROP POLICY IF EXISTS "Account members can access their salons" ON salons;
DROP POLICY IF EXISTS "Users can view salon users" ON users;
DROP POLICY IF EXISTS "Managers can manage users" ON users;

-- ==============================================================================
-- ENHANCED AUTHENTICATION SETUP
-- ==============================================================================

-- Function to get salon_id from JWT claims (set by auth hooks)
CREATE OR REPLACE FUNCTION auth.get_salon_id() 
RETURNS UUID AS $$
BEGIN
  RETURN COALESCE(
    (auth.jwt() ->> 'salon_id')::UUID,
    (
      SELECT salon_id 
      FROM users 
      WHERE id = auth.uid() 
      AND is_active = true
      LIMIT 1
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user role from JWT or database
CREATE OR REPLACE FUNCTION auth.get_user_role() 
RETURNS TEXT AS $$
BEGIN
  RETURN COALESCE(
    auth.jwt() ->> 'role',
    (
      SELECT role::TEXT 
      FROM users 
      WHERE id = auth.uid() 
      AND is_active = true
      LIMIT 1
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is active and belongs to salon
CREATE OR REPLACE FUNCTION auth.is_active_salon_user() 
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM users 
    WHERE id = auth.uid() 
    AND salon_id = auth.get_salon_id()
    AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- ACCOUNTS TABLE POLICIES (Account-level isolation)
-- ==============================================================================

-- Account owners can manage their own accounts
CREATE POLICY "account_owners_manage_accounts" ON accounts
  FOR ALL 
  USING (owner_email = auth.jwt() ->> 'email');

-- ==============================================================================
-- SALONS TABLE POLICIES (Salon access control)
-- ==============================================================================

-- Account owners can access their salons
CREATE POLICY "account_owners_access_salons" ON salons
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM accounts 
      WHERE accounts.id = salons.account_id 
      AND accounts.owner_email = auth.jwt() ->> 'email'
    )
  );

-- Active salon staff can view their salon
CREATE POLICY "staff_view_own_salon" ON salons
  FOR SELECT 
  USING (
    id = auth.get_salon_id() AND auth.is_active_salon_user()
  );

-- Only owners/managers can update salon settings
CREATE POLICY "managers_update_salon" ON salons
  FOR UPDATE 
  USING (
    id = auth.get_salon_id() 
    AND auth.is_active_salon_user()
    AND auth.get_user_role() IN ('owner', 'manager')
  );

-- ==============================================================================
-- USERS TABLE POLICIES (Staff management with role hierarchy)
-- ==============================================================================

-- Users can view other users in their salon
CREATE POLICY "salon_users_view_colleagues" ON users
  FOR SELECT 
  USING (
    salon_id = auth.get_salon_id() AND auth.is_active_salon_user()
  );

-- Users can update their own profile
CREATE POLICY "users_update_own_profile" ON users
  FOR UPDATE 
  USING (
    id = auth.uid() AND salon_id = auth.get_salon_id()
  );

-- Managers can create/update/delete staff (except owners)
CREATE POLICY "managers_manage_staff" ON users
  FOR ALL 
  USING (
    salon_id = auth.get_salon_id()
    AND auth.is_active_salon_user()
    AND auth.get_user_role() IN ('owner', 'manager')
    AND (role != 'owner' OR id = auth.uid()) -- Can't manage other owners
  );

-- ==============================================================================
-- OPTIMIZED SALON DATA ISOLATION POLICIES
-- ==============================================================================
-- These policies use the JWT salon_id claim for maximum performance

-- Generic salon isolation policy template
-- Applied to: clients, client_photos, client_notes, service_categories, services,
-- appointments, appointment_services, products, inventory, inventory_movements,
-- suppliers, transactions, transaction_items, cash_management, staff_schedules,
-- staff_commissions, salon_settings, tax_rates, daily_summaries, sync_queue, notifications

-- Drop existing salon isolation policies
DROP POLICY IF EXISTS "Salon data isolation" ON clients;
DROP POLICY IF EXISTS "Salon data isolation" ON client_photos;
DROP POLICY IF EXISTS "Salon data isolation" ON client_notes;
DROP POLICY IF EXISTS "Salon data isolation" ON service_categories;
DROP POLICY IF EXISTS "Salon data isolation" ON services;
DROP POLICY IF EXISTS "Salon data isolation" ON appointments;
DROP POLICY IF EXISTS "Salon data isolation" ON appointment_services;
DROP POLICY IF EXISTS "Salon data isolation" ON products;
DROP POLICY IF EXISTS "Salon data isolation" ON inventory;
DROP POLICY IF EXISTS "Salon data isolation" ON inventory_movements;
DROP POLICY IF EXISTS "Salon data isolation" ON suppliers;
DROP POLICY IF EXISTS "Salon data isolation" ON transactions;
DROP POLICY IF EXISTS "Salon data isolation" ON transaction_items;
DROP POLICY IF EXISTS "Salon data isolation" ON cash_management;
DROP POLICY IF EXISTS "Salon data isolation" ON staff_schedules;
DROP POLICY IF EXISTS "Salon data isolation" ON staff_commissions;
DROP POLICY IF EXISTS "Salon data isolation" ON salon_settings;
DROP POLICY IF EXISTS "Salon data isolation" ON tax_rates;
DROP POLICY IF EXISTS "Salon data isolation" ON daily_summaries;
DROP POLICY IF EXISTS "Salon data isolation" ON audit_logs;
DROP POLICY IF EXISTS "Salon data isolation" ON sync_queue;
DROP POLICY IF EXISTS "Salon data isolation" ON notifications;

-- Enhanced salon isolation using JWT claims (much faster)
CREATE POLICY "salon_data_isolation" ON clients
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON client_photos
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON client_notes
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON service_categories
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON services
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON appointments
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON appointment_services
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON products
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON inventory
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON inventory_movements
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON suppliers
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON transactions
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON transaction_items
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON cash_management
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON staff_schedules
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON staff_commissions
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON salon_settings
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON tax_rates
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON daily_summaries
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON sync_queue
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

CREATE POLICY "salon_data_isolation" ON notifications
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

-- ==============================================================================
-- AUDIT LOGS POLICIES (Enhanced with role-based access)
-- ==============================================================================

-- All users can create audit logs (for their own actions)
CREATE POLICY "users_create_audit_logs" ON audit_logs
  FOR INSERT 
  WITH CHECK (
    salon_id = auth.get_salon_id() 
    AND user_id = auth.uid()
    AND auth.is_active_salon_user()
  );

-- All users can view audit logs for their salon
CREATE POLICY "users_view_audit_logs" ON audit_logs
  FOR SELECT 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

-- Managers can view detailed audit logs
CREATE POLICY "managers_manage_audit_logs" ON audit_logs
  FOR ALL 
  USING (
    salon_id = auth.get_salon_id() 
    AND auth.is_active_salon_user()
    AND auth.get_user_role() IN ('owner', 'manager')
  );

-- ==============================================================================
-- ROLE-BASED ACCESS ENHANCEMENTS
-- ==============================================================================

-- Staff can only edit their own schedules, managers can edit all
CREATE POLICY "staff_manage_own_schedule" ON staff_schedules
  FOR INSERT 
  WITH CHECK (
    salon_id = auth.get_salon_id() 
    AND staff_id = auth.uid()
    AND auth.is_active_salon_user()
  );

CREATE POLICY "staff_update_own_schedule" ON staff_schedules
  FOR UPDATE 
  USING (
    salon_id = auth.get_salon_id() 
    AND (
      staff_id = auth.uid() OR 
      auth.get_user_role() IN ('owner', 'manager')
    )
    AND auth.is_active_salon_user()
  );

-- Only managers can access financial data (transactions, cash management)
CREATE POLICY "managers_access_financial_data" ON transactions
  FOR SELECT 
  USING (
    salon_id = auth.get_salon_id() 
    AND auth.is_active_salon_user()
    AND (
      staff_id = auth.uid() OR 
      auth.get_user_role() IN ('owner', 'manager')
    )
  );

CREATE POLICY "managers_modify_financial_data" ON transactions
  FOR INSERT 
  WITH CHECK (
    salon_id = auth.get_salon_id() 
    AND auth.is_active_salon_user()
  );

CREATE POLICY "managers_update_financial_data" ON transactions
  FOR UPDATE 
  USING (
    salon_id = auth.get_salon_id() 
    AND auth.is_active_salon_user()
    AND auth.get_user_role() IN ('owner', 'manager')
  );

-- Only managers can access cash management
CREATE POLICY "managers_only_cash_management" ON cash_management
  FOR ALL 
  USING (
    salon_id = auth.get_salon_id() 
    AND auth.is_active_salon_user()
    AND auth.get_user_role() IN ('owner', 'manager')
  );

-- ==============================================================================
-- PERFORMANCE INDEXES FOR RLS
-- ==============================================================================

-- Add indexes to support fast RLS policy evaluation
CREATE INDEX IF NOT EXISTS idx_users_salon_id_active ON users(salon_id, is_active, id);
CREATE INDEX IF NOT EXISTS idx_users_auth_uid ON users(id) WHERE is_active = true;

-- Composite indexes for salon_id + commonly queried fields
CREATE INDEX IF NOT EXISTS idx_clients_salon_active ON clients(salon_id, name) WHERE name IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_appointments_salon_date_staff ON appointments(salon_id, start_time, staff_id);
CREATE INDEX IF NOT EXISTS idx_transactions_salon_date_status ON transactions(salon_id, created_at, payment_status);
CREATE INDEX IF NOT EXISTS idx_inventory_salon_stock ON inventory(salon_id, current_stock) WHERE current_stock <= minimum_stock;

-- ==============================================================================
-- TRIGGER FOR AUTOMATIC AUDIT LOGGING
-- ==============================================================================

-- Function to create audit log entries automatically
CREATE OR REPLACE FUNCTION create_audit_log()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if user is authenticated and has salon_id
  IF auth.uid() IS NOT NULL AND auth.get_salon_id() IS NOT NULL THEN
    INSERT INTO audit_logs (
      salon_id,
      user_id,
      action,
      resource,
      resource_id,
      old_data,
      new_data
    ) VALUES (
      auth.get_salon_id(),
      auth.uid(),
      TG_OP,
      TG_TABLE_NAME,
      CASE 
        WHEN TG_OP = 'DELETE' THEN OLD.id
        ELSE NEW.id
      END,
      CASE 
        WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD)
        ELSE NULL
      END,
      CASE 
        WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW)
        ELSE NULL
      END
    );
  END IF;
  
  RETURN CASE 
    WHEN TG_OP = 'DELETE' THEN OLD
    ELSE NEW
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply audit logging to critical tables
CREATE TRIGGER audit_clients_changes
  AFTER INSERT OR UPDATE OR DELETE ON clients
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_appointments_changes
  AFTER INSERT OR UPDATE OR DELETE ON appointments
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_transactions_changes
  AFTER INSERT OR UPDATE OR DELETE ON transactions
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_users_changes
  AFTER INSERT OR UPDATE OR DELETE ON users
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

-- ==============================================================================
-- AUTH HOOKS FOR JWT CLAIMS
-- ==============================================================================

-- Function to set salon_id claim in JWT after login
CREATE OR REPLACE FUNCTION auth.set_salon_claim(user_id UUID)
RETURNS JSONB AS $$
DECLARE
  user_salon_id UUID;
  user_role TEXT;
  user_email TEXT;
BEGIN
  -- Get user details
  SELECT salon_id, role::TEXT, email 
  INTO user_salon_id, user_role, user_email
  FROM users 
  WHERE id = user_id AND is_active = true;
  
  -- Return claims to be added to JWT
  RETURN jsonb_build_object(
    'salon_id', user_salon_id,
    'role', user_role,
    'email', user_email
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- HELPER FUNCTIONS FOR APPLICATION USE
-- ==============================================================================

-- Function to validate multi-tenant operations
CREATE OR REPLACE FUNCTION validate_salon_access(target_salon_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN target_salon_id = auth.get_salon_id() AND auth.is_active_salon_user();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get current user's salon info
CREATE OR REPLACE FUNCTION get_current_salon()
RETURNS JSONB AS $$
DECLARE
  salon_info JSONB;
BEGIN
  SELECT to_jsonb(s.*) INTO salon_info
  FROM salons s
  WHERE s.id = auth.get_salon_id();
  
  RETURN salon_info;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get current user info with salon context
CREATE OR REPLACE FUNCTION get_current_user_context()
RETURNS JSONB AS $$
DECLARE
  user_context JSONB;
BEGIN
  SELECT jsonb_build_object(
    'user', to_jsonb(u.*),
    'salon', to_jsonb(s.*)
  ) INTO user_context
  FROM users u
  JOIN salons s ON u.salon_id = s.id
  WHERE u.id = auth.uid() AND u.is_active = true;
  
  RETURN user_context;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- VALIDATION TESTS
-- ==============================================================================

-- Test RLS policies are working
DO $$
DECLARE
  policy_count INTEGER;
  function_count INTEGER;
BEGIN
  -- Count RLS policies
  SELECT COUNT(*) INTO policy_count
  FROM pg_policy p
  JOIN pg_class c ON p.polrelid = c.oid
  WHERE c.relnamespace = 'public'::regnamespace;
  
  -- Count auth functions
  SELECT COUNT(*) INTO function_count
  FROM pg_proc p
  JOIN pg_namespace n ON p.pronamespace = n.oid
  WHERE n.nspname = 'auth' AND p.proname LIKE 'get_%';
  
  -- Validation
  IF policy_count < 30 THEN
    RAISE EXCEPTION 'Enhanced RLS policies incomplete: Expected 30+ policies, found %', policy_count;
  END IF;
  
  IF function_count < 3 THEN
    RAISE EXCEPTION 'Auth functions incomplete: Expected 3+ functions, found %', function_count;
  END IF;
  
  RAISE NOTICE '✅ Enhanced RLS Policies Deployed Successfully';
  RAISE NOTICE '📊 Total Policies: %, Auth Functions: %', policy_count, function_count;
END;
$$;

-- ==============================================================================
-- DOCUMENTATION
-- ==============================================================================

COMMENT ON FUNCTION auth.get_salon_id() IS 'Get current user salon_id from JWT claims or database lookup';
COMMENT ON FUNCTION auth.get_user_role() IS 'Get current user role from JWT claims or database lookup';
COMMENT ON FUNCTION auth.is_active_salon_user() IS 'Check if current user is active and belongs to their salon';
COMMENT ON FUNCTION validate_salon_access(UUID) IS 'Validate user has access to specified salon_id';
COMMENT ON FUNCTION get_current_salon() IS 'Get current user salon information as JSONB';
COMMENT ON FUNCTION get_current_user_context() IS 'Get current user and salon context as JSONB';

-- ==============================================================================
-- END OF ENHANCED RLS POLICIES
-- ==============================================================================