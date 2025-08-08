-- SalonX POS Database Schema for Supabase
-- Multi-tenant salon management system with Japanese business practices

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Salon profiles table
CREATE TABLE IF NOT EXISTS salon_profiles (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone_number TEXT,
  address TEXT,
  postal_code TEXT,
  website TEXT,
  business_hours JSONB DEFAULT '{}',
  services_offered TEXT[],
  staff_count INTEGER DEFAULT 1,
  subscription_plan TEXT DEFAULT 'basic',
  subscription_status TEXT DEFAULT 'active',
  owner_id TEXT NOT NULL REFERENCES auth.users(id),
  settings JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User profiles table for additional user data
CREATE TABLE IF NOT EXISTS user_profiles (
  id TEXT PRIMARY KEY REFERENCES auth.users(id),
  salon_id TEXT REFERENCES salon_profiles(id),
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Staff members table
CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  employee_id TEXT NOT NULL,
  family_name TEXT NOT NULL,
  given_name TEXT NOT NULL,
  family_name_furigana TEXT NOT NULL,
  given_name_furigana TEXT NOT NULL,
  display_name TEXT NOT NULL,
  phone_number TEXT,
  email TEXT,
  birth_date DATE,
  gender TEXT,
  address TEXT,
  postal_code TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  position TEXT NOT NULL,
  department TEXT NOT NULL,
  employment_status TEXT NOT NULL,
  staff_level TEXT DEFAULT 'junior',
  hire_date DATE NOT NULL,
  hourly_rate DECIMAL(10,2),
  monthly_salary DECIMAL(10,2),
  commission_rate DECIMAL(5,4) DEFAULT 0.0,
  skills TEXT[],
  available_services TEXT[],
  photo_url TEXT,
  bio TEXT,
  work_status TEXT DEFAULT 'active',
  login_pin TEXT, -- encrypted
  permissions JSONB DEFAULT '{}',
  preferred_language TEXT DEFAULT 'ja',
  notification_settings JSONB DEFAULT '{}',
  performance_notes TEXT,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  
  UNIQUE(salon_id, employee_id),
  CONSTRAINT valid_gender CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  CONSTRAINT valid_employment_status CHECK (employment_status IN ('full_time', 'part_time', 'contract', 'intern')),
  CONSTRAINT valid_staff_level CHECK (staff_level IN ('junior', 'senior', 'manager', 'owner')),
  CONSTRAINT valid_work_status CHECK (work_status IN ('active', 'inactive', 'on_leave', 'terminated'))
);

-- Service categories table
CREATE TABLE IF NOT EXISTS service_categories (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  name TEXT NOT NULL,
  name_en TEXT,
  description TEXT,
  color_code TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_status CHECK (status IN ('active', 'inactive'))
);

-- Services table
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  category_id TEXT NOT NULL REFERENCES service_categories(id),
  name TEXT NOT NULL,
  name_en TEXT,
  description TEXT,
  duration_minutes INTEGER NOT NULL,
  base_price DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'active',
  color_code TEXT,
  sort_order INTEGER DEFAULT 0,
  skill_level INTEGER DEFAULT 1,
  buffer_time_minutes INTEGER DEFAULT 0,
  online_booking_enabled BOOLEAN DEFAULT true,
  requires_consultation BOOLEAN DEFAULT false,
  age_restrictions TEXT,
  gender_restrictions TEXT DEFAULT 'any',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_status CHECK (status IN ('active', 'inactive')),
  CONSTRAINT valid_skill_level CHECK (skill_level BETWEEN 1 AND 5),
  CONSTRAINT valid_gender_restrictions CHECK (gender_restrictions IN ('any', 'female', 'male'))
);

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  family_name TEXT NOT NULL,
  given_name TEXT NOT NULL,
  family_name_furigana TEXT NOT NULL,
  given_name_furigana TEXT NOT NULL,
  phone_number TEXT,
  email TEXT,
  birth_date DATE,
  gender TEXT,
  address TEXT,
  postal_code TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  notes TEXT,
  allergies TEXT,
  preferred_contact TEXT,
  line_id TEXT,
  tags TEXT[],
  total_visits INTEGER DEFAULT 0,
  total_spent DECIMAL(10,2) DEFAULT 0.0,
  last_visit_at TIMESTAMPTZ,
  status TEXT DEFAULT 'active',
  marketing_opt_in BOOLEAN DEFAULT true,
  data_processing_consent BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  
  CONSTRAINT valid_gender CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  CONSTRAINT valid_preferred_contact CHECK (preferred_contact IN ('phone', 'email', 'line')),
  CONSTRAINT valid_status CHECK (status IN ('active', 'inactive', 'blocked'))
);

