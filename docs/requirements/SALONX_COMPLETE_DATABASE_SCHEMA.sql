-- =====================================================
-- SalonX Complete Database Schema
-- Version: 1.0.0
-- Date: 2025-01-28
-- Description: Unified database schema for all three applications:
--              - POS Tablet App (Flutter)
--              - Web Admin Portal (Next.js)
--              - Staff App (PWA)
-- Database: Supabase (PostgreSQL 15+)
-- =====================================================

-- =====================================================
-- EXTENSIONS & CUSTOM TYPES
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy text search
CREATE EXTENSION IF NOT EXISTS "unaccent"; -- For Japanese text search

-- Custom enum types
CREATE TYPE user_role AS ENUM ('owner', 'manager', 'staff');
CREATE TYPE appointment_status AS ENUM ('confirmed', 'cancelled', 'completed', 'no_show', 'pending');
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'ic_card', 'qr_code', 'other');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'refunded', 'failed');
CREATE TYPE employment_status AS ENUM ('full_time', 'part_time', 'contract', 'intern');
CREATE TYPE staff_level AS ENUM ('junior', 'senior', 'manager', 'owner');
CREATE TYPE work_status AS ENUM ('active', 'inactive', 'on_leave', 'terminated');
CREATE TYPE subscription_plan AS ENUM ('starter', 'professional', 'enterprise');
CREATE TYPE subscription_status AS ENUM ('active', 'cancelled', 'suspended', 'trial');

-- =====================================================
-- CORE BUSINESS TABLES
-- =====================================================

-- Accounts table (for SaaS subscription management)
CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_email TEXT UNIQUE NOT NULL,
    stripe_customer_id TEXT,
    current_plan subscription_plan DEFAULT 'starter',
    subscription_status subscription_status DEFAULT 'trial',
    trial_ends_at TIMESTAMPTZ,
    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Salon profiles table (main tenant table)
CREATE TABLE IF NOT EXISTS salons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    name_kana TEXT,
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT NOT NULL,
    postal_code TEXT,
    website TEXT,
    line_official_account TEXT,
    
    -- Business information
    business_hours JSONB DEFAULT '{}', -- {mon: {open: "09:00", close: "19:00"}}
    holidays JSONB DEFAULT '[]', -- Array of dates
    services_offered TEXT[],
    staff_count INTEGER DEFAULT 1,
    seat_count INTEGER DEFAULT 1,
    
    -- Settings
    tax_rate DECIMAL(5,4) DEFAULT 0.10, -- 10% consumption tax
    currency TEXT DEFAULT 'JPY',
    timezone TEXT DEFAULT 'Asia/Tokyo',
    language TEXT DEFAULT 'ja',
    
    -- Configuration
    settings JSONB DEFAULT '{}',
    features JSONB DEFAULT '{
        "online_booking": false,
        "inventory_management": true,
        "commission_tracking": true,
        "staff_app": false
    }'::jsonb,
    
    -- Status
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    onboarding_completed BOOLEAN DEFAULT false,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Users table (extends Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    full_name_kana TEXT,
    phone TEXT,
    avatar_url TEXT,
    role user_role NOT NULL,
    
    -- Permissions
    permissions JSONB DEFAULT '{}',
    
    -- Preferences
    preferred_language TEXT DEFAULT 'ja',
    notification_settings JSONB DEFAULT '{
        "email": true,
        "push": true,
        "sms": false
    }'::jsonb,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    
    CONSTRAINT check_role_permission CHECK (
        (role = 'owner' AND salon_id IS NOT NULL) OR
        (role IN ('manager', 'staff') AND salon_id IS NOT NULL)
    )
);

-- Staff members detailed information
CREATE TABLE IF NOT EXISTS staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Personal information
    employee_id TEXT NOT NULL,
    family_name TEXT NOT NULL,
    given_name TEXT NOT NULL,
    family_name_kana TEXT NOT NULL,
    given_name_kana TEXT NOT NULL,
    display_name TEXT NOT NULL,
    
    -- Contact
    personal_email TEXT,
    personal_phone TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    
    -- Demographics
    birth_date DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
    address TEXT,
    postal_code TEXT,
    
    -- Employment
    position TEXT NOT NULL,
    department TEXT,
    employment_status employment_status NOT NULL,
    staff_level staff_level DEFAULT 'junior',
    hire_date DATE NOT NULL,
    resignation_date DATE,
    
    -- Compensation
    hourly_rate DECIMAL(10,2),
    monthly_salary DECIMAL(10,2),
    commission_rate DECIMAL(5,4) DEFAULT 0.0,
    
    -- Professional
    license_number TEXT,
    license_expiry DATE,
    skills TEXT[],
    specializations TEXT[],
    available_services UUID[], -- References to services table
    
    -- Profile
    bio TEXT,
    photo_url TEXT,
    portfolio_url TEXT,
    
    -- Access
    login_pin TEXT, -- Encrypted
    biometric_enabled BOOLEAN DEFAULT false,
    
    -- Status
    work_status work_status DEFAULT 'active',
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    
    UNIQUE(salon_id, employee_id),
    INDEX idx_staff_salon (salon_id),
    INDEX idx_staff_user (user_id)
);

