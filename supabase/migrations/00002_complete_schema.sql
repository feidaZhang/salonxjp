-- ==============================================================================
-- SalonX Complete Database Schema
-- ==============================================================================
--
-- Complete database schema for SalonX salon management system.
-- Designed for Japanese beauty salons with multi-tenant isolation.
--
-- Design Principles:
-- - Multi-tenant architecture with RLS policies
-- - Japanese business compliance (tax, naming, addresses)
-- - Simplified from original (no over-engineering)
-- - Optimized for both Admin and POS access patterns
--
-- ==============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- ENUM TYPES
-- ==============================================================================

-- User roles
CREATE TYPE user_role AS ENUM ('owner', 'manager', 'staff');

-- Appointment status
CREATE TYPE appointment_status AS ENUM ('confirmed', 'completed', 'cancelled', 'no_show');

-- Payment methods
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'other');

-- Payment status
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'voided');

-- Inventory movement types
CREATE TYPE movement_type AS ENUM ('purchase', 'sale', 'adjustment', 'return', 'damage');

-- Notification types
CREATE TYPE notification_type AS ENUM ('appointment', 'inventory', 'system', 'promotion');

-- Setting types
CREATE TYPE setting_type AS ENUM ('business', 'pos', 'appointment', 'notification', 'other');

-- Sync status
CREATE TYPE sync_status AS ENUM ('pending', 'processing', 'completed', 'failed');

-- Commission status
CREATE TYPE commission_status AS ENUM ('pending', 'approved', 'paid');

-- ==============================================================================
-- FOUNDATION TABLES
-- ==============================================================================

-- Accounts table (subscription management root)
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_email TEXT UNIQUE NOT NULL,
  stripe_customer_id TEXT,
  current_plan TEXT CHECK (current_plan IN ('starter', 'professional')) DEFAULT 'starter',
  status TEXT CHECK (status IN ('active', 'suspended', 'cancelled')) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Salons table (tenant isolation boundary)
CREATE TABLE salons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_kana TEXT,
  phone TEXT,
  email TEXT,
  postal_code TEXT, -- Format: 〒000-0000
  prefecture TEXT,  -- 都道府県
  city TEXT,        -- 市区町村
  address_line1 TEXT, -- 番地
  address_line2 TEXT, -- 建物名・部屋番号
  business_hours JSONB DEFAULT '{}',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Users table (staff members - extends auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_kana TEXT,
  role user_role DEFAULT 'staff',
  is_active BOOLEAN DEFAULT true,
  phone TEXT,
  avatar_url TEXT,
  commission_rate DECIMAL(5,2) CHECK (commission_rate >= 0 AND commission_rate <= 100),
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- SUPPLIERS (MUST BE BEFORE PRODUCTS)
-- ==============================================================================

-- Suppliers table (vendor management)
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_kana TEXT,
  contact_person TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  payment_terms TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- SERVICE MANAGEMENT
-- ==============================================================================

-- Service categories table
CREATE TABLE service_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_kana TEXT,
  display_order INTEGER DEFAULT 0,
  color TEXT, -- Hex color for UI
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Services table (service catalog)
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  category_id UUID REFERENCES service_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  name_kana TEXT,
  description TEXT,
  price INTEGER NOT NULL CHECK (price >= 0), -- Stored in yen
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID REFERENCES auth.users(id)
);

-- ==============================================================================
-- CUSTOMER MANAGEMENT
-- ==============================================================================

-- Clients table (customer records)
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_kana TEXT,
  phone TEXT,
  email TEXT,
  birthday DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  postal_code TEXT,
  address TEXT,
  notes TEXT,
  tags TEXT[],
  is_walk_in BOOLEAN DEFAULT false,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID REFERENCES auth.users(id)
);

-- ==============================================================================
-- INVENTORY MANAGEMENT (SIMPLIFIED)
-- ==============================================================================

