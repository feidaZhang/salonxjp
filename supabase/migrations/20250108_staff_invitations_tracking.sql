-- ==============================================================================
-- Staff Invitations and Onboarding Tracking System
-- ==============================================================================
--
-- MISSION: Track staff invitation lifecycle and onboarding journey
-- FEATURES:
-- - Invitation token management with expiry
-- - Onboarding progress tracking
-- - Multi-tenant security with RLS
-- - Audit trail for compliance
-- - Japanese cultural compliance
--
-- ==============================================================================

-- ==============================================================================
-- STAFF INVITATIONS TABLE
-- ==============================================================================

-- Create staff_invitations table for tracking invitation lifecycle
CREATE TABLE IF NOT EXISTS staff_invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  status TEXT CHECK (status IN ('pending', 'accepted', 'expired', 'cancelled')) DEFAULT 'pending',
  invited_by UUID NOT NULL REFERENCES users(id),
  invited_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  accepted_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Ensure unique invitation per email per salon
  UNIQUE(salon_id, email),
  
  -- Ensure expiry date is in the future when creating
  CONSTRAINT chk_expires_future CHECK (expires_at > invited_at),
  
  -- Ensure accepted_at is after invited_at
  CONSTRAINT chk_accepted_after_invited CHECK (
    accepted_at IS NULL OR accepted_at >= invited_at
  )
);

-- Add indexes for performance
CREATE INDEX idx_staff_invitations_salon_id ON staff_invitations(salon_id);
CREATE INDEX idx_staff_invitations_email ON staff_invitations(email);
CREATE INDEX idx_staff_invitations_token ON staff_invitations(token);
CREATE INDEX idx_staff_invitations_status ON staff_invitations(salon_id, status);
CREATE INDEX idx_staff_invitations_expires ON staff_invitations(expires_at) WHERE status = 'pending';

-- ==============================================================================
-- STAFF ONBOARDING TABLE
-- ==============================================================================

-- Create staff_onboarding table for tracking onboarding progress
CREATE TABLE IF NOT EXISTS staff_onboarding (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  invitation_id UUID REFERENCES staff_invitations(id),
  
  -- Onboarding steps tracking
  steps_completed JSONB DEFAULT '{}',
  current_step TEXT,
  total_steps INTEGER DEFAULT 7,
  completion_percentage INTEGER DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  
  -- Timestamps
  started_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  completed_at TIMESTAMPTZ,
  last_activity_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Device and browser info for analytics
  device_info JSONB DEFAULT '{}',
  
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Ensure one onboarding record per user
  UNIQUE(user_id),
  
  -- Ensure completed_at is after started_at
  CONSTRAINT chk_completed_after_started CHECK (
    completed_at IS NULL OR completed_at >= started_at
  )
);

-- Add indexes for performance
CREATE INDEX idx_staff_onboarding_user_id ON staff_onboarding(user_id);
CREATE INDEX idx_staff_onboarding_salon_id ON staff_onboarding(salon_id);
CREATE INDEX idx_staff_onboarding_completion ON staff_onboarding(salon_id, completion_percentage);
CREATE INDEX idx_staff_onboarding_active ON staff_onboarding(salon_id, completed_at) WHERE completed_at IS NULL;

-- ==============================================================================
-- INVITATION EMAIL TEMPLATES TABLE
-- ==============================================================================

-- Create invitation_email_templates table for customizable email templates
CREATE TABLE IF NOT EXISTS invitation_email_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  template_name TEXT NOT NULL,
  subject TEXT NOT NULL,
  body_html TEXT NOT NULL,
  body_text TEXT NOT NULL,
  variables JSONB DEFAULT '[]', -- List of available template variables
  is_default BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID REFERENCES users(id),
  
  -- Unique template name per salon
  UNIQUE(salon_id, template_name)
);

-- Add indexes
CREATE INDEX idx_invitation_templates_salon ON invitation_email_templates(salon_id, is_active);

-- ==============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ==============================================================================

-- Enable RLS on all new tables
ALTER TABLE staff_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_onboarding ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitation_email_templates ENABLE ROW LEVEL SECURITY;