-- Clients/Customers table
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Name (Japanese format)
    family_name TEXT NOT NULL,
    given_name TEXT NOT NULL,
    family_name_kana TEXT NOT NULL,
    given_name_kana TEXT NOT NULL,
    
    -- Contact
    phone TEXT,
    email TEXT,
    line_id TEXT,
    preferred_contact TEXT CHECK (preferred_contact IN ('phone', 'email', 'line', 'none')),
    
    -- Demographics
    birth_date DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
    age_range TEXT, -- For privacy: '20-29', '30-39', etc.
    
    -- Address
    address TEXT,
    postal_code TEXT,
    
    -- Preferences
    allergies TEXT[],
    preferences JSONB DEFAULT '{}', -- Style preferences, etc.
    notes TEXT,
    
    -- Relationships
    referred_by UUID REFERENCES clients(id),
    assigned_staff UUID REFERENCES staff(id),
    
    -- Categories & Tags
    categories TEXT[],
    tags TEXT[],
    vip_status BOOLEAN DEFAULT false,
    
    -- Statistics
    first_visit_date DATE,
    last_visit_date DATE,
    total_visits INTEGER DEFAULT 0,
    total_spent DECIMAL(12,2) DEFAULT 0.0,
    average_spend DECIMAL(10,2) DEFAULT 0.0,
    no_show_count INTEGER DEFAULT 0,
    
    -- Consent
    marketing_consent BOOLEAN DEFAULT false,
    photo_consent BOOLEAN DEFAULT false,
    data_processing_consent BOOLEAN DEFAULT true,
    consent_updated_at TIMESTAMPTZ,
    
    -- Status
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'blocked')),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    
    INDEX idx_clients_salon (salon_id),
    INDEX idx_clients_phone (phone),
    INDEX idx_clients_email (email),
    INDEX idx_clients_name_search USING gin ((family_name || ' ' || given_name) gin_trgm_ops)
);

-- =====================================================
-- SERVICE & PRODUCT MANAGEMENT
-- =====================================================

-- Service categories
CREATE TABLE IF NOT EXISTS service_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    name_en TEXT,
    description TEXT,
    icon TEXT,
    color_code TEXT NOT NULL DEFAULT '#808080',
    parent_category_id UUID REFERENCES service_categories(id),
    
    -- Display
    sort_order INTEGER DEFAULT 0,
    is_visible BOOLEAN DEFAULT true,
    show_in_booking BOOLEAN DEFAULT true,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(salon_id, name),
    INDEX idx_service_categories_salon (salon_id)
);

-- Services offered
CREATE TABLE IF NOT EXISTS services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    category_id UUID REFERENCES service_categories(id) ON DELETE SET NULL,
    
    -- Basic info
    name TEXT NOT NULL,
    name_en TEXT,
    description TEXT,
    
    -- Pricing
    base_price DECIMAL(10,2) NOT NULL,
    member_price DECIMAL(10,2),
    
    -- Duration
    duration_minutes INTEGER NOT NULL,
    buffer_time_minutes INTEGER DEFAULT 0,
    
    -- Requirements
    skill_level INTEGER DEFAULT 1 CHECK (skill_level BETWEEN 1 AND 5),
    required_staff_count INTEGER DEFAULT 1,
    equipment_needed TEXT[],
    
    -- Availability
    available_days INTEGER[] DEFAULT ARRAY[0,1,2,3,4,5,6], -- 0=Sun, 6=Sat
    available_start_time TIME,
    available_end_time TIME,
    
    -- Restrictions
    gender_restriction TEXT CHECK (gender_restriction IN ('any', 'female', 'male')),
    age_restriction_min INTEGER,
    age_restriction_max INTEGER,
    requires_consultation BOOLEAN DEFAULT false,
    requires_patch_test BOOLEAN DEFAULT false,
    
    -- Display
    color_code TEXT,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    
    -- Booking
    online_booking_enabled BOOLEAN DEFAULT true,
    max_advance_booking_days INTEGER DEFAULT 30,
    min_advance_booking_hours INTEGER DEFAULT 24,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    
    INDEX idx_services_salon (salon_id),
    INDEX idx_services_category (category_id)
);

-- Product categories
CREATE TABLE IF NOT EXISTS product_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(salon_id, name)
);

-- Products for retail
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    category_id UUID REFERENCES product_categories(id) ON DELETE SET NULL,
    
    -- Basic info
    name TEXT NOT NULL,
    brand TEXT,
    sku TEXT,
    barcode TEXT,
    description TEXT,
    
    -- Pricing
    cost_price DECIMAL(10,2),
    retail_price DECIMAL(10,2) NOT NULL,
    member_price DECIMAL(10,2),
    
    -- Supplier
    supplier_name TEXT,
    supplier_contact TEXT,
    supplier_sku TEXT,
    
    -- Inventory
    track_inventory BOOLEAN DEFAULT true,
    current_stock INTEGER DEFAULT 0,
    minimum_stock INTEGER DEFAULT 5,
    maximum_stock INTEGER,
    reorder_point INTEGER DEFAULT 10,
    reorder_quantity INTEGER DEFAULT 20,
    
    -- Physical attributes
    size TEXT,
    color TEXT,
    weight_grams INTEGER,
    
    -- Display
    image_url TEXT,
    sort_order INTEGER DEFAULT 0,
    
    -- Sales
    is_retail BOOLEAN DEFAULT true,
    is_professional BOOLEAN DEFAULT false,
    online_sale_enabled BOOLEAN DEFAULT false,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    discontinued BOOLEAN DEFAULT false,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    
    INDEX idx_products_salon (salon_id),
    INDEX idx_products_barcode (barcode),
    INDEX idx_products_sku (salon_id, sku)
);

-- =====================================================
-- INVENTORY MANAGEMENT
-- =====================================================