-- Client notes table
CREATE TABLE IF NOT EXISTS client_notes (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  client_id TEXT NOT NULL REFERENCES clients(id),
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  staff_id TEXT NOT NULL REFERENCES staff(id),
  content TEXT NOT NULL,
  note_type TEXT DEFAULT 'service',
  privacy_level TEXT DEFAULT 'private',
  appointment_id TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_note_type CHECK (note_type IN ('service', 'consultation', 'complaint', 'compliment')),
  CONSTRAINT valid_privacy_level CHECK (privacy_level IN ('private', 'shared'))
);

-- Client photos table
CREATE TABLE IF NOT EXISTS client_photos (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  client_id TEXT NOT NULL REFERENCES clients(id),
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  staff_id TEXT NOT NULL REFERENCES staff(id),
  photo_url TEXT NOT NULL,
  thumbnail_url TEXT,
  photo_type TEXT NOT NULL,
  appointment_id TEXT,
  description TEXT,
  tags TEXT[],
  client_consent BOOLEAN DEFAULT false,
  marketing_consent BOOLEAN DEFAULT false,
  file_size_bytes INTEGER,
  dimensions JSONB, -- {width, height}
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  
  CONSTRAINT valid_photo_type CHECK (photo_type IN ('before', 'after', 'during', 'consultation'))
);

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  client_id TEXT NOT NULL REFERENCES clients(id),
  staff_id TEXT NOT NULL REFERENCES staff(id),
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL,
  status TEXT DEFAULT 'scheduled',
  appointment_type TEXT DEFAULT 'regular',
  client_notes TEXT,
  staff_notes TEXT,
  confirmation_method TEXT,
  confirmed_at TIMESTAMPTZ,
  confirmed_by TEXT,
  reminder_sent_at TIMESTAMPTZ,
  actual_start_at TIMESTAMPTZ,
  actual_end_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  cancelled_by TEXT,
  total_price DECIMAL(10,2) DEFAULT 0.0,
  payment_status TEXT DEFAULT 'pending',
  recurring_id TEXT,
  special_requirements TEXT,
  transportation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  
  CONSTRAINT valid_status CHECK (status IN ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show')),
  CONSTRAINT valid_appointment_type CHECK (appointment_type IN ('regular', 'walk_in', 'consultation')),
  CONSTRAINT valid_confirmation_method CHECK (confirmation_method IN ('phone', 'email', 'line', 'in_person')),
  CONSTRAINT valid_payment_status CHECK (payment_status IN ('pending', 'partial', 'completed'))
);

-- Appointment services table
CREATE TABLE IF NOT EXISTS appointment_services (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  appointment_id TEXT NOT NULL REFERENCES appointments(id),
  service_id TEXT NOT NULL REFERENCES services(id),
  staff_id TEXT NOT NULL REFERENCES staff(id),
  duration_minutes INTEGER NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  discount DECIMAL(10,2) DEFAULT 0.0,
  notes TEXT,
  status TEXT DEFAULT 'pending',
  sort_order INTEGER DEFAULT 0,
  products_used TEXT[],
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_status CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled'))
);

-- Suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  name TEXT NOT NULL,
  contact_person TEXT,
  phone_number TEXT,
  email TEXT,
  address TEXT,
  postal_code TEXT,
  payment_terms INTEGER DEFAULT 30,
  discount_rate DECIMAL(5,4) DEFAULT 0.0,
  status TEXT DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_status CHECK (status IN ('active', 'inactive'))
);