-- Products table (product catalog)  
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_kana TEXT,
  sku TEXT,
  barcode TEXT,
  category TEXT,
  description TEXT,
  cost_price INTEGER DEFAULT 0 CHECK (cost_price >= 0), -- Yen
  retail_price INTEGER NOT NULL CHECK (retail_price >= 0), -- Yen
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  is_trackable BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID REFERENCES auth.users(id)
);

-- ==============================================================================
-- APPOINTMENT MANAGEMENT
-- ==============================================================================

-- Appointments table (booking system)
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  status appointment_status DEFAULT 'confirmed',
  total_price INTEGER, -- Cached total
  notes TEXT,
  is_walk_in BOOLEAN DEFAULT false,
  cancelled_at TIMESTAMPTZ,
  cancelled_by UUID REFERENCES auth.users(id),
  cancellation_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  CONSTRAINT chk_appointment_times CHECK (end_time > start_time)
);

-- Appointment services table (multiple services per appointment)
CREATE TABLE appointment_services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  staff_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  price INTEGER NOT NULL CHECK (price >= 0), -- Price at time of booking
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0), -- Duration at time of booking
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- CLIENT RELATIONSHIP TABLES (NOW SAFE TO REFERENCE SERVICES & APPOINTMENTS)
-- ==============================================================================

-- Client photos table (treatment documentation)
CREATE TABLE client_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  thumbnail_url TEXT,
  caption TEXT,
  service_id UUID REFERENCES services(id),
  appointment_id UUID REFERENCES appointments(id),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id)
);

-- Client notes table (visit history)
CREATE TABLE client_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  appointment_id UUID REFERENCES appointments(id),
  note TEXT NOT NULL,
  is_private BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id)
);

-- ==============================================================================
-- INVENTORY TABLES (CONTINUED)
-- ==============================================================================

-- Inventory table (current stock levels)
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  current_stock INTEGER DEFAULT 0,
  minimum_stock INTEGER DEFAULT 0,
  maximum_stock INTEGER,
  last_restocked_at TIMESTAMPTZ,
  last_counted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT chk_stock_levels CHECK (
    current_stock >= 0 AND
    minimum_stock >= 0 AND
    (maximum_stock IS NULL OR maximum_stock >= minimum_stock)
  ),
  UNIQUE(salon_id, product_id)
);

-- Inventory movements table (audit trail)
CREATE TABLE inventory_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  movement_type movement_type NOT NULL,
  quantity INTEGER NOT NULL, -- Positive for in, negative for out
  reference_type TEXT CHECK (reference_type IN ('transaction', 'manual', 'appointment')),
  reference_id UUID,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id)
);

-- ==============================================================================
-- POINT OF SALE
-- ==============================================================================

-- Transactions table (sales records)
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id),
  appointment_id UUID REFERENCES appointments(id),
  
  -- Financial details (in yen)
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  tax_amount INTEGER DEFAULT 0 CHECK (tax_amount >= 0),
  discount_amount INTEGER DEFAULT 0 CHECK (discount_amount >= 0),
  total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
  
  -- Payment information
  payment_method payment_method DEFAULT 'cash',
  payment_status payment_status DEFAULT 'pending',
  payment_reference TEXT, -- For card payments
  
  -- Cash handling
  amount_received INTEGER CHECK (amount_received >= 0),
  change_given INTEGER CHECK (change_given >= 0),
  
  -- Staff tracking
  staff_id UUID NOT NULL REFERENCES users(id),
  processed_by UUID REFERENCES users(id), -- For manager overrides
  voided_by UUID REFERENCES users(id),
  voided_at TIMESTAMPTZ,
  void_reason TEXT,
  
  -- Additional fields
  receipt_number TEXT UNIQUE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  
  -- Business logic constraints
  CONSTRAINT chk_total_calculation CHECK (
    total_amount = subtotal + tax_amount - discount_amount
  ),
  CONSTRAINT chk_cash_payment CHECK (
    payment_method != 'cash' OR 
    (amount_received IS NOT NULL AND change_given IS NOT NULL AND amount_received >= total_amount)
  ),
  CONSTRAINT chk_void_logic CHECK (
    (voided_at IS NULL AND voided_by IS NULL AND void_reason IS NULL) OR
    (voided_at IS NOT NULL AND voided_by IS NOT NULL AND void_reason IS NOT NULL)
  )
);

