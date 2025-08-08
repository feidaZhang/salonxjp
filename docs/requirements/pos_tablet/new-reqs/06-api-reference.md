# SalonX API & Database Reference
## Supabase Schema and RLS Policies

---

## Database Schema

### Core Tables

#### 1. Salons Table
```sql
CREATE TABLE salons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_kana TEXT,
  phone TEXT,
  email TEXT,
  postal_code TEXT,
  address TEXT,
  business_hours JSONB DEFAULT '{"mon":{"open":"09:00","close":"19:00"}}',
  settings JSONB DEFAULT '{}',
  subscription_tier TEXT DEFAULT 'basic',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_salons_active ON salons(is_active);
```

#### 2. Users Table (Staff)
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_kana TEXT,
  role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'stylist', 'receptionist')),
  phone TEXT,
  line_id TEXT,
  employee_number TEXT,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  working_hours JSONB,
  commission_rate DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_salon ON users(salon_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);
```

#### 3. Customers Table
```sql
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_kana TEXT,
  phone TEXT,
  email TEXT,
  line_id TEXT,
  birthday DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', null)),
  postal_code TEXT,
  address TEXT,
  occupation TEXT,
  
  -- Preferences
  hair_type TEXT,
  scalp_condition TEXT,
  allergies TEXT[],
  preferred_staff_id UUID REFERENCES users(id),
  notes TEXT,
  
  -- Stats (denormalized for performance)
  first_visit_date DATE,
  last_visit_date DATE,
  total_visits INTEGER DEFAULT 0,
  total_spent INTEGER DEFAULT 0,
  no_show_count INTEGER DEFAULT 0,
  
  -- Category
  category TEXT DEFAULT 'new' CHECK (category IN ('new', 'regular', 'vip', 'inactive', 'blacklist')),
  tags TEXT[],
  
  -- Consent
  marketing_consent BOOLEAN DEFAULT false,
  photo_consent BOOLEAN DEFAULT false,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_customers_salon ON customers(salon_id);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_customers_category ON customers(category);
```

#### 4. Services Table
```sql
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('cut', 'color', 'perm', 'treatment', 'other')),
  name TEXT NOT NULL,
  name_kana TEXT,
  description TEXT,
  duration_minutes INTEGER NOT NULL,
  price INTEGER NOT NULL,
  tax_rate DECIMAL(3,2) DEFAULT 0.10,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_services_salon ON services(salon_id);
CREATE INDEX idx_services_category ON services(category);
CREATE INDEX idx_services_active ON services(is_active);
```

#### 5. Appointments Table
```sql
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  staff_id UUID NOT NULL REFERENCES users(id),
  
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  
  status TEXT DEFAULT 'confirmed' CHECK (status IN (
    'confirmed', 'pending', 'in_progress', 'completed', 'cancelled', 'no_show'
  )),
  
  notes TEXT,
  is_walk_in BOOLEAN DEFAULT false,
  
  -- Denormalized for performance
  customer_name TEXT,
  total_price INTEGER,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  
  -- Constraints
  CONSTRAINT valid_time_range CHECK (end_time > start_time)
);

-- Indexes
CREATE INDEX idx_appointments_salon ON appointments(salon_id);
CREATE INDEX idx_appointments_staff ON appointments(staff_id);
CREATE INDEX idx_appointments_customer ON appointments(customer_id);
CREATE INDEX idx_appointments_date ON appointments(salon_id, start_time);
CREATE INDEX idx_appointments_status ON appointments(status);
```

#### 6. Appointment Services Junction Table
```sql
CREATE TABLE appointment_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id),
  staff_id UUID REFERENCES users(id),
  price INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  
  UNIQUE(appointment_id, service_id)
);

