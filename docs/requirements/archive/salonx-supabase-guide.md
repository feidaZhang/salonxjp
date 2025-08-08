# SalonX Supabase Implementation Guide

## Overview
This guide provides step-by-step implementation details for SalonX's Supabase backend, including RLS policies, auth configuration, and real-time subscriptions.

## 1. Initial Supabase Setup

### 1.1 Project Configuration

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom types
CREATE TYPE user_role AS ENUM ('owner', 'manager', 'staff');
CREATE TYPE appointment_status AS ENUM ('confirmed', 'cancelled', 'completed', 'no_show');
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'other');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'refunded');
```

### 1.2 Auth Schema Extension

```sql
-- Extend auth.users with app metadata
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, salon_id, role)
  VALUES (
    NEW.id,
    NEW.email,
    (NEW.raw_user_meta_data->>'salon_id')::uuid,
    (NEW.raw_user_meta_data->>'role')::user_role
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();
```

## 2. Row Level Security (RLS) Policies

### 2.1 Helper Functions

```sql
-- Get current user's salon_id
CREATE OR REPLACE FUNCTION auth.salon_id()
RETURNS uuid AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'salon_id')::uuid
$$ LANGUAGE sql STABLE;

-- Get current user's role
CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS text AS $$
  SELECT auth.jwt() -> 'app_metadata' ->> 'role'
$$ LANGUAGE sql STABLE;

-- Check if user is owner or manager
CREATE OR REPLACE FUNCTION auth.is_manager_or_above()
RETURNS boolean AS $$
  SELECT auth.user_role() IN ('owner', 'manager')
$$ LANGUAGE sql STABLE;
```

### 2.2 Users Table Policies

```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users can read their own salon's users
CREATE POLICY "Users can view salon members"
  ON users FOR SELECT
  USING (salon_id = auth.salon_id());

-- Only owners and managers can create users
CREATE POLICY "Managers can create users"
  ON users FOR INSERT
  WITH CHECK (
    salon_id = auth.salon_id() 
    AND auth.is_manager_or_above()
  );

-- Only owners and managers can update users
CREATE POLICY "Managers can update users"
  ON users FOR UPDATE
  USING (
    salon_id = auth.salon_id() 
    AND auth.is_manager_or_above()
  );
```

### 2.3 Clients Table Policies

```sql
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- All staff can view clients
CREATE POLICY "Staff can view clients"
  ON clients FOR SELECT
  USING (salon_id = auth.salon_id());

-- All staff can create clients
CREATE POLICY "Staff can create clients"
  ON clients FOR INSERT
  WITH CHECK (salon_id = auth.salon_id());

-- All staff can update clients
CREATE POLICY "Staff can update clients"
  ON clients FOR UPDATE
  USING (salon_id = auth.salon_id());

-- Soft delete only by managers
CREATE POLICY "Managers can delete clients"
  ON clients FOR UPDATE
  USING (
    salon_id = auth.salon_id() 
    AND auth.is_manager_or_above()
  )
  WITH CHECK (is_deleted = true);
```

### 2.4 Appointments Table Policies

```sql
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Staff can view all appointments in their salon
CREATE POLICY "Staff can view appointments"
  ON appointments FOR SELECT
  USING (salon_id = auth.salon_id());

-- Staff can create appointments
CREATE POLICY "Staff can create appointments"
  ON appointments FOR INSERT
  WITH CHECK (
    salon_id = auth.salon_id()
    AND staff_id = auth.uid() -- Can only assign to themselves unless manager
    OR auth.is_manager_or_above()
  );

-- Staff can update their own appointments, managers can update any
CREATE POLICY "Staff can update appointments"
  ON appointments FOR UPDATE
  USING (
    salon_id = auth.salon_id()
    AND (staff_id = auth.uid() OR auth.is_manager_or_above())
  );
```

### 2.5 Inventory Table Policies

```sql
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;

-- All staff can view inventory
CREATE POLICY "Staff can view inventory"
  ON inventory FOR SELECT
  USING (salon_id = auth.salon_id());

-- Only managers can adjust inventory
CREATE POLICY "Managers can update inventory"
  ON inventory FOR UPDATE
  USING (
    salon_id = auth.salon_id()
    AND auth.is_manager_or_above()
  );

-- Inventory movements policies
CREATE POLICY "Staff can view movements"
  ON inventory_movements FOR SELECT
  USING (salon_id = auth.salon_id());

CREATE POLICY "Staff can create sale movements"
  ON inventory_movements FOR INSERT
  WITH CHECK (
    salon_id = auth.salon_id()
    AND (movement_type = 'sale' OR auth.is_manager_or_above())
  );