-- Inventory movements/transactions
CREATE TABLE IF NOT EXISTS inventory_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    
    -- Movement details
    movement_type TEXT NOT NULL CHECK (movement_type IN (
        'purchase', 'sale', 'return', 'adjustment',
        'damage', 'loss', 'transfer', 'opening'
    )),
    quantity INTEGER NOT NULL,
    unit_cost DECIMAL(10,2),
    total_cost DECIMAL(12,2),
    
    -- References
    reference_type TEXT, -- 'transaction', 'purchase_order', 'manual'
    reference_id UUID,
    
    -- Stock levels
    stock_before INTEGER,
    stock_after INTEGER,
    
    -- Context
    reason TEXT,
    notes TEXT,
    performed_by UUID REFERENCES users(id),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_inventory_movements_salon (salon_id),
    INDEX idx_inventory_movements_product (product_id),
    INDEX idx_inventory_movements_date (created_at DESC)
);

-- Low stock alerts
CREATE TABLE IF NOT EXISTS inventory_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    alert_type TEXT NOT NULL CHECK (alert_type IN ('low_stock', 'out_of_stock', 'overstock')),
    current_stock INTEGER NOT NULL,
    threshold INTEGER NOT NULL,
    is_resolved BOOLEAN DEFAULT false,
    resolved_at TIMESTAMPTZ,
    resolved_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_inventory_alerts_unresolved (salon_id, is_resolved)
);

-- =====================================================
-- APPOINTMENTS & SCHEDULING
-- =====================================================

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Participants
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
    staff_id UUID NOT NULL REFERENCES staff(id),
    
    -- Services
    services UUID[] NOT NULL, -- Array of service IDs
    total_duration_minutes INTEGER NOT NULL,
    
    -- Timing
    appointment_date DATE NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    
    -- Status
    status appointment_status DEFAULT 'pending',
    confirmed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    
    -- Check-in/out
    checked_in_at TIMESTAMPTZ,
    service_started_at TIMESTAMPTZ,
    service_completed_at TIMESTAMPTZ,
    
    -- Walk-in
    is_walkin BOOLEAN DEFAULT false,
    wait_time_minutes INTEGER,
    
    -- Online booking
    booking_source TEXT CHECK (booking_source IN ('tablet', 'online', 'phone', 'walk_in')),
    online_booking_id TEXT,
    
    -- Notes
    staff_notes TEXT,
    client_requests TEXT,
    
    -- Reminders
    reminder_sent BOOLEAN DEFAULT false,
    reminder_sent_at TIMESTAMPTZ,
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_appointments_salon_date (salon_id, appointment_date),
    INDEX idx_appointments_staff_date (staff_id, appointment_date),
    INDEX idx_appointments_client (client_id),
    INDEX idx_appointments_status (status),
    
    -- Prevent double booking
    CONSTRAINT no_double_booking EXCLUDE USING gist (
        staff_id WITH =,
        tstzrange(start_time, end_time) WITH &&
    ) WHERE (status NOT IN ('cancelled'))
);

-- Staff schedules
CREATE TABLE IF NOT EXISTS staff_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    staff_id UUID NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Schedule
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    
    -- Breaks
    break_start TIME,
    break_end TIME,
    
    -- Type
    schedule_type TEXT CHECK (schedule_type IN ('regular', 'overtime', 'holiday')),
    
    -- Status
    is_confirmed BOOLEAN DEFAULT false,
    is_published BOOLEAN DEFAULT false,
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(staff_id, schedule_date),
    INDEX idx_staff_schedules_date (salon_id, schedule_date)
);

-- =====================================================
-- POINT OF SALE (POS)
-- =====================================================

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- References
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
    appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
    staff_id UUID NOT NULL REFERENCES staff(id),
    register_id TEXT,
    
    -- Amounts
    subtotal DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    
    -- Payment
    payment_method payment_method NOT NULL,
    payment_status payment_status DEFAULT 'pending',
    paid_amount DECIMAL(12,2),
    change_amount DECIMAL(10,2),
    
    -- Payment details
    card_last_four TEXT,
    card_brand TEXT,
    payment_reference TEXT,
    
    -- Receipt
    receipt_number TEXT NOT NULL,
    receipt_printed BOOLEAN DEFAULT false,
    receipt_email_sent BOOLEAN DEFAULT false,
    
    -- Void/Refund
    is_voided BOOLEAN DEFAULT false,
    voided_at TIMESTAMPTZ,
    voided_by UUID REFERENCES users(id),
    void_reason TEXT,
    
    -- Campaign/Promotion
    campaign_id UUID,
    promotion_codes TEXT[],
    
    -- Notes
    notes TEXT,
    
    -- Metadata
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_transactions_salon_date (salon_id, transaction_date DESC),
    INDEX idx_transactions_client (client_id),
    INDEX idx_transactions_staff (staff_id),
    INDEX idx_transactions_receipt (salon_id, receipt_number)
);

-- Transaction items/lines
CREATE TABLE IF NOT EXISTS transaction_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    
    -- Item reference
    item_type TEXT NOT NULL CHECK (item_type IN ('service', 'product')),
    item_id UUID NOT NULL, -- References services or products
    item_name TEXT NOT NULL, -- Denormalized for history
    
    -- Quantities & Amounts
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    
    -- Staff (for commission)
    performed_by UUID REFERENCES staff(id),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_transaction_items_transaction (transaction_id)
);

-- =====================================================
-- FINANCIAL MANAGEMENT
-- =====================================================

