-- ==============================================================================
-- SalonX Audit Trail & Permission System
-- ==============================================================================
--
-- Enterprise-grade audit logging and permission system for settings management
-- Designed for complete traceability and admin approval workflows
--
-- Design Principles:
-- - Complete audit trail for all settings changes
-- - Granular permission system with role-based access
-- - Admin approval workflow for critical settings
-- - Perfect multi-tenant isolation via RLS
-- - Japanese compliance with proper terminology
--
-- ==============================================================================

-- Settings categories and permissions
CREATE TYPE setting_category AS ENUM ('basic', 'business_hours', 'tax', 'payment', 'notification', 'system', 'staff', 'inventory');

-- Change severity levels for approval workflow
CREATE TYPE change_severity AS ENUM ('low', 'medium', 'high', 'critical');

-- Approval status for settings changes
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected', 'auto_approved');

-- ==============================================================================  
-- SETTINGS AUDIT LOGS TABLE
-- ==============================================================================

CREATE TABLE settings_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Change metadata
  setting_category setting_category NOT NULL,
  setting_key TEXT NOT NULL, -- specific field that was changed
  setting_path TEXT, -- JSON path for nested settings
  
  -- Change data (encrypted for sensitive settings)
  old_value JSONB,
  new_value JSONB,
  change_type TEXT NOT NULL CHECK (change_type IN ('create', 'update', 'delete')),
  change_description TEXT, -- Human-readable description in Japanese
  
  -- Approval workflow
  severity change_severity DEFAULT 'low',
  requires_approval BOOLEAN DEFAULT false,
  approval_status approval_status DEFAULT 'pending',
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Security context
  ip_address INET,
  user_agent TEXT,
  session_id TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  applied_at TIMESTAMPTZ, -- When change was actually applied to system
  
  -- Indexing for fast queries
  CONSTRAINT valid_approval CHECK (
    (approval_status = 'approved' AND approved_by IS NOT NULL AND approved_at IS NOT NULL) OR
    (approval_status = 'rejected' AND rejection_reason IS NOT NULL) OR
    approval_status IN ('pending', 'auto_approved')
  )
);

-- ==============================================================================
-- PERMISSION MATRIX TABLE
-- ==============================================================================

CREATE TABLE settings_permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  
  -- Permission definition
  category setting_category NOT NULL,
  setting_key TEXT, -- NULL means applies to entire category
  
  -- Role permissions (jsonb for flexibility)
  read_roles TEXT[] DEFAULT ARRAY['owner', 'manager', 'staff'], -- Who can read
  write_roles TEXT[] DEFAULT ARRAY['owner', 'manager'], -- Who can modify
  approve_roles TEXT[] DEFAULT ARRAY['owner'], -- Who can approve changes
  
  -- Approval requirements
  requires_approval BOOLEAN DEFAULT false,
  approval_threshold INTEGER DEFAULT 1, -- Number of approvals needed
  
  -- Metadata
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  UNIQUE(salon_id, category, setting_key)
);

-- ==============================================================================
-- PENDING SETTINGS CHANGES TABLE
-- ==============================================================================

CREATE TABLE pending_settings_changes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  audit_log_id UUID NOT NULL REFERENCES settings_audit_logs(id) ON DELETE CASCADE,
  
  -- Change data
  table_name TEXT NOT NULL, -- e.g., 'salons', 'users'
  record_id UUID NOT NULL, -- ID of record to be changed
  changes JSONB NOT NULL, -- Actual changes to be applied
  
  -- Approval tracking
  required_approvals INTEGER DEFAULT 1,
  current_approvals INTEGER DEFAULT 0,
  approval_deadline TIMESTAMPTZ,
  
  -- Status
  status approval_status DEFAULT 'pending',
  applied_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- CHANGE APPROVALS TABLE (for multi-approver workflow)
-- ==============================================================================

CREATE TABLE change_approvals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pending_change_id UUID NOT NULL REFERENCES pending_settings_changes(id) ON DELETE CASCADE,
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  
  -- Approver information
  approver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  approval_status approval_status NOT NULL,
  comments TEXT,
  
  -- Security context
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  UNIQUE(pending_change_id, approver_id)
);