-- Staff invitations policies
CREATE POLICY "Salon members can view their invitations" ON staff_invitations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = staff_invitations.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Managers can create invitations" ON staff_invitations
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = staff_invitations.salon_id
      AND users.id = auth.uid()
      AND users.role IN ('owner', 'manager')
      AND users.is_active = true
    )
  );

CREATE POLICY "Managers can update invitations" ON staff_invitations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = staff_invitations.salon_id
      AND users.id = auth.uid()
      AND users.role IN ('owner', 'manager')
      AND users.is_active = true
    )
  );

CREATE POLICY "Managers can delete invitations" ON staff_invitations
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = staff_invitations.salon_id
      AND users.id = auth.uid()
      AND users.role IN ('owner', 'manager')
      AND users.is_active = true
    )
  );

-- Staff onboarding policies
CREATE POLICY "Users can view their own onboarding" ON staff_onboarding
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = staff_onboarding.salon_id
      AND users.id = auth.uid()
      AND users.role IN ('owner', 'manager')
      AND users.is_active = true
    )
  );

CREATE POLICY "Users can update their own onboarding" ON staff_onboarding
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "System can create onboarding records" ON staff_onboarding
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = staff_onboarding.user_id
      AND users.salon_id = staff_onboarding.salon_id
    )
  );

-- Email templates policies
CREATE POLICY "Salon members can view templates" ON invitation_email_templates
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = invitation_email_templates.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Owners can manage templates" ON invitation_email_templates
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = invitation_email_templates.salon_id
      AND users.id = auth.uid()
      AND users.role = 'owner'
      AND users.is_active = true
    )
  );

-- ==============================================================================
-- TRIGGER FUNCTIONS
-- ==============================================================================

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_invitation_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to auto-expire old invitations
CREATE OR REPLACE FUNCTION expire_old_invitations()
RETURNS void AS $$
BEGIN
  UPDATE staff_invitations
  SET status = 'expired',
      updated_at = NOW()
  WHERE status = 'pending'
  AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to calculate onboarding completion percentage
CREATE OR REPLACE FUNCTION calculate_onboarding_percentage()
RETURNS TRIGGER AS $$
DECLARE
  completed_count INTEGER;
BEGIN
  -- Count completed steps from JSONB
  SELECT COUNT(*)
  INTO completed_count
  FROM jsonb_each_text(NEW.steps_completed)
  WHERE value = 'true';
  
  -- Calculate percentage
  IF NEW.total_steps > 0 THEN
    NEW.completion_percentage := (completed_count * 100) / NEW.total_steps;
  ELSE
    NEW.completion_percentage := 0;
  END IF;
  
  -- Set completed_at if 100%
  IF NEW.completion_percentage = 100 AND NEW.completed_at IS NULL THEN
    NEW.completed_at := NOW();
  END IF;
  
  -- Update last activity
  NEW.last_activity_at := NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- APPLY TRIGGERS
-- ==============================================================================

-- Apply timestamp triggers
CREATE TRIGGER update_staff_invitations_updated_at
  BEFORE UPDATE ON staff_invitations
  FOR EACH ROW EXECUTE FUNCTION update_invitation_updated_at();

CREATE TRIGGER update_staff_onboarding_updated_at
  BEFORE UPDATE ON staff_onboarding
  FOR EACH ROW EXECUTE FUNCTION update_invitation_updated_at();

CREATE TRIGGER update_invitation_templates_updated_at
  BEFORE UPDATE ON invitation_email_templates
  FOR EACH ROW EXECUTE FUNCTION update_invitation_updated_at();

-- Apply onboarding percentage calculation trigger
CREATE TRIGGER calculate_onboarding_percentage_trigger
  BEFORE INSERT OR UPDATE OF steps_completed ON staff_onboarding
  FOR EACH ROW EXECUTE FUNCTION calculate_onboarding_percentage();

-- ==============================================================================
-- DEFAULT EMAIL TEMPLATES
-- ==============================================================================