-- Inventory table
CREATE TABLE IF NOT EXISTS inventory (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  name TEXT NOT NULL,
  name_en TEXT,
  description TEXT,
  category TEXT NOT NULL,
  brand TEXT,
  jan_code TEXT, -- Japanese Article Number
  sku TEXT,
  current_stock INTEGER DEFAULT 0,
  min_stock_level INTEGER DEFAULT 5,
  max_stock_level INTEGER,
  unit TEXT DEFAULT 'piece',
  cost_price DECIMAL(10,2) NOT NULL,
  selling_price DECIMAL(10,2) NOT NULL,
  location TEXT,
  supplier TEXT,
  status TEXT DEFAULT 'active',
  is_taxable BOOLEAN DEFAULT true,
  tax_rate DECIMAL(5,4) DEFAULT 0.10,
  expiry_date DATE,
  batch_number TEXT,
  weight DECIMAL(8,2),
  dimensions JSONB, -- {length, width, height}
  image_urls TEXT[],
  notes TEXT,
  last_counted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  
  CONSTRAINT valid_status CHECK (status IN ('active', 'inactive', 'discontinued'))
);

-- Inventory movements table
CREATE TABLE IF NOT EXISTS inventory_movements (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  product_id TEXT NOT NULL REFERENCES inventory(id),
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  movement_type TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  stock_before INTEGER NOT NULL,
  stock_after INTEGER NOT NULL,
  unit_cost DECIMAL(10,2),
  total_value DECIMAL(10,2),
  appointment_id TEXT REFERENCES appointments(id),
  transaction_id TEXT, -- Reference to POS transaction
  staff_id TEXT NOT NULL REFERENCES staff(id),
  reason TEXT,
  notes TEXT,
  batch_number TEXT,
  supplier TEXT,
  invoice_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_movement_type CHECK (movement_type IN ('IN', 'OUT', 'TRANSFER', 'ADJUSTMENT', 'WASTE'))
);

-- Purchase orders table
CREATE TABLE IF NOT EXISTS purchase_orders (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  supplier_id TEXT NOT NULL REFERENCES suppliers(id),
  order_number TEXT NOT NULL,
  status TEXT DEFAULT 'draft',
  order_date DATE NOT NULL,
  expected_delivery_date DATE,
  actual_delivery_date DATE,
  subtotal DECIMAL(10,2) DEFAULT 0.0,
  tax_amount DECIMAL(10,2) DEFAULT 0.0,
  total_amount DECIMAL(10,2) DEFAULT 0.0,
  created_by TEXT NOT NULL REFERENCES staff(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_status CHECK (status IN ('draft', 'sent', 'confirmed', 'delivered', 'cancelled'))
);

-- Purchase order items table
CREATE TABLE IF NOT EXISTS purchase_order_items (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  purchase_order_id TEXT NOT NULL REFERENCES purchase_orders(id),
  product_id TEXT NOT NULL REFERENCES inventory(id),
  quantity INTEGER NOT NULL,
  unit_cost DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(10,2) NOT NULL,
  quantity_received INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- POS transactions table
CREATE TABLE IF NOT EXISTS pos_transactions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  transaction_number TEXT NOT NULL,
  client_id TEXT REFERENCES clients(id),
  appointment_id TEXT REFERENCES appointments(id),
  staff_id TEXT NOT NULL REFERENCES staff(id),
  transaction_type TEXT DEFAULT 'mixed',
  status TEXT DEFAULT 'in_progress',
  subtotal DECIMAL(10,2) DEFAULT 0.0,
  discount_amount DECIMAL(10,2) DEFAULT 0.0,
  tax_amount DECIMAL(10,2) DEFAULT 0.0,
  total_amount DECIMAL(10,2) DEFAULT 0.0,
  tendered_amount DECIMAL(10,2),
  change_amount DECIMAL(10,2) DEFAULT 0.0,
  payment_method TEXT NOT NULL,
  payment_status TEXT DEFAULT 'pending',
  receipt_number TEXT,
  customer_notes TEXT,
  internal_notes TEXT,
  refund_reason TEXT,
  original_transaction_id TEXT,
  tips_amount DECIMAL(10,2) DEFAULT 0.0,
  points_earned INTEGER DEFAULT 0,
  points_redeemed INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  transaction_date DATE NOT NULL,
  
  CONSTRAINT valid_transaction_type CHECK (transaction_type IN ('service', 'retail', 'mixed')),
  CONSTRAINT valid_status CHECK (status IN ('in_progress', 'completed', 'cancelled', 'refunded')),
  CONSTRAINT valid_payment_method CHECK (payment_method IN ('cash', 'card', 'mobile_pay', 'mixed')),
  CONSTRAINT valid_payment_status CHECK (payment_status IN ('pending', 'completed', 'failed'))
);

-- POS transaction items table
CREATE TABLE IF NOT EXISTS pos_transaction_items (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  transaction_id TEXT NOT NULL REFERENCES pos_transactions(id),
  item_type TEXT NOT NULL,
  service_id TEXT REFERENCES services(id),
  product_id TEXT REFERENCES inventory(id),
  staff_id TEXT REFERENCES staff(id),
  item_name TEXT NOT NULL,
  category TEXT,
  quantity INTEGER DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  unit_discount DECIMAL(10,2) DEFAULT 0.0,
  line_subtotal DECIMAL(10,2) NOT NULL,
  tax_rate DECIMAL(5,4) DEFAULT 0.10,
  line_tax DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(10,2) NOT NULL,
  commission_rate DECIMAL(5,4) DEFAULT 0.0,
  commission_amount DECIMAL(10,2) DEFAULT 0.0,
  service_duration INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_item_type CHECK (item_type IN ('service', 'product'))
);

-- Payment details table
CREATE TABLE IF NOT EXISTS payment_details (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  transaction_id TEXT NOT NULL REFERENCES pos_transactions(id),
  payment_method TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  card_last4 TEXT,
  card_type TEXT,
  authorization_code TEXT,
  processor_transaction_id TEXT,
  status TEXT DEFAULT 'pending',
  mobile_pay_type TEXT,
  points_account_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_payment_method CHECK (payment_method IN ('cash', 'credit_card', 'debit_card', 'mobile_pay', 'points')),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'approved', 'declined', 'cancelled'))
);

