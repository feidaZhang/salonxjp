-- BeautyHub Staff App Database Schema Extensions
-- Version: 1.0.0
-- Date: 2025-01-17
-- Description: Additional tables for Staff App functionality
-- Note: This extends the existing BeautyHub database

-- =====================================================
-- STAFF APP ACCESS & SETTINGS
-- =====================================================

-- Staff app activation and permissions
CREATE TABLE staff_app_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Access control
    enabled BOOLEAN DEFAULT false,
    enabled_by UUID REFERENCES users(id),
    enabled_at TIMESTAMPTZ,
    
    -- Feature toggles set by salon owner
    features JSONB DEFAULT '{
        "commission_tracking": true,
        "client_management": true,
        "schedule_management": true,
        "training_log": true,
        "reviews": true
    }'::jsonb,
    
    -- Agreement
    agreement_accepted BOOLEAN DEFAULT false,
    agreement_accepted_at TIMESTAMPTZ,
    agreement_version VARCHAR(10) DEFAULT '1.0',
    digital_signature TEXT,
    
    -- Device management
    device_limit INTEGER DEFAULT 3,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT uq_staff_app_user UNIQUE(user_id),
    CONSTRAINT chk_agreement_required CHECK (
        (enabled = false) OR (agreement_accepted = true)
    )
);

-- Staff app sessions (device tracking)
CREATE TABLE staff_app_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Device info
    device_id VARCHAR(255) NOT NULL,
    device_name VARCHAR(255),
    device_type VARCHAR(50), -- 'ios', 'android', 'web'
    browser VARCHAR(100),
    os_version VARCHAR(50),
    
    -- Session data
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    push_token VARCHAR(255),
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT uq_user_device UNIQUE(user_id, device_id)
);

-- =====================================================
-- COMMISSION CONFIGURATION & CALCULATIONS
-- =====================================================

-- Commission rules configured per salon
CREATE TABLE commission_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Rule identification
    name VARCHAR(100) NOT NULL,
    rule_type VARCHAR(50) NOT NULL, -- 'service', 'product', 'tier_bonus'
    
    -- Conditions
    conditions JSONB NOT NULL,
    /* Examples:
    For service: {"service_category": "cut", "min_price": 0}
    For product: {"product_category": "shampoo"}
    For tier: {"monthly_sales_min": 500000, "monthly_sales_max": 800000}
    */
    
    -- Commission calculation
    commission_type VARCHAR(20) NOT NULL, -- 'percentage', 'fixed'
    commission_value DECIMAL(10,2) NOT NULL, -- 25.5 for 25.5%
    
    -- Validity
    effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
    effective_to DATE,
    is_active BOOLEAN DEFAULT true,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    
    CONSTRAINT chk_commission_type CHECK (commission_type IN ('percentage', 'fixed')),
    CONSTRAINT chk_commission_value CHECK (
        (commission_type = 'percentage' AND commission_value BETWEEN 0 AND 100) OR
        (commission_type = 'fixed' AND commission_value >= 0)
    )
);

-- Calculated commissions (monthly snapshots)
CREATE TABLE commission_calculations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Period
    year INTEGER NOT NULL,
    month INTEGER NOT NULL,
    
    -- Calculations
    total_sales DECIMAL(12,2) DEFAULT 0,
    total_services DECIMAL(12,2) DEFAULT 0,
    total_products DECIMAL(12,2) DEFAULT 0,
    
    -- Commission breakdown
    service_commission DECIMAL(12,2) DEFAULT 0,
    product_commission DECIMAL(12,2) DEFAULT 0,
    tier_bonus DECIMAL(12,2) DEFAULT 0,
    adjustments DECIMAL(12,2) DEFAULT 0, -- Manual adjustments
    
    -- Total
    total_commission DECIMAL(12,2) DEFAULT 0,
    
    -- Status
    status VARCHAR(20) DEFAULT 'calculating', -- 'calculating', 'final', 'paid'
    finalized_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    
    -- Detailed breakdown (for transparency)
    calculation_details JSONB DEFAULT '[]'::jsonb,
    /* Array of:
    {
        "date": "2025-01-15",
        "transaction_id": "uuid",
        "service_name": "カット",
        "amount": 5000,
        "commission_rate": 25,
        "commission_amount": 1250
    }
    */
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT uq_user_month UNIQUE(user_id, year, month),
    CONSTRAINT chk_valid_month CHECK (month BETWEEN 1 AND 12),
    CONSTRAINT chk_valid_year CHECK (year >= 2024)
);