-- ==============================================================================
-- SECURITY EVENT LOGS TABLE
-- ==============================================================================

CREATE TABLE security_event_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Event details
  event_type TEXT NOT NULL, -- 'unauthorized_access', 'suspicious_activity', 'settings_violation'
  severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'error', 'critical')),
  description TEXT NOT NULL,
  details JSONB,
  
  -- Security context
  ip_address INET,
  user_agent TEXT,
  session_id TEXT,
  request_path TEXT,
  
  -- Resolution
  resolved BOOLEAN DEFAULT false,
  resolved_by UUID REFERENCES users(id),
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================

-- Audit logs indexes
CREATE INDEX idx_audit_logs_salon_category ON settings_audit_logs(salon_id, setting_category);
CREATE INDEX idx_audit_logs_user_created ON settings_audit_logs(user_id, created_at DESC);
CREATE INDEX idx_audit_logs_approval_status ON settings_audit_logs(salon_id, approval_status) WHERE requires_approval = true;
CREATE INDEX idx_audit_logs_created_at ON settings_audit_logs(created_at DESC);

-- Permissions indexes  
CREATE INDEX idx_permissions_salon_category ON settings_permissions(salon_id, category);

-- Pending changes indexes
CREATE INDEX idx_pending_changes_salon_status ON pending_settings_changes(salon_id, status);
CREATE INDEX idx_pending_changes_deadline ON pending_settings_changes(approval_deadline) WHERE status = 'pending';

-- Security events indexes
CREATE INDEX idx_security_events_salon_type ON security_event_logs(salon_id, event_type);
CREATE INDEX idx_security_events_severity ON security_event_logs(severity, created_at DESC);
CREATE INDEX idx_security_events_unresolved ON security_event_logs(salon_id, resolved) WHERE resolved = false;

-- ==============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE settings_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pending_settings_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE change_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_event_logs ENABLE ROW LEVEL SECURITY;

-- Settings audit logs policies
CREATE POLICY "Audit logs salon isolation" ON settings_audit_logs
  FOR ALL USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

-- Settings permissions policies  
CREATE POLICY "Permissions salon isolation" ON settings_permissions
  FOR ALL USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

-- Pending changes policies
CREATE POLICY "Pending changes salon isolation" ON pending_settings_changes
  FOR ALL USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

-- Change approvals policies
CREATE POLICY "Change approvals salon isolation" ON change_approvals
  FOR ALL USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

-- Security events policies
CREATE POLICY "Security events salon isolation" ON security_event_logs
  FOR ALL USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

-- ==============================================================================
-- FUNCTIONS FOR AUDIT SYSTEM
-- ==============================================================================

-- Function to log settings changes automatically
CREATE OR REPLACE FUNCTION log_settings_change()
RETURNS TRIGGER AS $$
DECLARE
  current_user_id UUID;
  current_salon_id UUID;
  permission_config RECORD;
  change_desc TEXT;