-- Cash drawer operations table
CREATE TABLE IF NOT EXISTS cash_drawer_operations (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  staff_id TEXT NOT NULL REFERENCES staff(id),
  operation_type TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  balance_before DECIMAL(10,2) NOT NULL,
  balance_after DECIMAL(10,2) NOT NULL,
  transaction_id TEXT REFERENCES pos_transactions(id),
  reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_operation_type CHECK (operation_type IN ('open', 'close', 'add', 'remove', 'sale', 'refund'))
);

-- End of day reconciliations table
CREATE TABLE IF NOT EXISTS end_of_day_reconciliations (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  staff_id TEXT NOT NULL REFERENCES staff(id),
  reconciliation_date DATE NOT NULL,
  expected_cash_amount DECIMAL(10,2) NOT NULL,
  actual_cash_amount DECIMAL(10,2) NOT NULL,
  cash_variance DECIMAL(10,2) NOT NULL,
  total_card_payments DECIMAL(10,2) NOT NULL,
  total_mobile_payments DECIMAL(10,2) NOT NULL,
  total_transactions INTEGER NOT NULL,
  total_sales DECIMAL(10,2) NOT NULL,
  total_refunds DECIMAL(10,2) NOT NULL,
  net_sales DECIMAL(10,2) NOT NULL,
  total_tax DECIMAL(10,2) NOT NULL,
  total_tips DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'in_progress',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  
  CONSTRAINT valid_status CHECK (status IN ('in_progress', 'completed', 'reviewed'))
);