-- Transaction items table (line items)
CREATE TABLE transaction_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('service', 'product')),
  item_id UUID NOT NULL, -- References services(id) or products(id)
  item_name TEXT NOT NULL, -- Snapshot at time of sale
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  discount_amount INTEGER DEFAULT 0 CHECK (discount_amount >= 0),
  total_price INTEGER NOT NULL CHECK (total_price >= 0),
  tax_rate DECIMAL(5,4) DEFAULT 0.10, -- 10% consumption tax
  staff_id UUID REFERENCES users(id), -- For services
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  CONSTRAINT chk_price_calculation CHECK (
    total_price = (unit_price * quantity) - discount_amount
  ),
  CONSTRAINT chk_service_has_staff CHECK (
    item_type != 'service' OR staff_id IS NOT NULL
  )
);

-- Cash management table (daily reconciliation)
CREATE TABLE cash_management (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  opening_balance INTEGER NOT NULL DEFAULT 0,
  closing_balance INTEGER,
  expected_balance INTEGER,
  variance INTEGER,
  cash_sales INTEGER DEFAULT 0,
  cash_payments INTEGER DEFAULT 0,
  notes TEXT,
  closed_by UUID REFERENCES auth.users(id),
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(salon_id, date)
);

-- ==============================================================================
-- STAFF MANAGEMENT
-- ==============================================================================

-- Staff schedules table
CREATE TABLE staff_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIME, -- NULL = day off
  end_time TIME,
  break_start TIME,
  break_end TIME,
  is_available BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  CONSTRAINT chk_schedule_times CHECK (
    (start_time IS NULL AND end_time IS NULL) OR
    (start_time IS NOT NULL AND end_time IS NOT NULL AND end_time > start_time)
  ),
  CONSTRAINT chk_break_times CHECK (
    (break_start IS NULL AND break_end IS NULL) OR
    (break_start IS NOT NULL AND break_end IS NOT NULL AND 
     break_start >= start_time AND break_end <= end_time AND break_end > break_start)
  ),
  UNIQUE(salon_id, staff_id, date)
);

-- Staff commissions table
CREATE TABLE staff_commissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  service_amount INTEGER DEFAULT 0,
  product_amount INTEGER DEFAULT 0,
  commission_rate DECIMAL(5,2) NOT NULL CHECK (commission_rate >= 0 AND commission_rate <= 100),
  commission_amount INTEGER NOT NULL,
  status commission_status DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(transaction_id, staff_id)
);

-- ==============================================================================
-- SETTINGS & CONFIGURATION
-- ==============================================================================

-- Salon settings table
CREATE TABLE salon_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  setting_key TEXT NOT NULL,
  setting_value JSONB NOT NULL,
  setting_type setting_type DEFAULT 'other',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(salon_id, setting_key)
);

-- Tax rates table
CREATE TABLE tax_rates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  rate DECIMAL(5,4) NOT NULL CHECK (rate >= 0 AND rate <= 1),
  is_default BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- ANALYTICS (SIMPLIFIED)
-- ==============================================================================

-- Daily summaries table (pre-calculated)
CREATE TABLE daily_summaries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_sales INTEGER DEFAULT 0,
  service_sales INTEGER DEFAULT 0,
  product_sales INTEGER DEFAULT 0,
  appointment_count INTEGER DEFAULT 0,
  completed_count INTEGER DEFAULT 0,
  cancelled_count INTEGER DEFAULT 0,
  no_show_count INTEGER DEFAULT 0,
  new_client_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(salon_id, date)
);

-- ==============================================================================
-- SYSTEM TABLES
-- ==============================================================================