-- =====================================================
-- REVIEW SYSTEM
-- =====================================================

-- Service reviews from clients
CREATE TABLE staff_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    appointment_id UUID REFERENCES appointments(id),
    
    -- Review content
    rating INTEGER NOT NULL,
    service_date DATE NOT NULL,
    service_type VARCHAR(100),
    comment TEXT,
    
    -- Visibility
    is_visible BOOLEAN DEFAULT true,
    hidden_at TIMESTAMPTZ,
    hidden_by UUID REFERENCES users(id),
    hidden_reason VARCHAR(255),
    
    -- Response
    staff_response TEXT,
    staff_response_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5)
);

-- Review statistics (denormalized for performance)
CREATE TABLE staff_review_stats (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Aggregated stats
    total_reviews INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0,
    five_star_count INTEGER DEFAULT 0,
    four_star_count INTEGER DEFAULT 0,
    three_star_count INTEGER DEFAULT 0,
    two_star_count INTEGER DEFAULT 0,
    one_star_count INTEGER DEFAULT 0,
    
    -- Recent performance
    last_30_days_avg DECIMAL(3,2) DEFAULT 0,
    last_30_days_count INTEGER DEFAULT 0,
    
    -- Update tracking
    last_calculated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT chk_avg_rating CHECK (average_rating BETWEEN 0 AND 5)
);

-- =====================================================
-- TRAINING LOG (Simplified from Learning System)
-- =====================================================

-- Training hours log
CREATE TABLE staff_training_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Training details
    training_date DATE NOT NULL,
    hours DECIMAL(4,1) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'cut', 'color', 'perm', 'treatment', 'other'
    description TEXT,
    
    -- Validation
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT chk_hours CHECK (hours BETWEEN 0.5 AND 24),
    CONSTRAINT chk_category CHECK (category IN ('cut', 'color', 'perm', 'treatment', 'other'))
);

-- =====================================================
-- NOTIFICATIONS & REAL-TIME UPDATES
-- =====================================================

-- Staff notifications
CREATE TABLE staff_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Notification content
    type VARCHAR(50) NOT NULL, -- 'commission_update', 'new_review', 'schedule_change'
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}'::jsonb,
    
    -- Status
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMPTZ,
    
    -- Delivery
    push_sent BOOLEAN DEFAULT false,
    push_sent_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),
    
    CONSTRAINT chk_type CHECK (type IN (
        'commission_update', 'new_review', 'schedule_change', 
        'shift_approved', 'announcement'
    ))
);

-- =====================================================
-- AUDIT & SECURITY
-- =====================================================

-- Comprehensive audit log for compliance
CREATE TABLE staff_app_audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    salon_id UUID NOT NULL,
    
    -- Action details
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    
    -- Context
    ip_address INET,
    user_agent TEXT,
    device_id VARCHAR(255),
    
    -- Data
    previous_data JSONB,
    new_data JSONB,
    
    -- Timestamp
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Create index for compliance queries
    CHECK (action IN (
        'login', 'logout', 'view_client', 'view_commission',
        'update_profile', 'export_attempt', 'permission_denied'
    ))
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Staff app access
CREATE INDEX idx_staff_app_access_user ON staff_app_access(user_id);
CREATE INDEX idx_staff_app_access_salon ON staff_app_access(salon_id);

-- Sessions
CREATE INDEX idx_staff_sessions_user ON staff_app_sessions(user_id);
CREATE INDEX idx_staff_sessions_active ON staff_app_sessions(user_id, is_active);