-- Indexes
CREATE INDEX idx_appointment_services_appointment ON appointment_services(appointment_id);
```

#### 7. Transactions Table
```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  staff_id UUID REFERENCES users(id),
  
  -- Amounts (in yen)
  subtotal INTEGER NOT NULL,
  discount_amount INTEGER DEFAULT 0,
  tax_amount INTEGER NOT NULL,
  total_amount INTEGER NOT NULL,
  
  -- Payment
  payment_method TEXT NOT NULL CHECK (payment_method IN (
    'cash', 'card', 'ic_card', 'qr_code', 'points', 'gift_card'
  )),
  payment_status TEXT DEFAULT 'completed' CHECK (payment_status IN (
    'pending', 'completed', 'failed', 'refunded', 'partial_refund'
  )),
  
  -- Cash specific
  received_amount INTEGER,
  change_amount INTEGER,
  
  -- Receipt
  receipt_number TEXT UNIQUE,
  receipt_printed BOOLEAN DEFAULT false,
  
  -- Metadata
  notes TEXT,
  voided BOOLEAN DEFAULT false,
  void_reason TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_transactions_salon ON transactions(salon_id);
CREATE INDEX idx_transactions_date ON transactions(salon_id, created_at);
CREATE INDEX idx_transactions_customer ON transactions(customer_id);
CREATE INDEX idx_transactions_staff ON transactions(staff_id);
```

#### 8. Customer Photos Table
```sql
CREATE TABLE customer_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  type TEXT CHECK (type IN ('before', 'after', 'reference', 'style')),
  notes TEXT,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_customer_photos_customer ON customer_photos(customer_id);
CREATE INDEX idx_customer_photos_appointment ON customer_photos(appointment_id);
```

#### 9. Customer Notes Table
```sql
CREATE TABLE customer_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  category TEXT CHECK (category IN (
    'consultation', 'treatment', 'followup', 'complaint', 'special'
  )),
  is_private BOOLEAN DEFAULT false,
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_customer_notes_customer ON customer_notes(customer_id);
CREATE INDEX idx_customer_notes_author ON customer_notes(author_id);
```

#### 10. Transaction Discounts Table
```sql
CREATE TABLE transaction_discounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES transaction_items(id) ON DELETE CASCADE,
  discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value DECIMAL(10,2) NOT NULL CHECK (discount_value >= 0),
  discount_amount DECIMAL(10,2) NOT NULL CHECK (discount_amount >= 0),
  applied_by UUID NOT NULL REFERENCES users(id),
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  reason TEXT, -- Optional: for future tracking
  
  CONSTRAINT valid_percentage CHECK (
    discount_type != 'percentage' OR discount_value <= 100
  )
);

-- Indexes for reporting
CREATE INDEX idx_discounts_transaction ON transaction_discounts(transaction_id);
CREATE INDEX idx_discounts_staff ON transaction_discounts(applied_by);
CREATE INDEX idx_discounts_date ON transaction_discounts(applied_at);
CREATE INDEX idx_discounts_type ON transaction_discounts(discount_type);
```

#### 11. Transaction Items (Updated with Discount Support)
```sql
-- Update transaction_items table to support discounts
ALTER TABLE transaction_items 
  ADD COLUMN original_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  ADD COLUMN discount_amount DECIMAL(10,2) DEFAULT 0,
  ADD COLUMN final_price DECIMAL(10,2) NOT NULL DEFAULT 0;

-- Add constraint to ensure final_price is calculated correctly
ALTER TABLE transaction_items
  ADD CONSTRAINT check_final_price CHECK (
    final_price = (original_price - discount_amount) * quantity
  );
```

---

## Row Level Security (RLS) Policies

### Multi-tenant Isolation Pattern

```sql
-- Enable RLS on all tables
ALTER TABLE salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_discounts ENABLE ROW LEVEL SECURITY;
```

### User Authentication & JWT Claims

```sql
-- Function to get current user's salon_id
CREATE OR REPLACE FUNCTION auth.salon_id() 
RETURNS UUID AS $$
  SELECT salon_id FROM users WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER;

-- Function to get current user's role
CREATE OR REPLACE FUNCTION auth.user_role() 
RETURNS TEXT AS $$
  SELECT role FROM users WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER;