-- Audit logs table (security and change tracking)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  resource_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Sync queue table (offline sync management)
CREATE TABLE sync_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  operation TEXT CHECK (operation IN ('create', 'update', 'delete')) NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  data JSONB NOT NULL,
  retry_count INTEGER DEFAULT 0,
  status sync_status DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  processed_at TIMESTAMPTZ
);

-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id), -- NULL = all users in salon
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================

-- Accounts indexes
CREATE INDEX idx_accounts_email ON accounts(owner_email);
CREATE INDEX idx_accounts_status ON accounts(status);

-- Salons indexes
CREATE INDEX idx_salons_account ON salons(account_id);

-- Users indexes
CREATE INDEX idx_users_salon ON users(salon_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(salon_id, role);
CREATE INDEX idx_users_active ON users(salon_id, is_active);

-- Clients indexes
CREATE INDEX idx_clients_salon ON clients(salon_id);
CREATE INDEX idx_clients_phone ON clients(salon_id, phone);
CREATE INDEX idx_clients_name ON clients(salon_id, name);
CREATE INDEX idx_clients_name_kana ON clients(salon_id, name_kana);

-- Services indexes
CREATE INDEX idx_services_salon ON services(salon_id);
CREATE INDEX idx_services_active ON services(salon_id, is_active);
CREATE INDEX idx_services_category ON services(salon_id, category_id);

-- Appointments indexes
CREATE INDEX idx_appointments_salon_date ON appointments(salon_id, start_time);
CREATE INDEX idx_appointments_staff_date ON appointments(staff_id, start_time);
CREATE INDEX idx_appointments_client ON appointments(client_id, start_time);
CREATE INDEX idx_appointments_status ON appointments(salon_id, status, start_time);

-- Products indexes
CREATE INDEX idx_products_salon ON products(salon_id);
CREATE INDEX idx_products_active ON products(salon_id, is_active);
CREATE INDEX idx_products_barcode ON products(salon_id, barcode);

-- Inventory indexes
CREATE INDEX idx_inventory_salon ON inventory(salon_id);
CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_stock ON inventory(salon_id, current_stock);

-- Transactions indexes
CREATE INDEX idx_transactions_salon_date ON transactions(salon_id, created_at);
CREATE INDEX idx_transactions_client ON transactions(client_id);
CREATE INDEX idx_transactions_appointment ON transactions(appointment_id);
CREATE INDEX idx_transactions_status ON transactions(salon_id, payment_status);

-- Transaction items indexes
CREATE INDEX idx_transaction_items_transaction ON transaction_items(transaction_id);
CREATE INDEX idx_transaction_items_item ON transaction_items(item_type, item_id);

-- Daily summaries indexes
CREATE INDEX idx_daily_summaries_salon_date ON daily_summaries(salon_id, date);

-- Audit logs indexes
CREATE INDEX idx_audit_logs_salon ON audit_logs(salon_id, created_at);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id, created_at);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource, resource_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE salon_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Accounts policies (account owners only)
CREATE POLICY "Account owners can manage their accounts" ON accounts
  FOR ALL USING (
    owner_email = auth.jwt() ->> 'email'
  );

-- Salons policies (account members only)
CREATE POLICY "Account members can access their salons" ON salons
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM accounts 
      WHERE accounts.id = salons.account_id 
      AND accounts.owner_email = auth.jwt() ->> 'email'
    )
    OR
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.salon_id = salons.id 
      AND users.id = auth.uid()
    )
  );

-- Generic salon isolation policy (apply to most tables)
CREATE POLICY "Salon data isolation" ON clients
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = clients.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