```

### 2.6 Transactions Table Policies

```sql
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Staff can view all transactions
CREATE POLICY "Staff can view transactions"
  ON transactions FOR SELECT
  USING (salon_id = auth.salon_id());

-- Staff can create transactions
CREATE POLICY "Staff can create transactions"
  ON transactions FOR INSERT
  WITH CHECK (
    salon_id = auth.salon_id()
    AND staff_id = auth.uid()
  );

-- Only managers can update transactions (for corrections)
CREATE POLICY "Managers can update transactions"
  ON transactions FOR UPDATE
  USING (
    salon_id = auth.salon_id()
    AND auth.is_manager_or_above()
  );
```

## 3. Storage Policies

### 3.1 Client Photos Bucket

```sql
-- Create storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('client-photos', 'client-photos', false);

-- Storage policies
CREATE POLICY "Staff can upload client photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'client-photos'
    AND (storage.foldername(name))[1] = auth.salon_id()::text
  );

CREATE POLICY "Staff can view client photos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'client-photos'
    AND (storage.foldername(name))[1] = auth.salon_id()::text
  );

CREATE POLICY "Managers can delete client photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'client-photos'
    AND (storage.foldername(name))[1] = auth.salon_id()::text
    AND auth.is_manager_or_above()
  );
```

## 4. Real-time Subscriptions Setup

### 4.1 Enable Real-time for Tables

```sql
-- Enable real-time
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE inventory;
ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
```

### 4.2 Client-side Subscription Examples

```typescript
// Appointments subscription
const appointmentsChannel = supabase
  .channel(`appointments:${salonId}`)
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'appointments',
      filter: `salon_id=eq.${salonId}`
    },
    (payload) => {
      console.log('Appointment change:', payload);
      // Update local state
    }
  )
  .subscribe();

// Low inventory alerts
const inventoryChannel = supabase
  .channel(`inventory:${salonId}`)
  .on(
    'postgres_changes',
    {
      event: 'UPDATE',
      schema: 'public',
      table: 'inventory',
      filter: `salon_id=eq.${salonId}`
    },
    (payload) => {
      if (payload.new.current_stock <= payload.new.minimum_stock) {
        // Show low stock alert
      }
    }
  )
  .subscribe();
```

## 5. Edge Functions

### 5.1 Daily Report Function

```typescript
// supabase/functions/daily-report/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const { salon_id, date } = await req.json()
  
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  
  // Get daily stats
  const { data: transactions } = await supabase
    .from('transactions')
    .select('total_amount')
    .eq('salon_id', salon_id)
    .gte('created_at', `${date} 00:00:00`)
    .lte('created_at', `${date} 23:59:59`)
  
  const { data: appointments } = await supabase
    .from('appointments')
    .select('id')
    .eq('salon_id', salon_id)
    .gte('start_time', `${date} 00:00:00`)
    .lte('start_time', `${date} 23:59:59`)
  
  const { data: newClients } = await supabase
    .from('clients')
    .select('id')
    .eq('salon_id', salon_id)
    .gte('created_at', `${date} 00:00:00`)
    .lte('created_at', `${date} 23:59:59`)
  
  const salesTotal = transactions?.reduce((sum, t) => sum + t.total_amount, 0) || 0
  
  return new Response(
    JSON.stringify({
      sales_total: salesTotal,
      appointments_count: appointments?.length || 0,
      new_clients: newClients?.length || 0
    }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
```

### 5.2 Deploy Edge Functions

```bash
# Deploy daily report function
supabase functions deploy daily-report

# Set up scheduled job (via Supabase dashboard cron)
# Schedule: 0 2 * * * (2 AM daily)
# Webhook: https://[project-ref].functions.supabase.co/daily-report
```

## 6. Database Triggers

### 6.1 Audit Trail Trigger

```sql
-- Audit log table
CREATE TABLE audit_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL,
  old_data JSONB,
  new_data JSONB,
  user_id UUID,
  salon_id UUID,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Generic audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS trigger AS $$
BEGIN
  INSERT INTO audit_logs (
    table_name,
    record_id,
    action,
    old_data,
    new_data,
    user_id,
    salon_id
  ) VALUES (
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    TG_OP,
    to_jsonb(OLD),
    to_jsonb(NEW),
    auth.uid(),
    COALESCE(NEW.salon_id, OLD.salon_id)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply to critical tables
CREATE TRIGGER audit_clients
  AFTER INSERT OR UPDATE OR DELETE ON clients
  FOR EACH ROW EXECUTE PROCEDURE audit_trigger();

CREATE TRIGGER audit_transactions
  AFTER INSERT OR UPDATE OR DELETE ON transactions
  FOR EACH ROW EXECUTE PROCEDURE audit_trigger();
```

### 6.2 Inventory Update Trigger

```sql
-- Auto-update inventory on sale
CREATE OR REPLACE FUNCTION update_inventory_on_sale()
RETURNS trigger AS $$
BEGIN
  -- Only process product sales
  IF NEW.item_type = 'product' THEN
    -- Update inventory
    UPDATE inventory
    SET 
      current_stock = current_stock - NEW.quantity,
      last_updated = NOW()
    WHERE product_id = NEW.item_id;
    
    -- Create movement record
    INSERT INTO inventory_movements (
      salon_id,
      product_id,
      movement_type,
      quantity,
      created_by
    ) VALUES (
      (SELECT salon_id FROM transactions WHERE id = NEW.transaction_id),
      NEW.item_id,
      'sale',
      -NEW.quantity,
      auth.uid()
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER inventory_update_on_sale
  AFTER INSERT ON transaction_items
  FOR EACH ROW EXECUTE PROCEDURE update_inventory_on_sale();
```

## 7. Client Authentication Setup

### 7.1 Supabase Client Configuration

```typescript
// packages/supabase-client/index.ts
import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'

// For React Native
export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false
    }
  }
)

// For Next.js (server-side)
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createSupabaseServer() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookies().get(name)?.value
        }
      }
    }
  )
}
```

### 7.2 Auth Helpers

```typescript
// Login with custom claims
export async function loginUser(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  
  if (error) throw error
  
  // Fetch user details with salon info
  const { data: userData } = await supabase
    .from('users')
    .select('*, salons(*)')
    .eq('id', data.user.id)
    .single()
  
  return { user: data.user, profile: userData }
}