```

### RLS Policies by Role

#### Owner Policies
```sql
-- Owners can see and modify everything in their salon
CREATE POLICY "Owner full access" ON customers
  FOR ALL
  USING (
    salon_id = auth.salon_id() 
    AND auth.user_role() = 'owner'
  );

CREATE POLICY "Owner full access" ON appointments
  FOR ALL
  USING (
    salon_id = auth.salon_id() 
    AND auth.user_role() = 'owner'
  );

CREATE POLICY "Owner full access" ON transactions
  FOR ALL
  USING (
    salon_id = auth.salon_id() 
    AND auth.user_role() = 'owner'
  );
```

#### Manager Policies
```sql
-- Managers can see all but have limited modification rights
CREATE POLICY "Manager read access" ON customers
  FOR SELECT
  USING (
    salon_id = auth.salon_id() 
    AND auth.user_role() IN ('owner', 'manager')
  );

CREATE POLICY "Manager write access" ON customers
  FOR INSERT, UPDATE
  USING (
    salon_id = auth.salon_id() 
    AND auth.user_role() IN ('owner', 'manager')
  );

-- Managers cannot delete
CREATE POLICY "Manager no delete" ON customers
  FOR DELETE
  USING (false);
```

#### Stylist Policies
```sql
-- Stylists can only see their own appointments and customers
CREATE POLICY "Stylist appointment access" ON appointments
  FOR ALL
  USING (
    salon_id = auth.salon_id() 
    AND (
      staff_id = auth.uid()
      OR auth.user_role() IN ('owner', 'manager')
    )
  );

CREATE POLICY "Stylist customer access" ON customers
  FOR SELECT
  USING (
    salon_id = auth.salon_id() 
    AND (
      preferred_staff_id = auth.uid()
      OR id IN (
        SELECT DISTINCT customer_id 
        FROM appointments 
        WHERE staff_id = auth.uid()
      )
      OR auth.user_role() IN ('owner', 'manager')
    )
  );

-- All staff can apply discounts
CREATE POLICY "Staff discount access" ON transaction_discounts
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM transactions t
      WHERE t.id = transaction_discounts.transaction_id
      AND t.salon_id = auth.salon_id()
    )
  );
```

---

## Supabase Realtime Configuration

### Channel Subscriptions

```javascript
// Appointment changes channel
const appointmentChannel = supabase
  .channel(`appointments:${salonId}`)
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'appointments',
      filter: `salon_id=eq.${salonId}`
    },
    (payload) => handleAppointmentChange(payload)
  )
  .subscribe();

// Staff presence channel
const presenceChannel = supabase
  .channel('staff:presence')
  .on('presence', { event: 'sync' }, () => {
    const state = presenceChannel.presenceState();
    updateStaffPresence(state);
  })
  .on('presence', { event: 'join' }, (payload) => {
    handleStaffJoin(payload);
  })
  .on('presence', { event: 'leave' }, (payload) => {
    handleStaffLeave(payload);
  })
  .subscribe();
```

---

## API Endpoints (Edge Functions)

### Authentication

```typescript
// POST /auth/login
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  user: User;
  session: Session;
  salon: Salon;
}

// POST /auth/logout
// POST /auth/refresh
// POST /auth/forgot-password
```

### Dashboard Metrics

```typescript
// GET /api/dashboard/metrics
interface DashboardMetricsResponse {
  sales: {
    today: number;
    change: number;
    target?: number;
  };
  bookings: {
    total: number;
    confirmed: number;
    pending: number;
    change: number;
  };
  newClients: {
    count: number;
    change: number;
  };
  averageSpend: {
    amount: number;
    change: number;
  };
  timestamp: string;
}
```

### Customer Operations

```typescript
// GET /api/customers
interface GetCustomersRequest {
  search?: string;
  category?: CustomerCategory;
  page?: number;
  limit?: number;
  sort?: string;
}

// POST /api/customers
interface CreateCustomerRequest {
  name: string;
  nameKana: string;
  phone: string;
  email?: string;
  // ... other fields
}