-- Daily cash reconciliation
CREATE TABLE IF NOT EXISTS cash_reconciliations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    register_id TEXT,
    
    -- Period
    reconciliation_date DATE NOT NULL,
    shift_start TIMESTAMPTZ NOT NULL,
    shift_end TIMESTAMPTZ NOT NULL,
    
    -- Opening
    opening_amount DECIMAL(10,2) NOT NULL,
    
    -- Transactions
    cash_sales DECIMAL(12,2) DEFAULT 0,
    card_sales DECIMAL(12,2) DEFAULT 0,
    other_sales DECIMAL(12,2) DEFAULT 0,
    total_sales DECIMAL(12,2) DEFAULT 0,
    
    -- Cash movements
    cash_deposits DECIMAL(10,2) DEFAULT 0,
    cash_withdrawals DECIMAL(10,2) DEFAULT 0,
    
    -- Closing
    expected_closing DECIMAL(10,2) NOT NULL,
    actual_closing DECIMAL(10,2) NOT NULL,
    difference DECIMAL(10,2) NOT NULL,
    
    -- Notes
    notes TEXT,
    discrepancy_reason TEXT,
    
    -- Status
    is_balanced BOOLEAN DEFAULT false,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    
    -- Metadata
    performed_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(salon_id, register_id, reconciliation_date),
    INDEX idx_cash_reconciliations_date (salon_id, reconciliation_date DESC)
);

-- =====================================================
-- CUSTOMER RELATIONSHIP MANAGEMENT (CRM)
-- =====================================================

-- Client notes (Karute)
CREATE TABLE IF NOT EXISTS client_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL REFERENCES staff(id),
    
    -- Note details
    note_date DATE NOT NULL DEFAULT CURRENT_DATE,
    note_type TEXT CHECK (note_type IN ('service', 'consultation', 'complaint', 'compliment', 'general')),
    content TEXT NOT NULL,
    
    -- Related records
    appointment_id UUID REFERENCES appointments(id),
    transaction_id UUID REFERENCES transactions(id),
    
    -- Privacy
    is_private BOOLEAN DEFAULT false, -- Only visible to note creator
    visible_to_all BOOLEAN DEFAULT true, -- Visible to all staff
    
    -- Tags
    tags TEXT[],
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_client_notes_client (client_id),
    INDEX idx_client_notes_date (note_date DESC)
);

-- Client photos (before/after)
CREATE TABLE IF NOT EXISTS client_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL REFERENCES staff(id),
    
    -- Photo details
    photo_url TEXT NOT NULL,
    thumbnail_url TEXT,
    photo_type TEXT NOT NULL CHECK (photo_type IN ('before', 'after', 'style', 'reference')),
    photo_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    -- Related records
    appointment_id UUID REFERENCES appointments(id),
    service_id UUID REFERENCES services(id),
    
    -- Details
    description TEXT,
    tags TEXT[],
    
    -- Consent
    client_consent BOOLEAN DEFAULT false,
    marketing_consent BOOLEAN DEFAULT false,
    
    -- Technical
    file_size_bytes INTEGER,
    dimensions JSONB, -- {width: 1920, height: 1080}
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_client_photos_client (client_id),
    INDEX idx_client_photos_date (photo_date DESC)
);

-- =====================================================
-- WEB ADMIN SPECIFIC TABLES
-- =====================================================

-- System configuration (Web Admin managed)
CREATE TABLE IF NOT EXISTS system_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    config_type TEXT NOT NULL CHECK (config_type IN (
        'business', 'tax', 'booking', 'notification',
        'integration', 'display', 'security'
    )),
    config_data JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(salon_id, config_type),
    INDEX idx_system_config_salon (salon_id)
);

-- Marketing campaigns
CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Campaign details
    name TEXT NOT NULL,
    description TEXT,
    campaign_type TEXT CHECK (campaign_type IN ('discount', 'points', 'gift', 'referral')),
    
    -- Discount settings
    discount_type TEXT CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value DECIMAL(10,2),
    minimum_spend DECIMAL(10,2),
    maximum_discount DECIMAL(10,2),
    
    -- Validity
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    -- Targeting
    target_clients UUID[], -- Specific clients
    target_categories TEXT[], -- Client categories
    target_services UUID[], -- Applicable services
    target_products UUID[], -- Applicable products
    
    -- Usage limits
    total_usage_limit INTEGER,
    per_client_limit INTEGER,
    current_usage_count INTEGER DEFAULT 0,
    
    -- Conditions
    conditions JSONB DEFAULT '{}',
    auto_apply BOOLEAN DEFAULT false,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_campaigns_salon_active (salon_id, is_active),
    INDEX idx_campaigns_dates (start_date, end_date)
);

-- Reports configuration
CREATE TABLE IF NOT EXISTS report_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    report_type TEXT NOT NULL,
    configuration JSONB NOT NULL,
    schedule TEXT, -- 'daily', 'weekly', 'monthly'
    recipients TEXT[],
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(salon_id, name)
);

-- =====================================================
-- STAFF APP SPECIFIC TABLES
-- =====================================================

-- Staff app access control
CREATE TABLE IF NOT EXISTS staff_app_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Access control
    enabled BOOLEAN DEFAULT false,
    enabled_by UUID REFERENCES users(id),
    enabled_at TIMESTAMPTZ,
    
    -- Feature toggles
    features JSONB DEFAULT '{
        "commission_tracking": true,
        "client_management": true,
        "schedule_management": true,
        "training_log": true,
        "reviews": true
    }'::jsonb,
    
    -- Digital agreement
    agreement_accepted BOOLEAN DEFAULT false,
    agreement_accepted_at TIMESTAMPTZ,
    agreement_version VARCHAR(10) DEFAULT '1.0',
    digital_signature TEXT,
    
    -- Device management
    device_limit INTEGER DEFAULT 3,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id),
    INDEX idx_staff_app_access_salon (salon_id),
    
    CONSTRAINT agreement_required CHECK (
        (enabled = false) OR (agreement_accepted = true)
    )
);