-- Function to create default email templates for a salon
CREATE OR REPLACE FUNCTION create_default_invitation_templates(p_salon_id UUID)
RETURNS void AS $$
BEGIN
  -- Japanese invitation template
  INSERT INTO invitation_email_templates (
    salon_id,
    template_name,
    subject,
    body_html,
    body_text,
    variables,
    is_default,
    is_active
  ) VALUES (
    p_salon_id,
    'staff_invitation_ja',
    'SalonXへの招待',
    '<html>
      <body style="font-family: sans-serif; color: #333;">
        <h2>{{salon_name}}へようこそ</h2>
        <p>{{inviter_name}}様より、SalonXスタッフとしてご招待いただきました。</p>
        <p>以下のリンクをクリックして、アカウントの設定を完了してください：</p>
        <a href="{{invitation_url}}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px;">アカウントを設定</a>
        <p style="margin-top: 20px;">このリンクは{{expiry_date}}まで有効です。</p>
        <p>ご不明な点がございましたら、{{support_email}}までお問い合わせください。</p>
        <p>よろしくお願いいたします。</p>
      </body>
    </html>',
    '{{salon_name}}へようこそ\n\n{{inviter_name}}様より、SalonXスタッフとしてご招待いただきました。\n\n以下のリンクをクリックして、アカウントの設定を完了してください：\n{{invitation_url}}\n\nこのリンクは{{expiry_date}}まで有効です。\n\nご不明な点がございましたら、{{support_email}}までお問い合わせください。\n\nよろしくお願いいたします。',
    '["salon_name", "inviter_name", "invitation_url", "expiry_date", "support_email"]'::JSONB,
    true,
    true
  );
  
  -- English invitation template (backup)
  INSERT INTO invitation_email_templates (
    salon_id,
    template_name,
    subject,
    body_html,
    body_text,
    variables,
    is_default,
    is_active
  ) VALUES (
    p_salon_id,
    'staff_invitation_en',
    'Invitation to SalonX',
    '<html>
      <body style="font-family: sans-serif; color: #333;">
        <h2>Welcome to {{salon_name}}</h2>
        <p>You have been invited by {{inviter_name}} to join as a staff member on SalonX.</p>
        <p>Click the link below to complete your account setup:</p>
        <a href="{{invitation_url}}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px;">Set Up Account</a>
        <p style="margin-top: 20px;">This link expires on {{expiry_date}}.</p>
        <p>If you have any questions, please contact {{support_email}}.</p>
        <p>Best regards,<br>The SalonX Team</p>
      </body>
    </html>',
    'Welcome to {{salon_name}}\n\nYou have been invited by {{inviter_name}} to join as a staff member on SalonX.\n\nClick the link below to complete your account setup:\n{{invitation_url}}\n\nThis link expires on {{expiry_date}}.\n\nIf you have any questions, please contact {{support_email}}.\n\nBest regards,\nThe SalonX Team',
    '["salon_name", "inviter_name", "invitation_url", "expiry_date", "support_email"]'::JSONB,
    false,
    true
  );
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- HELPER FUNCTIONS
-- ==============================================================================

-- Function to validate invitation token
CREATE OR REPLACE FUNCTION validate_invitation_token(p_token TEXT)
RETURNS TABLE(
  is_valid BOOLEAN,
  invitation_id UUID,
  salon_id UUID,
  email TEXT,
  status TEXT,
  message TEXT
) AS $$
DECLARE
  v_invitation RECORD;
BEGIN
  -- Find invitation by token
  SELECT * INTO v_invitation
  FROM staff_invitations
  WHERE token = p_token;
  
  -- Check if invitation exists
  IF NOT FOUND THEN
    RETURN QUERY SELECT 
      false::BOOLEAN,
      NULL::UUID,
      NULL::UUID,
      NULL::TEXT,
      NULL::TEXT,
      '招待リンクが無効です'::TEXT;
    RETURN;
  END IF;
  
  -- Check if already accepted
  IF v_invitation.status = 'accepted' THEN
    RETURN QUERY SELECT 
      false::BOOLEAN,
      v_invitation.id,
      v_invitation.salon_id,
      v_invitation.email,
      v_invitation.status,
      'この招待は既に承認されています'::TEXT;
    RETURN;
  END IF;
  
  -- Check if cancelled
  IF v_invitation.status = 'cancelled' THEN
    RETURN QUERY SELECT 
      false::BOOLEAN,
      v_invitation.id,
      v_invitation.salon_id,
      v_invitation.email,
      v_invitation.status,
      'この招待はキャンセルされました'::TEXT;
    RETURN;
  END IF;
  
  -- Check if expired
  IF v_invitation.expires_at < NOW() OR v_invitation.status = 'expired' THEN
    -- Update status to expired if not already
    UPDATE staff_invitations 
    SET status = 'expired'
    WHERE id = v_invitation.id AND status = 'pending';
    
    RETURN QUERY SELECT 
      false::BOOLEAN,
      v_invitation.id,
      v_invitation.salon_id,
      v_invitation.email,
      'expired'::TEXT,
      'この招待リンクは有効期限が切れています'::TEXT;
    RETURN;
  END IF;
  
  -- Valid invitation
  RETURN QUERY SELECT 
    true::BOOLEAN,
    v_invitation.id,
    v_invitation.salon_id,
    v_invitation.email,
    v_invitation.status,
    '有効な招待です'::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to accept invitation