-- Apply same salon isolation to other tables
CREATE POLICY "Salon data isolation" ON client_photos
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = client_photos.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON client_notes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = client_notes.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON service_categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = service_categories.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON services
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = services.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON appointments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = appointments.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON appointment_services
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = appointment_services.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON products
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = products.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON inventory
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = inventory.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON inventory_movements
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = inventory_movements.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON suppliers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = suppliers.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON transactions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = transactions.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON transaction_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = transaction_items.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON cash_management
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = cash_management.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON staff_schedules
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = staff_schedules.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON staff_commissions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = staff_commissions.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON salon_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = salon_settings.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON tax_rates
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = tax_rates.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON daily_summaries
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = daily_summaries.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON audit_logs
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = audit_logs.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON sync_queue
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = sync_queue.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

CREATE POLICY "Salon data isolation" ON notifications
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = notifications.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

-- Special policies for users table
CREATE POLICY "Users can view salon users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users AS auth_user
      WHERE auth_user.salon_id = users.salon_id
      AND auth_user.id = auth.uid()
    )
  );

CREATE POLICY "Managers can manage users" ON users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users AS auth_user
      WHERE auth_user.salon_id = users.salon_id
      AND auth_user.id = auth.uid()
      AND auth_user.role IN ('owner', 'manager')
    )
  );

-- ==============================================================================
-- TRIGGERS FOR AUTOMATION
-- ==============================================================================

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply timestamp triggers to all tables with updated_at
CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_salons_updated_at BEFORE UPDATE ON salons 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_service_categories_updated_at BEFORE UPDATE ON service_categories 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON inventory 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cash_management_updated_at BEFORE UPDATE ON cash_management 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_staff_schedules_updated_at BEFORE UPDATE ON staff_schedules 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_salon_settings_updated_at BEFORE UPDATE ON salon_settings 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tax_rates_updated_at BEFORE UPDATE ON tax_rates 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update inventory on transaction
CREATE OR REPLACE FUNCTION update_inventory_on_transaction()
RETURNS TRIGGER AS $$
BEGIN
  -- Only process if transaction is completed and involves products
  IF NEW.payment_status = 'completed' AND OLD.payment_status != 'completed' THEN
    -- Update inventory for each product in transaction
    UPDATE inventory i
    SET current_stock = current_stock - ti.quantity
    FROM transaction_items ti
    WHERE ti.transaction_id = NEW.id
    AND ti.item_type = 'product'
    AND i.product_id = ti.item_id::uuid
    AND i.salon_id = NEW.salon_id;
    
    -- Create inventory movements
    INSERT INTO inventory_movements (salon_id, product_id, movement_type, quantity, reference_type, reference_id, created_by)
    SELECT 
      NEW.salon_id,
      ti.item_id::uuid,
      'sale'::movement_type,
      -ti.quantity,
      'transaction',
      NEW.id,
      NEW.created_by
    FROM transaction_items ti
    WHERE ti.transaction_id = NEW.id
    AND ti.item_type = 'product';
  END IF;
  
  -- Handle void transactions (restore inventory)
  IF NEW.payment_status = 'voided' AND OLD.payment_status = 'completed' THEN
    -- Restore inventory for each product
    UPDATE inventory i
    SET current_stock = current_stock + ti.quantity
    FROM transaction_items ti
    WHERE ti.transaction_id = NEW.id
    AND ti.item_type = 'product'
    AND i.product_id = ti.item_id::uuid
    AND i.salon_id = NEW.salon_id;
    
    -- Create inventory movements for restoration
    INSERT INTO inventory_movements (salon_id, product_id, movement_type, quantity, reference_type, reference_id, notes, created_by)
    SELECT 
      NEW.salon_id,
      ti.item_id::uuid,
      'return'::movement_type,
      ti.quantity,
      'transaction',
      NEW.id,
      'Voided transaction',
      NEW.voided_by
    FROM transaction_items ti
    WHERE ti.transaction_id = NEW.id
    AND ti.item_type = 'product';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_inventory_on_transaction_trigger
AFTER UPDATE ON transactions
FOR EACH ROW
WHEN (OLD.payment_status IS DISTINCT FROM NEW.payment_status)
EXECUTE FUNCTION update_inventory_on_transaction();