-- Staff app sessions (device tracking)
CREATE TABLE IF NOT EXISTS staff_app_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Device information
    device_id VARCHAR(255) NOT NULL,
    device_name VARCHAR(255),
    device_type VARCHAR(50), -- 'ios', 'android', 'web'
    browser VARCHAR(100),
    os_version VARCHAR(50),
    app_version VARCHAR(20),
    
    -- Session data
    jwt_token_hash TEXT,
    refresh_token_hash TEXT,
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    
    -- Push notifications
    push_token VARCHAR(255),
    push_enabled BOOLEAN DEFAULT false,
    
    -- Location (for geo-fencing)
    last_known_location POINT,
    last_location_update TIMESTAMPTZ,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    logged_out_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id, device_id),
    INDEX idx_staff_sessions_active (user_id, is_active)
);

-- Commission rules configuration
CREATE TABLE IF NOT EXISTS commission_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Rule identification
    name VARCHAR(100) NOT NULL,
    description TEXT,
    rule_type VARCHAR(50) NOT NULL CHECK (rule_type IN (
        'service', 'product', 'tier_bonus', 'special'
    )),
    
    -- Conditions (JSON for flexibility)
    conditions JSONB NOT NULL,
    /* Example conditions:
    {
        "service_category": "cut",
        "min_price": 5000,
        "max_price": 10000,
        "staff_level": ["senior", "manager"],
        "time_period": "weekday"
    }
    */
    
    -- Commission calculation
    commission_type VARCHAR(20) NOT NULL CHECK (commission_type IN ('percentage', 'fixed')),
    commission_value DECIMAL(10,2) NOT NULL,
    
    -- Tier settings (for tier_bonus type)
    tier_thresholds JSONB, -- {"tier1": 100000, "tier2": 200000}
    tier_rates JSONB, -- {"tier1": 5, "tier2": 7.5}
    
    -- Priority (for rule conflicts)
    priority INTEGER DEFAULT 0,
    
    -- Validity
    effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
    effective_to DATE,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_commission_rules_salon (salon_id, is_active),
    
    CONSTRAINT valid_commission_value CHECK (
        (commission_type = 'percentage' AND commission_value BETWEEN 0 AND 100) OR
        (commission_type = 'fixed' AND commission_value >= 0)
    )
);

-- Commission calculations (monthly snapshots)
CREATE TABLE IF NOT EXISTS commission_calculations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Period
    year INTEGER NOT NULL,
    month INTEGER NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Sales totals
    total_sales DECIMAL(12,2) DEFAULT 0,
    total_services DECIMAL(12,2) DEFAULT 0,
    total_products DECIMAL(12,2) DEFAULT 0,
    service_count INTEGER DEFAULT 0,
    product_count INTEGER DEFAULT 0,
    
    -- Commission breakdown
    base_commission DECIMAL(12,2) DEFAULT 0,
    service_commission DECIMAL(12,2) DEFAULT 0,
    product_commission DECIMAL(12,2) DEFAULT 0,
    tier_bonus DECIMAL(12,2) DEFAULT 0,
    special_bonus DECIMAL(12,2) DEFAULT 0,
    adjustments DECIMAL(12,2) DEFAULT 0,
    deductions DECIMAL(12,2) DEFAULT 0,
    
    -- Final amounts
    gross_commission DECIMAL(12,2) DEFAULT 0,
    net_commission DECIMAL(12,2) DEFAULT 0,
    
    -- Status
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN (
        'draft', 'calculating', 'pending_review', 'approved', 'paid', 'adjusted'
    )),
    
    -- Approval workflow
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    
    -- Payment
    paid_at TIMESTAMPTZ,
    payment_method TEXT,
    payment_reference TEXT,
    
    -- Detailed breakdown (for transparency)
    calculation_details JSONB DEFAULT '[]'::jsonb,
    
    -- Notes
    notes TEXT,
    adjustment_reason TEXT,
    
    -- Metadata
    calculated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id, year, month),
    INDEX idx_commission_calc_period (salon_id, year, month),
    
    CONSTRAINT valid_period CHECK (
        month BETWEEN 1 AND 12 AND
        year >= 2024
    )
);

-- Staff reviews from clients
CREATE TABLE IF NOT EXISTS staff_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    
    -- Review context
    appointment_id UUID REFERENCES appointments(id),
    service_id UUID REFERENCES services(id),
    service_date DATE NOT NULL,
    
    -- Review content
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    
    -- Detailed ratings
    technical_skill_rating INTEGER CHECK (technical_skill_rating BETWEEN 1 AND 5),
    customer_service_rating INTEGER CHECK (customer_service_rating BETWEEN 1 AND 5),
    punctuality_rating INTEGER CHECK (punctuality_rating BETWEEN 1 AND 5),
    
    -- Visibility
    is_public BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    
    -- Moderation
    is_approved BOOLEAN DEFAULT NULL, -- NULL=pending, true=approved, false=rejected
    moderated_by UUID REFERENCES users(id),
    moderated_at TIMESTAMPTZ,
    moderation_notes TEXT,
    
    -- Response
    staff_response TEXT,
    staff_response_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_staff_reviews_staff (staff_id, is_public),
    INDEX idx_staff_reviews_rating (staff_id, rating)
);