CREATE OR REPLACE FUNCTION accept_invitation(p_token TEXT, p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_invitation RECORD;
BEGIN
  -- Validate token first
  SELECT * INTO v_invitation
  FROM validate_invitation_token(p_token);
  
  IF NOT v_invitation.is_valid THEN
    RETURN false;
  END IF;
  
  -- Update invitation status
  UPDATE staff_invitations
  SET status = 'accepted',
      accepted_at = NOW(),
      updated_at = NOW()
  WHERE id = v_invitation.invitation_id;
  
  -- Create onboarding record
  INSERT INTO staff_onboarding (
    user_id,
    salon_id,
    invitation_id,
    steps_completed,
    current_step,
    total_steps
  ) VALUES (
    p_user_id,
    v_invitation.salon_id,
    v_invitation.invitation_id,
    '{"password_set": "true", "email_verified": "true"}'::JSONB,
    'profile_setup',
    7
  ) ON CONFLICT (user_id) DO UPDATE
  SET invitation_id = EXCLUDED.invitation_id,
      last_activity_at = NOW();
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- SCHEDULED JOBS (To be created as cron jobs or Supabase Edge Functions)
-- ==============================================================================

-- Note: Run expire_old_invitations() function daily to auto-expire old invitations
-- This can be scheduled as a cron job or Supabase Edge Function

-- ==============================================================================
-- VALIDATION
-- ==============================================================================

DO $$
DECLARE
  table_count INTEGER;
  policy_count INTEGER;
BEGIN
  -- Count new tables
  SELECT COUNT(*) INTO table_count
  FROM information_schema.tables
  WHERE table_schema = 'public'
  AND table_name IN ('staff_invitations', 'staff_onboarding', 'invitation_email_templates');
  
  -- Count RLS policies on new tables
  SELECT COUNT(*) INTO policy_count
  FROM pg_policies
  WHERE schemaname = 'public'
  AND tablename IN ('staff_invitations', 'staff_onboarding', 'invitation_email_templates');
  
  IF table_count < 3 THEN
    RAISE EXCEPTION 'Not all tables were created. Expected 3, found %', table_count;
  END IF;
  
  IF policy_count < 8 THEN
    RAISE WARNING 'Not all RLS policies were created. Expected at least 8, found %', policy_count;
  END IF;
  
  RAISE NOTICE '✅ Staff invitation tracking system deployed successfully';
  RAISE NOTICE '📊 Created % tables with % RLS policies', table_count, policy_count;
END;
$$;

-- ==============================================================================
-- DOCUMENTATION
-- ==============================================================================

COMMENT ON TABLE staff_invitations IS 'Tracks staff invitation lifecycle with token management and expiry';
COMMENT ON TABLE staff_onboarding IS 'Tracks onboarding progress for new staff members with step-by-step completion';
COMMENT ON TABLE invitation_email_templates IS 'Customizable email templates for staff invitations with Japanese support';

COMMENT ON FUNCTION validate_invitation_token(TEXT) IS 'Validates invitation token and returns status with Japanese error messages';
COMMENT ON FUNCTION accept_invitation(TEXT, UUID) IS 'Accepts invitation and creates onboarding record for new staff member';
COMMENT ON FUNCTION expire_old_invitations() IS 'Batch function to expire old pending invitations - run as scheduled job';
COMMENT ON FUNCTION create_default_invitation_templates(UUID) IS 'Creates default invitation email templates for a new salon';

-- ==============================================================================
-- END OF MIGRATION
-- ==============================================================================