BEGIN
  -- Get current user context from JWT
  current_user_id := (auth.jwt() ->> 'sub')::uuid;
  current_salon_id := (auth.jwt() ->> 'salon_id')::uuid;
  
  -- Skip if no user context (system changes)
  IF current_user_id IS NULL OR current_salon_id IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;
  
  -- Determine change type and description
  IF TG_OP = 'INSERT' THEN
    change_desc := '新しい設定を作成しました'; -- Created new setting
  ELSIF TG_OP = 'UPDATE' THEN
    change_desc := '設定を更新しました'; -- Updated setting
  ELSIF TG_OP = 'DELETE' THEN
    change_desc := '設定を削除しました'; -- Deleted setting
  END IF;
  
  -- Log the change
  INSERT INTO settings_audit_logs (
    salon_id,
    user_id,
    setting_category,
    setting_key,
    old_value,
    new_value,
    change_type,
    change_description,
    severity,
    requires_approval,
    ip_address,
    user_agent
  ) VALUES (
    current_salon_id,
    current_user_id,
    'system', -- Default category, should be overridden by specific triggers
    TG_TABLE_NAME,
    CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END,
    LOWER(TG_OP),
    change_desc,
    'medium', -- Default severity
    false, -- Default no approval required
    inet_client_addr(),
    current_setting('request.headers.user_agent', true)
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check permissions before settings changes
CREATE OR REPLACE FUNCTION check_settings_permission(
  p_salon_id UUID,
  p_user_id UUID,
  p_category setting_category,
  p_setting_key TEXT DEFAULT NULL,
  p_operation TEXT DEFAULT 'write'
)
RETURNS BOOLEAN AS $$
DECLARE
  user_role TEXT;
  allowed_roles TEXT[];
  permission_found BOOLEAN := false;
BEGIN
  -- Get user role
  SELECT role INTO user_role
  FROM users 
  WHERE id = p_user_id AND salon_id = p_salon_id;
  
  IF user_role IS NULL THEN
    RAISE EXCEPTION '権限がありません'; -- No permission
  END IF;
  
  -- Check specific setting permission first
  SELECT 
    CASE 
      WHEN p_operation = 'read' THEN read_roles
      WHEN p_operation = 'write' THEN write_roles  
      WHEN p_operation = 'approve' THEN approve_roles
      ELSE ARRAY[]::TEXT[]
    END INTO allowed_roles
  FROM settings_permissions
  WHERE salon_id = p_salon_id 
    AND category = p_category 
    AND setting_key = p_setting_key;
  
  -- If specific permission found, check it
  IF FOUND THEN
    permission_found := user_role = ANY(allowed_roles);
  ELSE
    -- Check category-level permission
    SELECT 
      CASE 
        WHEN p_operation = 'read' THEN read_roles
        WHEN p_operation = 'write' THEN write_roles
        WHEN p_operation = 'approve' THEN approve_roles
        ELSE ARRAY[]::TEXT[]
      END INTO allowed_roles
    FROM settings_permissions
    WHERE salon_id = p_salon_id 
      AND category = p_category 
      AND setting_key IS NULL;
    
    IF FOUND THEN
      permission_found := user_role = ANY(allowed_roles);
    ELSE
      -- Default permissions: owner can do everything, others limited
      permission_found := CASE
        WHEN user_role = 'owner' THEN true
        WHEN user_role = 'manager' AND p_operation IN ('read', 'write') THEN true
        WHEN user_role = 'staff' AND p_operation = 'read' THEN true
        ELSE false
      END;
    END IF;
  END IF;
  
  -- Log unauthorized access attempts
  IF NOT permission_found THEN
    INSERT INTO security_event_logs (
      salon_id,
      user_id,
      event_type,
      severity,
      description,
      details,
      ip_address,
      user_agent
    ) VALUES (
      p_salon_id,
      p_user_id,
      'unauthorized_access',
      'warning',
      '権限のない設定へのアクセスが試行されました', -- Unauthorized settings access attempted
      jsonb_build_object(
        'category', p_category,
        'setting_key', p_setting_key,
        'operation', p_operation,
        'user_role', user_role
      ),
      inet_client_addr(),
      current_setting('request.headers.user_agent', true)
    );
  END IF;
  
  RETURN permission_found;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to apply approved settings changes
CREATE OR REPLACE FUNCTION apply_approved_change(p_change_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  change_record RECORD;
  affected_rows INTEGER;
BEGIN
  -- Get the approved change
  SELECT * INTO change_record
  FROM pending_settings_changes 
  WHERE id = p_change_id 
    AND status = 'approved'
    AND applied_at IS NULL;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION '承認された変更が見つかりません'; -- Approved change not found
  END IF;
  
  -- Apply the change based on table name
  CASE change_record.table_name
    WHEN 'salons' THEN
      UPDATE salons 
      SET settings = settings || change_record.changes,
          updated_at = NOW()
      WHERE id = change_record.record_id;
      GET DIAGNOSTICS affected_rows = ROW_COUNT;
      
    WHEN 'users' THEN
      UPDATE users 
      SET settings = settings || change_record.changes,
          updated_at = NOW()
      WHERE id = change_record.record_id;
      GET DIAGNOSTICS affected_rows = ROW_COUNT;
      
    ELSE
      RAISE EXCEPTION '不明なテーブル名: %', change_record.table_name; -- Unknown table name
  END CASE;
  
  -- Mark change as applied
  UPDATE pending_settings_changes
  SET applied_at = NOW(),
      updated_at = NOW()
  WHERE id = p_change_id;
  
  -- Update audit log
  UPDATE settings_audit_logs
  SET applied_at = NOW()
  WHERE id = change_record.audit_log_id;
  
  RETURN affected_rows > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- DEFAULT PERMISSION MATRIX
-- ==============================================================================

-- Insert default permissions for all categories
INSERT INTO settings_permissions (salon_id, category, read_roles, write_roles, approve_roles, requires_approval, description) 
SELECT 
  s.id as salon_id,
  category_enum.category,
  CASE category_enum.category
    WHEN 'tax' THEN ARRAY['owner', 'manager']::TEXT[]
    WHEN 'payment' THEN ARRAY['owner', 'manager']::TEXT[]
    WHEN 'system' THEN ARRAY['owner']::TEXT[]
    ELSE ARRAY['owner', 'manager', 'staff']::TEXT[]
  END as read_roles,
  CASE category_enum.category
    WHEN 'tax' THEN ARRAY['owner']::TEXT[]
    WHEN 'payment' THEN ARRAY['owner']::TEXT[]
    WHEN 'system' THEN ARRAY['owner']::TEXT[]
    ELSE ARRAY['owner', 'manager']::TEXT[]
  END as write_roles,
  ARRAY['owner']::TEXT[] as approve_roles,
  CASE category_enum.category
    WHEN 'tax' THEN true
    WHEN 'payment' THEN true
    WHEN 'system' THEN true
    ELSE false
  END as requires_approval,
  CASE category_enum.category
    WHEN 'basic' THEN '基本設定'
    WHEN 'business_hours' THEN '営業時間設定' 
    WHEN 'tax' THEN '税金設定（要承認）'
    WHEN 'payment' THEN '支払い設定（要承認）'
    WHEN 'notification' THEN '通知設定'
    WHEN 'system' THEN 'システム設定（オーナーのみ）'
    WHEN 'staff' THEN 'スタッフ設定'
    WHEN 'inventory' THEN '在庫設定'
  END as description
FROM salons s
CROSS JOIN (
  SELECT unnest(enum_range(NULL::setting_category)) as category
) category_enum
ON CONFLICT (salon_id, category, setting_key) DO NOTHING;

-- ==============================================================================
-- AUDIT TRIGGERS
-- ==============================================================================

-- Create triggers for auditing settings changes (examples)
-- These would be added to specific tables that need auditing

-- Example trigger for salons table settings changes
CREATE OR REPLACE FUNCTION audit_salon_settings_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Call the generic audit function with salon-specific details
  IF (OLD.settings IS DISTINCT FROM NEW.settings) THEN
    INSERT INTO settings_audit_logs (
      salon_id, user_id, setting_category, setting_key,
      old_value, new_value, change_type, change_description,
      severity, requires_approval
    ) VALUES (
      NEW.id,
      (auth.jwt() ->> 'sub')::uuid,
      'basic',
      'salon_settings',
      OLD.settings,
      NEW.settings,
      'update',
      'サロン設定を更新しました',
      'medium',
      false
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply the trigger
CREATE TRIGGER audit_salon_settings_trigger
  AFTER UPDATE ON salons
  FOR EACH ROW
  EXECUTE FUNCTION audit_salon_settings_change();

-- ==============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ==============================================================================

COMMENT ON TABLE settings_audit_logs IS 'Complete audit trail for all settings changes with approval workflow';
COMMENT ON TABLE settings_permissions IS 'Granular permission matrix for settings access control';
COMMENT ON TABLE pending_settings_changes IS 'Settings changes awaiting approval from authorized users';
COMMENT ON TABLE change_approvals IS 'Individual approvals for multi-approver workflow';
COMMENT ON TABLE security_event_logs IS 'Security events and unauthorized access attempts';

COMMENT ON FUNCTION check_settings_permission IS 'Validates user permissions for settings operations';
COMMENT ON FUNCTION apply_approved_change IS 'Applies approved settings changes to the system';
COMMENT ON FUNCTION log_settings_change IS 'Generic function to log settings changes for audit trail';