-- Staff schedules table
CREATE TABLE IF NOT EXISTS staff_schedules (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  staff_id TEXT NOT NULL REFERENCES staff(id),
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  schedule_date DATE NOT NULL,
  day_of_week INTEGER NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  break_start_time TIMESTAMPTZ,
  break_end_time TIMESTAMPTZ,
  is_available BOOLEAN DEFAULT true,
  status TEXT DEFAULT 'scheduled',
  schedule_type TEXT DEFAULT 'regular',
  location TEXT,
  notes TEXT,
  overtime_hours DECIMAL(5,2) DEFAULT 0.0,
  actual_start_time TIMESTAMPTZ,
  actual_end_time TIMESTAMPTZ,
  late_minutes INTEGER DEFAULT 0,
  created_by TEXT NOT NULL REFERENCES staff(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_day_of_week CHECK (day_of_week BETWEEN 0 AND 6),
  CONSTRAINT valid_status CHECK (status IN ('scheduled', 'confirmed', 'cancelled', 'completed')),
  CONSTRAINT valid_schedule_type CHECK (schedule_type IN ('regular', 'overtime', 'holiday', 'training'))
);

-- Staff time entries table
CREATE TABLE IF NOT EXISTS staff_time_entries (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  staff_id TEXT NOT NULL REFERENCES staff(id),
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  entry_type TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  entry_method TEXT NOT NULL,
  location TEXT,
  ip_address TEXT,
  device_id TEXT,
  notes TEXT,
  gps_coordinates TEXT,
  photo_url TEXT,
  approved_by TEXT REFERENCES staff(id),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_entry_type CHECK (entry_type IN ('clock_in', 'clock_out', 'break_start', 'break_end')),
  CONSTRAINT valid_entry_method CHECK (entry_method IN ('manual', 'pin', 'biometric', 'nfc'))
);

-- Staff performances table
CREATE TABLE IF NOT EXISTS staff_performances (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  staff_id TEXT NOT NULL REFERENCES staff(id),
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  period TEXT NOT NULL, -- Format: YYYY-MM
  appointments_completed INTEGER DEFAULT 0,
  clients_served INTEGER DEFAULT 0,
  service_revenue DECIMAL(10,2) DEFAULT 0.0,
  product_sales DECIMAL(10,2) DEFAULT 0.0,
  commission_earned DECIMAL(10,2) DEFAULT 0.0,
  tips_received DECIMAL(10,2) DEFAULT 0.0,
  hours_worked DECIMAL(8,2) DEFAULT 0.0,
  overtime_hours DECIMAL(8,2) DEFAULT 0.0,
  no_show_appointments INTEGER DEFAULT 0,
  cancelled_appointments INTEGER DEFAULT 0,
  average_rating DECIMAL(3,2),
  retention_rate DECIMAL(5,4) DEFAULT 0.0,
  upsell_rate DECIMAL(5,4) DEFAULT 0.0,
  goals_achieved INTEGER DEFAULT 0,
  total_goals INTEGER DEFAULT 0,
  notes TEXT,
  manager_feedback TEXT,
  self_evaluation TEXT,
  performance_score DECIMAL(5,2),
  salon_ranking INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sync operations table for offline-first sync
CREATE TABLE IF NOT EXISTS sync_operations (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  operation_type TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  data_snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_attempt_at TIMESTAMPTZ,
  retry_count INTEGER DEFAULT 0,
  last_error TEXT,
  status TEXT DEFAULT 'PENDING',
  priority INTEGER DEFAULT 0,
  needs_review BOOLEAN DEFAULT false,
  
  CONSTRAINT valid_operation_type CHECK (operation_type IN ('CREATE', 'UPDATE', 'DELETE')),
  CONSTRAINT valid_status CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED'))
);

-- Sync conflicts table
CREATE TABLE IF NOT EXISTS sync_conflicts (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  sync_operation_id TEXT NOT NULL REFERENCES sync_operations(id),
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  local_data JSONB NOT NULL,
  remote_data JSONB NOT NULL,
  conflict_type TEXT NOT NULL,
  resolution_strategy TEXT NOT NULL,
  resolved_data JSONB,
  detected_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  auto_resolved BOOLEAN DEFAULT false,
  resolved_by TEXT REFERENCES staff(id),
  resolution_notes TEXT,
  
  CONSTRAINT valid_conflict_type CHECK (conflict_type IN ('UPDATE_UPDATE', 'UPDATE_DELETE', 'DELETE_UPDATE')),
  CONSTRAINT valid_resolution_strategy CHECK (resolution_strategy IN ('LAST_WRITE_WINS', 'MANUAL_REVIEW', 'FIELD_LEVEL_MERGE'))
);

-- Sync metadata table
CREATE TABLE IF NOT EXISTS sync_metadata (
  key TEXT NOT NULL,
  salon_id TEXT NOT NULL REFERENCES salon_profiles(id),
  table_name TEXT,
  value TEXT NOT NULL,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  PRIMARY KEY (key, salon_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_staff_salon_id ON staff(salon_id);
CREATE INDEX IF NOT EXISTS idx_staff_employee_id ON staff(salon_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_clients_salon_id ON clients(salon_id);
CREATE INDEX IF NOT EXISTS idx_appointments_salon_date ON appointments(salon_id, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_appointments_staff_date ON appointments(staff_id, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_inventory_salon_id ON inventory(salon_id);
CREATE INDEX IF NOT EXISTS idx_pos_transactions_salon_date ON pos_transactions(salon_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_sync_operations_status ON sync_operations(salon_id, status, priority DESC, created_at);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_salon_profiles_updated_at BEFORE UPDATE ON salon_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON staff
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create Japanese cultural compliance check function
CREATE OR REPLACE FUNCTION check_cultural_compliance()
RETURNS TRIGGER AS $$
DECLARE
  forbidden_terms TEXT[] := ARRAY['顧客', 'customer', 'user', 'client'];
  term TEXT;
  field_value TEXT;
BEGIN
  -- Check various text fields for forbidden terms
  FOR term IN SELECT unnest(forbidden_terms) LOOP
    -- Check notes fields
    IF NEW.notes IS NOT NULL AND lower(NEW.notes) LIKE '%' || lower(term) || '%' THEN
      RAISE EXCEPTION 'Cultural compliance violation: Use お客様 instead of %', term;
    END IF;
    
    -- Check content fields (for client_notes)
    IF TG_TABLE_NAME = 'client_notes' AND NEW.content IS NOT NULL AND lower(NEW.content) LIKE '%' || lower(term) || '%' THEN
      RAISE EXCEPTION 'Cultural compliance violation: Use お客様 instead of %', term;
    END IF;
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply cultural compliance triggers
CREATE TRIGGER cultural_compliance_check BEFORE INSERT OR UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION check_cultural_compliance();

CREATE TRIGGER cultural_compliance_check BEFORE INSERT OR UPDATE ON client_notes
  FOR EACH ROW EXECUTE FUNCTION check_cultural_compliance();

-- Create function to generate transaction numbers
CREATE OR REPLACE FUNCTION generate_transaction_number()
RETURNS TEXT AS $$
DECLARE
  date_part TEXT;
  time_part TEXT;
BEGIN
  date_part := to_char(NOW(), 'YYYYMMDD');
  time_part := LPAD(extract(epoch from NOW())::bigint::text, 10, '0');
  RETURN 'TXN' || date_part || substring(time_part from 7);
END;
$$ LANGUAGE plpgsql;

-- Create function to generate receipt numbers
CREATE OR REPLACE FUNCTION generate_receipt_number()
RETURNS TEXT AS $$
DECLARE
  date_part TEXT;
  time_part TEXT;
BEGIN
  date_part := to_char(NOW(), 'YYMMDD');
  time_part := LPAD(extract(epoch from NOW())::bigint::text, 10, '0');
  RETURN 'R' || date_part || substring(time_part from 7);
END;
$$ LANGUAGE plpgsql;

-- Insert default service categories for new salons
INSERT INTO service_categories (name, name_en, color_code, sort_order, salon_id) VALUES
('カット', 'Cut', '#FF7F50', 1, 'default') ON CONFLICT DO NOTHING;

-- Add comments for documentation
COMMENT ON TABLE salon_profiles IS 'Multi-tenant salon profiles with subscription management';
COMMENT ON TABLE staff IS 'Staff members with Japanese naming conventions and cultural compliance';
COMMENT ON TABLE clients IS 'Clients with proper Japanese honorifics and cultural compliance';
COMMENT ON TABLE appointments IS 'Appointment scheduling with Japanese business practices';
COMMENT ON TABLE pos_transactions IS 'Point of sale transactions with 10% consumption tax calculation';
COMMENT ON TABLE inventory IS 'Inventory management with JAN code support for Japanese products';
COMMENT ON TABLE sync_operations IS 'Offline-first sync operations with conflict resolution';

-- Grant basic permissions (RLS policies will handle the rest)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;