// PUT /api/customers/:id
// DELETE /api/customers/:id
// GET /api/customers/:id/photos
// POST /api/customers/:id/photos
// GET /api/customers/:id/notes
// POST /api/customers/:id/notes
```

### Appointment Management

```typescript
// GET /api/appointments
interface GetAppointmentsRequest {
  date?: string;
  staffId?: string;
  customerId?: string;
  status?: AppointmentStatus;
}

// POST /api/appointments
interface CreateAppointmentRequest {
  customerId: string;
  staffId: string;
  services: string[];
  startTime: string;
  endTime: string;
  notes?: string;
}

// PUT /api/appointments/:id
// DELETE /api/appointments/:id
// POST /api/appointments/:id/status
// GET /api/appointments/availability
```

### Transaction Processing

```typescript
// POST /api/transactions
interface CreateTransactionRequest {
  customerId?: string;
  appointmentId?: string;
  items: TransactionItem[];
  paymentMethod: PaymentMethod;
  receivedAmount?: number;
  discounts?: Discount[];
}

// GET /api/transactions
// GET /api/transactions/:id
// POST /api/transactions/:id/void
// POST /api/transactions/:id/refund
// GET /api/transactions/:id/receipt
```

---

## Database Functions & Triggers

### Auto-update Timestamps

```sql
-- Function to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables
CREATE TRIGGER update_customers_updated_at 
  BEFORE UPDATE ON customers 
  FOR EACH ROW 
  EXECUTE PROCEDURE update_updated_at_column();
```

### Customer Stats Update

```sql
-- Function to update customer stats after appointment
CREATE OR REPLACE FUNCTION update_customer_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    UPDATE customers 
    SET 
      total_visits = total_visits + 1,
      last_visit_date = NEW.start_time::date,
      total_spent = total_spent + COALESCE(NEW.total_price, 0)
    WHERE id = NEW.customer_id;
  END IF;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_customer_stats_trigger
  AFTER UPDATE ON appointments
  FOR EACH ROW
  EXECUTE PROCEDURE update_customer_stats();
```

### Inventory Management

```sql
-- Function to decrease inventory on sale
CREATE OR REPLACE FUNCTION decrease_inventory(
  p_product_id UUID,
  p_quantity INTEGER
)
RETURNS VOID AS $$
BEGIN
  UPDATE inventory
  SET quantity = quantity - p_quantity
  WHERE product_id = p_product_id
  AND quantity >= p_quantity;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient inventory';
  END IF;
END;
$$ LANGUAGE plpgsql;
```

---

## Storage Buckets

```sql
-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('customer-photos', 'customer-photos', false),
  ('staff-avatars', 'staff-avatars', true),
  ('salon-logos', 'salon-logos', true);

-- Storage policies
CREATE POLICY "Users can upload customer photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'customer-photos' AND
    auth.uid() IN (
      SELECT id FROM users 
      WHERE salon_id = (
        SELECT salon_id FROM users WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can view customer photos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'customer-photos' AND
    auth.uid() IN (
      SELECT id FROM users 
      WHERE salon_id = (
        SELECT salon_id FROM users WHERE id = auth.uid()
      )
    )
  );
```

---

## Error Codes

```typescript
enum ApiErrorCode {
  // Auth errors (1xxx)
  INVALID_CREDENTIALS = 1001,
  SESSION_EXPIRED = 1002,
  INSUFFICIENT_PERMISSIONS = 1003,
  
  // Validation errors (2xxx)
  INVALID_INPUT = 2001,
  MISSING_REQUIRED_FIELD = 2002,
  DUPLICATE_ENTRY = 2003,
  
  // Business logic errors (3xxx)
  APPOINTMENT_CONFLICT = 3001,
  INSUFFICIENT_INVENTORY = 3002,
  CUSTOMER_NOT_FOUND = 3003,
  
  // System errors (5xxx)
  DATABASE_ERROR = 5001,
  NETWORK_ERROR = 5002,
  INTERNAL_ERROR = 5003,
}
```