-- Staff review statistics (denormalized for performance)
CREATE TABLE IF NOT EXISTS staff_review_stats (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Overall statistics
    total_reviews INTEGER DEFAULT 0,
    public_reviews INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0,
    
    -- Rating distribution
    five_star_count INTEGER DEFAULT 0,
    four_star_count INTEGER DEFAULT 0,
    three_star_count INTEGER DEFAULT 0,
    two_star_count INTEGER DEFAULT 0,
    one_star_count INTEGER DEFAULT 0,
    
    -- Detailed averages
    avg_technical_skill DECIMAL(3,2) DEFAULT 0,
    avg_customer_service DECIMAL(3,2) DEFAULT 0,
    avg_punctuality DECIMAL(3,2) DEFAULT 0,
    
    -- Recent performance
    last_30_days_avg DECIMAL(3,2) DEFAULT 0,
    last_30_days_count INTEGER DEFAULT 0,
    last_90_days_avg DECIMAL(3,2) DEFAULT 0,
    last_90_days_count INTEGER DEFAULT 0,
    
    -- Trends
    rating_trend VARCHAR(10), -- 'improving', 'stable', 'declining'
    
    -- Update tracking
    last_calculated_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_review_stats_salon (salon_id),
    
    CONSTRAINT valid_averages CHECK (
        average_rating BETWEEN 0 AND 5 AND
        avg_technical_skill BETWEEN 0 AND 5 AND
        avg_customer_service BETWEEN 0 AND 5 AND
        avg_punctuality BETWEEN 0 AND 5
    )
);

-- Staff training log
CREATE TABLE IF NOT EXISTS staff_training_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    
    -- Training details
    training_date DATE NOT NULL,
    training_type VARCHAR(50) NOT NULL CHECK (training_type IN (
        'technical', 'product', 'service', 'customer_service', 'compliance', 'other'
    )),
    category VARCHAR(50) NOT NULL, -- 'cut', 'color', 'perm', 'treatment', etc.
    
    -- Duration
    hours DECIMAL(4,1) NOT NULL CHECK (hours BETWEEN 0.5 AND 24),
    
    -- Details
    topic TEXT NOT NULL,
    description TEXT,
    instructor TEXT,
    location TEXT,
    
    -- Materials
    materials_url TEXT,
    certificate_url TEXT,
    
    -- Validation
    is_mandatory BOOLEAN DEFAULT false,
    is_completed BOOLEAN DEFAULT true,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_training_log_user_date (user_id, training_date DESC),
    INDEX idx_training_log_category (salon_id, category)
);

-- Staff notifications
CREATE TABLE IF NOT EXISTS staff_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Notification details
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'commission_update', 'new_review', 'schedule_change',
        'new_booking', 'booking_cancelled', 'training_reminder',
        'announcement', 'system'
    )),
    priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    
    -- Content
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    action_url TEXT,
    data JSONB DEFAULT '{}'::jsonb,
    
    -- Status
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMPTZ,
    is_archived BOOLEAN DEFAULT false,
    archived_at TIMESTAMPTZ,
    
    -- Delivery
    push_sent BOOLEAN DEFAULT false,
    push_sent_at TIMESTAMPTZ,
    push_error TEXT,
    
    -- Expiry
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_notifications_user_unread (user_id, is_read, created_at DESC),
    INDEX idx_notifications_expires (expires_at)
);

-- =====================================================
-- AUDIT & COMPLIANCE TABLES
-- =====================================================

-- Comprehensive audit log
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Actor
    user_id UUID,
    salon_id UUID,
    ip_address INET,
    user_agent TEXT,
    session_id TEXT,
    
    -- Action
    action VARCHAR(100) NOT NULL,
    action_type VARCHAR(50) NOT NULL CHECK (action_type IN (
        'create', 'read', 'update', 'delete', 'login', 'logout', 'export', 'import'
    )),
    
    -- Target
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    resource_name TEXT,
    
    -- Data changes
    previous_data JSONB,
    new_data JSONB,
    changed_fields TEXT[],
    
    -- Context
    application VARCHAR(20) CHECK (application IN ('tablet', 'admin', 'staff')),
    
    -- Result
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_audit_user_date (user_id, created_at DESC),
    INDEX idx_audit_salon_date (salon_id, created_at DESC),
    INDEX idx_audit_action (action, created_at DESC),
    INDEX idx_audit_resource (resource_type, resource_id)
);

-- Data export log (for APPI compliance)
CREATE TABLE IF NOT EXISTS data_export_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    requested_by UUID NOT NULL REFERENCES users(id),
    
    -- Export details
    export_type VARCHAR(50) NOT NULL,
    export_format VARCHAR(20) NOT NULL CHECK (export_format IN ('csv', 'json', 'pdf', 'excel')),
    
    -- Scope
    date_from DATE,
    date_to DATE,
    resource_types TEXT[],
    record_count INTEGER,
    
    -- File info
    file_name TEXT,
    file_size_bytes INTEGER,
    file_hash TEXT,
    
    -- Purpose (for compliance)
    purpose TEXT NOT NULL,
    recipient TEXT,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN (
        'pending', 'processing', 'completed', 'failed', 'expired'
    )),
    
    -- Retention
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
    deleted_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    
    INDEX idx_export_log_salon (salon_id, created_at DESC)
);

-- =====================================================
-- ANALYTICS & REPORTING TABLES (Materialized Views)
-- =====================================================

-- Daily metrics aggregation
CREATE MATERIALIZED VIEW daily_metrics AS
SELECT 
    salon_id,
    DATE(created_at) as metric_date,
    
    -- Transaction metrics
    COUNT(DISTINCT CASE WHEN payment_status = 'completed' THEN id END) as transaction_count,
    SUM(CASE WHEN payment_status = 'completed' THEN total_amount ELSE 0 END) as revenue,
    AVG(CASE WHEN payment_status = 'completed' THEN total_amount ELSE NULL END) as average_transaction,
    
    -- Appointment metrics
    COUNT(DISTINCT appointment_id) as appointments_completed,
    
    -- Customer metrics
    COUNT(DISTINCT client_id) as unique_customers