-- Commission rules
CREATE INDEX idx_commission_rules_salon ON commission_rules(salon_id);
CREATE INDEX idx_commission_rules_active ON commission_rules(salon_id, is_active);

-- Commission calculations
CREATE INDEX idx_commission_calc_user_period ON commission_calculations(user_id, year, month);
CREATE INDEX idx_commission_calc_salon_period ON commission_calculations(salon_id, year, month);

-- Reviews
CREATE INDEX idx_reviews_staff ON staff_reviews(staff_id);
CREATE INDEX idx_reviews_salon ON staff_reviews(salon_id);
CREATE INDEX idx_reviews_visible ON staff_reviews(staff_id, is_visible);

-- Training
CREATE INDEX idx_training_user_date ON staff_training_log(user_id, training_date);

-- Notifications
CREATE INDEX idx_notifications_user_unread ON staff_notifications(user_id, is_read);
CREATE INDEX idx_notifications_created ON staff_notifications(created_at);

-- Audit
CREATE INDEX idx_audit_user_date ON staff_app_audit_log(user_id, created_at);
CREATE INDEX idx_audit_action ON staff_app_audit_log(action, created_at);

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE staff_app_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_app_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_review_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_training_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_app_audit_log ENABLE ROW LEVEL SECURITY;

-- Staff can only see their own data
CREATE POLICY staff_own_access ON staff_app_access
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY staff_own_sessions ON staff_app_sessions
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY staff_own_commissions ON commission_calculations
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY staff_own_reviews ON staff_reviews
    FOR SELECT USING (staff_id = auth.uid());

CREATE POLICY staff_own_training ON staff_training_log
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY staff_own_notifications ON staff_notifications
    FOR ALL USING (user_id = auth.uid());

-- Salon owners can see all staff data
CREATE POLICY owner_all_access ON staff_app_access
    FOR ALL USING (
        salon_id IN (
            SELECT salon_id FROM users 
            WHERE id = auth.uid() 
            AND role = 'owner'
        )
    );

-- Commission rules visible to all salon staff
CREATE POLICY staff_view_rules ON commission_rules
    FOR SELECT USING (
        salon_id IN (
            SELECT salon_id FROM users 
            WHERE id = auth.uid()
        )
    );

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at
CREATE TRIGGER update_staff_app_access_updated_at BEFORE UPDATE ON staff_app_access
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_commission_rules_updated_at BEFORE UPDATE ON commission_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_commission_calculations_updated_at BEFORE UPDATE ON commission_calculations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-update review statistics
CREATE OR REPLACE FUNCTION update_review_stats()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO staff_review_stats (user_id, salon_id)
    VALUES (NEW.staff_id, NEW.salon_id)
    ON CONFLICT (user_id) DO UPDATE
    SET
        total_reviews = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id AND is_visible = true
        ),
        average_rating = (
            SELECT AVG(rating)::DECIMAL(3,2) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id AND is_visible = true
        ),
        five_star_count = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id AND rating = 5 AND is_visible = true
        ),
        last_calculated_at = NOW();
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_review_stats_trigger
    AFTER INSERT OR UPDATE ON staff_reviews
    FOR EACH ROW EXECUTE FUNCTION update_review_stats();

-- Audit log function
CREATE OR REPLACE FUNCTION audit_log()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO staff_app_audit_log (
        user_id,
        salon_id,
        action,
        resource_type,
        resource_id,
        previous_data,
        new_data
    ) VALUES (
        auth.uid(),
        current_setting('app.current_salon_id')::UUID,
        TG_OP,
        TG_TABLE_NAME,
        CASE 
            WHEN TG_OP = 'DELETE' THEN OLD.id
            ELSE NEW.id
        END,
        CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END
    );
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply audit to sensitive operations
CREATE TRIGGER audit_commission_view
    AFTER SELECT ON commission_calculations
    FOR EACH ROW EXECUTE FUNCTION audit_log();

CREATE TRIGGER audit_client_access
    AFTER SELECT ON clients
    FOR EACH ROW EXECUTE FUNCTION audit_log();