// Create new staff member
export async function createStaffMember(
  email: string,
  password: string,
  role: 'manager' | 'staff',
  salonId: string
) {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: {
      salon_id: salonId,
      role: role
    }
  })
  
  if (error) throw error
  return data
}
```

## 8. Performance Optimizations

### 8.1 Indexes

```sql
-- Appointment lookups
CREATE INDEX idx_appointments_salon_date 
  ON appointments(salon_id, start_time);
  
CREATE INDEX idx_appointments_staff_date 
  ON appointments(staff_id, start_time);

-- Client search
CREATE INDEX idx_clients_salon_name 
  ON clients(salon_id, name);
  
CREATE INDEX idx_clients_phone 
  ON clients(phone);

-- Transaction queries
CREATE INDEX idx_transactions_salon_date 
  ON transactions(salon_id, created_at);

-- Inventory checks
CREATE INDEX idx_inventory_stock_levels 
  ON inventory(salon_id, current_stock)
  WHERE current_stock <= minimum_stock;
```

### 8.2 Materialized Views

```sql
-- Daily stats view
CREATE MATERIALIZED VIEW daily_stats AS
SELECT 
  salon_id,
  DATE(created_at) as date,
  COUNT(*) as transaction_count,
  SUM(total_amount) as revenue,
  COUNT(DISTINCT client_id) as unique_clients
FROM transactions
GROUP BY salon_id, DATE(created_at);

-- Refresh daily
CREATE INDEX idx_daily_stats ON daily_stats(salon_id, date);
```

## 9. Testing RLS Policies

```sql
-- Test helper function
CREATE OR REPLACE FUNCTION test_rls_policy(
  p_user_id uuid,
  p_query text
) RETURNS TABLE(result jsonb) AS $$
BEGIN
  -- Set session to test user
  PERFORM set_config('request.jwt.claims', 
    json_build_object(
      'sub', p_user_id::text,
      'app_metadata', (
        SELECT json_build_object(
          'salon_id', salon_id,
          'role', role
        )
        FROM users WHERE id = p_user_id
      )
    )::text, true);
  
  -- Execute query
  RETURN QUERY EXECUTE p_query;
END;
$$ LANGUAGE plpgsql;

-- Example test
SELECT test_rls_policy(
  'user-uuid-here',
  'SELECT * FROM appointments'
);
```

## 10. Migration & Deployment

### 10.1 Migration Files Structure

```
supabase/migrations/
├── 00001_initial_schema.sql
├── 00002_auth_functions.sql
├── 00003_rls_policies.sql
├── 00004_triggers.sql
├── 00005_indexes.sql
└── 00006_seed_data.sql
```

### 10.2 Deployment Commands

```bash
# Push to production
supabase db push

# Create new migration
supabase migration new <migration_name>

# Reset database (development only)
supabase db reset

# Seed data
supabase seed
```

This guide provides the foundation for SalonX's Supabase implementation. Follow these patterns for secure, performant multi-tenant salon management.