FROM transactions
GROUP BY salon_id, DATE(created_at);

-- Create index on materialized view
CREATE INDEX idx_daily_metrics ON daily_metrics(salon_id, metric_date DESC);

-- Staff performance metrics
CREATE MATERIALIZED VIEW staff_performance_metrics AS
SELECT 
    s.id as staff_id,
    s.salon_id,
    DATE_TRUNC('month', t.created_at) as month,
    
    -- Sales metrics
    COUNT(DISTINCT t.id) as transaction_count,
    SUM(t.total_amount) as total_sales,
    AVG(t.total_amount) as average_sale,
    
    -- Service metrics
    COUNT(DISTINCT a.id) as appointments_completed,
    AVG(EXTRACT(EPOCH FROM (a.service_completed_at - a.service_started_at))/60) as avg_service_time,
    
    -- Customer metrics
    COUNT(DISTINCT t.client_id) as unique_clients,
    
    -- Review metrics
    AVG(sr.rating) as average_rating,
    COUNT(sr.id) as review_count
    
FROM staff s
LEFT JOIN transactions t ON t.staff_id = s.id AND t.payment_status = 'completed'
LEFT JOIN appointments a ON a.staff_id = s.id AND a.status = 'completed'
LEFT JOIN staff_reviews sr ON sr.staff_id = s.user_id
GROUP BY s.id, s.salon_id, DATE_TRUNC('month', t.created_at);

-- Create index
CREATE INDEX idx_staff_performance ON staff_performance_metrics(salon_id, month DESC);

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Update timestamp function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update timestamp trigger to all relevant tables
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.columns 
        WHERE column_name = 'updated_at' 
        AND table_schema = 'public'
    LOOP
        EXECUTE format('
            CREATE TRIGGER update_%s_updated_at 
            BEFORE UPDATE ON %s 
            FOR EACH ROW 
            EXECUTE FUNCTION update_updated_at_column()', t, t);
    END LOOP;
END;
$$ language 'plpgsql';

-- Auto-update client statistics
CREATE OR REPLACE FUNCTION update_client_statistics()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.payment_status = 'completed' THEN
        UPDATE clients
        SET 
            last_visit_date = NEW.transaction_date,
            total_visits = total_visits + 1,
            total_spent = total_spent + NEW.total_amount,
            average_spend = (total_spent + NEW.total_amount) / (total_visits + 1)
        WHERE id = NEW.client_id;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_client_stats_trigger
    AFTER INSERT ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_client_statistics();

-- Auto-update review statistics
CREATE OR REPLACE FUNCTION update_review_statistics()
RETURNS TRIGGER AS $$
BEGIN
    -- Recalculate staff review statistics
    INSERT INTO staff_review_stats (user_id, salon_id)
    VALUES (NEW.staff_id, NEW.salon_id)
    ON CONFLICT (user_id) DO UPDATE
    SET
        total_reviews = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id
        ),
        public_reviews = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id AND is_public = true
        ),
        average_rating = (
            SELECT AVG(rating)::DECIMAL(3,2) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id
        ),
        five_star_count = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id AND rating = 5
        ),
        four_star_count = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id AND rating = 4
        ),
        three_star_count = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id AND rating = 3
        ),
        two_star_count = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id AND rating = 2
        ),
        one_star_count = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id AND rating = 1
        ),
        last_30_days_avg = (
            SELECT AVG(rating)::DECIMAL(3,2) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id 
            AND created_at >= NOW() - INTERVAL '30 days'
        ),
        last_30_days_count = (
            SELECT COUNT(*) FROM staff_reviews 
            WHERE staff_id = NEW.staff_id 
            AND created_at >= NOW() - INTERVAL '30 days'
        ),
        last_calculated_at = NOW();
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_review_stats_trigger
    AFTER INSERT OR UPDATE ON staff_reviews
    FOR EACH ROW EXECUTE FUNCTION update_review_statistics();

-- Inventory movement tracking
CREATE OR REPLACE FUNCTION track_inventory_movement()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.current_stock != NEW.current_stock THEN
        INSERT INTO inventory_movements (
            salon_id,
            product_id,
            movement_type,
            quantity,
            stock_before,
            stock_after,
            reference_type,
            performed_by
        ) VALUES (
            NEW.salon_id,
            NEW.id,
            'adjustment',
            NEW.current_stock - OLD.current_stock,
            OLD.current_stock,
            NEW.current_stock,
            'manual',
            current_setting('app.current_user_id')::UUID
        );
        
        -- Check for low stock alert
        IF NEW.current_stock <= NEW.minimum_stock AND OLD.current_stock > NEW.minimum_stock THEN
            INSERT INTO inventory_alerts (
                salon_id,
                product_id,
                alert_type,
                current_stock,
                threshold
            ) VALUES (
                NEW.salon_id,
                NEW.id,
                CASE 
                    WHEN NEW.current_stock = 0 THEN 'out_of_stock'
                    ELSE 'low_stock'
                END,
                NEW.current_stock,
                NEW.minimum_stock
            );
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER track_inventory_trigger
    AFTER UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION track_inventory_movement();

-- Audit log function
CREATE OR REPLACE FUNCTION create_audit_log()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_log (
        user_id,
        salon_id,
        action,
        action_type,
        resource_type,
        resource_id,
        previous_data,
        new_data,
        application
    ) VALUES (
        current_setting('app.current_user_id', true)::UUID,
        current_setting('app.current_salon_id', true)::UUID,
        TG_OP,
        LOWER(TG_OP),
        TG_TABLE_NAME,
        CASE 
            WHEN TG_OP = 'DELETE' THEN OLD.id
            ELSE NEW.id
        END,
        CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END,
        current_setting('app.current_application', true)
    );
    
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$ language 'plpgsql';