-- ==============================================================================
-- HELPER FUNCTIONS
-- ==============================================================================

-- Function to get user's salon_id (for JWT claims)
CREATE OR REPLACE FUNCTION get_user_salon_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT salon_id 
    FROM users 
    WHERE id = auth.uid() 
    AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is manager or owner
CREATE OR REPLACE FUNCTION is_manager_or_owner()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM users 
    WHERE id = auth.uid() 
    AND role IN ('manager', 'owner')
    AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate receipt number
CREATE OR REPLACE FUNCTION generate_receipt_number(salon_id UUID)
RETURNS TEXT AS $$
DECLARE
  salon_code TEXT;
  date_code TEXT;
  sequence_num INTEGER;
  receipt_num TEXT;
BEGIN
  -- Get first 4 chars of salon_id
  salon_code := SUBSTRING(salon_id::TEXT, 1, 4);
  
  -- Get date code (YYYYMMDD)
  date_code := TO_CHAR(NOW(), 'YYYYMMDD');
  
  -- Get next sequence number for today
  SELECT COUNT(*) + 1 INTO sequence_num
  FROM transactions
  WHERE transactions.salon_id = generate_receipt_number.salon_id
  AND DATE(created_at) = CURRENT_DATE;
  
  -- Format: SALON-YYYYMMDD-0001
  receipt_num := UPPER(salon_code) || '-' || date_code || '-' || LPAD(sequence_num::TEXT, 4, '0');
  
  RETURN receipt_num;
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- GRANT PERMISSIONS
-- ==============================================================================

-- Grant permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- ==============================================================================
-- INITIAL DATA
-- ==============================================================================

-- Insert default tax rate for each salon (handled by application on salon creation)

-- ==============================================================================
-- VALIDATION
-- ==============================================================================

-- Validate schema deployment
DO $$
DECLARE
  table_count INTEGER;
  policy_count INTEGER;
BEGIN
  -- Count tables
  SELECT COUNT(*) INTO table_count
  FROM information_schema.tables
  WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
  AND table_name NOT LIKE 'pg_%';
  
  -- Count RLS policies
  SELECT COUNT(*) INTO policy_count
  FROM pg_policy p
  JOIN pg_class c ON p.polrelid = c.oid
  WHERE c.relnamespace = 'public'::regnamespace;
  
  -- Validation
  IF table_count < 25 THEN
    RAISE EXCEPTION 'Schema deployment incomplete: Expected 25+ tables, found %', table_count;
  END IF;
  
  IF policy_count < 20 THEN
    RAISE EXCEPTION 'RLS policies incomplete: Expected 20+ policies, found %', policy_count;
  END IF;
  
  RAISE NOTICE '✅ SalonX Complete Schema Deployed Successfully';
  RAISE NOTICE '📊 Tables: %, RLS Policies: %', table_count, policy_count;
END;
$$;

-- ==============================================================================
-- DOCUMENTATION
-- ==============================================================================

COMMENT ON SCHEMA public IS 'SalonX salon management system - Multi-tenant architecture for Japanese beauty salons';

COMMENT ON TABLE accounts IS 'Subscription accounts for salon owners - billing root';
COMMENT ON TABLE salons IS 'Individual salon instances - tenant isolation boundary';
COMMENT ON TABLE users IS 'Staff members within salons - extends Supabase auth';
COMMENT ON TABLE clients IS 'Salon customers - お客様 (never 顧客)';
COMMENT ON TABLE services IS 'Services offered by salons - pricing in yen';
COMMENT ON TABLE appointments IS 'Scheduled appointments - core booking system';
COMMENT ON TABLE products IS 'Retail and professional products';
COMMENT ON TABLE inventory IS 'Current stock levels with min/max thresholds';
COMMENT ON TABLE transactions IS 'Point of sale transactions - cash-first design';
COMMENT ON TABLE transaction_items IS 'Line items for each transaction';

-- ==============================================================================
-- END OF SCHEMA
-- ==============================================================================