-- Apply audit trigger to sensitive tables
CREATE TRIGGER audit_clients_changes
    AFTER INSERT OR UPDATE OR DELETE ON clients
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_transactions_changes
    AFTER INSERT OR UPDATE OR DELETE ON transactions
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_staff_changes
    AFTER INSERT OR UPDATE OR DELETE ON staff
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_app_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_notifications ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's salon_id
CREATE OR REPLACE FUNCTION auth.salon_id()
RETURNS UUID AS $$
    SELECT (auth.jwt() -> 'app_metadata' ->> 'salon_id')::UUID
$$ LANGUAGE sql STABLE;

-- Helper function to get current user's role
CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS TEXT AS $$
    SELECT auth.jwt() -> 'app_metadata' ->> 'role'
$$ LANGUAGE sql STABLE;

-- Universal salon isolation policy (applies to most tables)
CREATE POLICY "Salon data isolation" ON clients
    FOR ALL USING (salon_id = auth.salon_id());

CREATE POLICY "Salon data isolation" ON services
    FOR ALL USING (salon_id = auth.salon_id());

CREATE POLICY "Salon data isolation" ON products
    FOR ALL USING (salon_id = auth.salon_id());

CREATE POLICY "Salon data isolation" ON appointments
    FOR ALL USING (salon_id = auth.salon_id());

CREATE POLICY "Salon data isolation" ON transactions
    FOR ALL USING (salon_id = auth.salon_id());

-- Staff-specific policies
CREATE POLICY "Staff can view own salon members" ON staff
    FOR SELECT USING (salon_id = auth.salon_id());

CREATE POLICY "Only owners and managers can modify staff" ON staff
    FOR ALL USING (
        salon_id = auth.salon_id() AND
        auth.user_role() IN ('owner', 'manager')
    );

-- Staff app specific policies
CREATE POLICY "Staff can view own access" ON staff_app_access
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Owners can manage staff app access" ON staff_app_access
    FOR ALL USING (
        salon_id = auth.salon_id() AND
        auth.user_role() = 'owner'
    );

CREATE POLICY "Staff can view own commissions" ON commission_calculations
    FOR SELECT USING (
        user_id = auth.uid() OR
        (salon_id = auth.salon_id() AND auth.user_role() IN ('owner', 'manager'))
    );

CREATE POLICY "Staff can view own reviews" ON staff_reviews
    FOR SELECT USING (
        staff_id = auth.uid() OR
        (salon_id = auth.salon_id() AND auth.user_role() IN ('owner', 'manager'))
    );

CREATE POLICY "Staff can manage own notifications" ON staff_notifications
    FOR ALL USING (user_id = auth.uid());

-- Owner-only policies for configuration
CREATE POLICY "Only owners can modify system config" ON system_config
    FOR ALL USING (
        salon_id = auth.salon_id() AND
        auth.user_role() = 'owner'
    );

CREATE POLICY "Only owners can manage campaigns" ON campaigns
    FOR ALL USING (
        salon_id = auth.salon_id() AND
        auth.user_role() = 'owner'
    );

-- =====================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- =====================================================

-- Text search indexes for Japanese names
CREATE INDEX idx_clients_name_search ON clients 
    USING gin ((family_name || ' ' || given_name) gin_trgm_ops);

CREATE INDEX idx_clients_kana_search ON clients 
    USING gin ((family_name_kana || ' ' || given_name_kana) gin_trgm_ops);

-- Appointment lookup optimization
CREATE INDEX idx_appointments_lookup ON appointments(salon_id, appointment_date, status)
    WHERE status NOT IN ('cancelled');

-- Transaction performance
CREATE INDEX idx_transactions_daily ON transactions(salon_id, transaction_date DESC)
    WHERE payment_status = 'completed';

-- Inventory alerts
CREATE INDEX idx_inventory_alerts_active ON inventory_alerts(salon_id, is_resolved)
    WHERE is_resolved = false;

-- Commission calculation lookup
CREATE INDEX idx_commission_lookup ON commission_calculations(salon_id, year DESC, month DESC, status);

-- Notification delivery
CREATE INDEX idx_notifications_pending ON staff_notifications(user_id, is_read, created_at DESC)
    WHERE is_read = false AND expires_at > NOW();

-- =====================================================
-- INITIAL DATA SEEDING
-- =====================================================

-- Default service categories
INSERT INTO service_categories (id, salon_id, name, name_en, color_code, sort_order)
SELECT 
    uuid_generate_v4(),
    s.id,
    cat.name,
    cat.name_en,
    cat.color,
    cat.sort_order
FROM salons s
CROSS JOIN (VALUES
    ('カット', 'Cut', '#FF6B6B', 1),
    ('カラー', 'Color', '#4ECDC4', 2),
    ('パーマ', 'Perm', '#45B7D1', 3),
    ('トリートメント', 'Treatment', '#96CEB4', 4),
    ('セット', 'Styling', '#FFEAA7', 5),
    ('その他', 'Other', '#DFE6E9', 6)
) AS cat(name, name_en, color, sort_order)
ON CONFLICT DO NOTHING;

-- =====================================================
-- END OF SCHEMA
-- =====================================================

-- Refresh materialized views (run periodically)
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_metrics;
REFRESH MATERIALIZED VIEW CONCURRENTLY staff_performance_metrics;