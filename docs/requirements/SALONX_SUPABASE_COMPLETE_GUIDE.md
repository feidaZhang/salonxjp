# SalonX Complete Supabase Implementation Guide
## Unified Backend-as-a-Service Architecture for All Applications
### Version 1.0 - January 2025

---

## 📋 Document Metadata

```yaml
document:
  type: "Supabase Implementation Guide"
  version: "1.0.0"
  status: "COMPLETE"
  created_date: "2025-01-28"
  last_modified: "2025-01-28"
  scope:
    - "POS Tablet App (Flutter)"
    - "Web Admin Portal (Next.js)"
    - "Staff App (PWA)"
  technologies:
    - "Supabase (PostgreSQL 15+)"
    - "Supabase Auth"
    - "Supabase Realtime"
    - "Supabase Storage"
    - "Edge Functions (Deno)"
```

---

## 🎯 Overview

This guide provides comprehensive implementation details for SalonX's Supabase backend, covering authentication, real-time synchronization, storage, and edge functions across all three applications.

### Key Principles
1. **Single Database, Multiple Apps**: One Supabase project serves all applications
2. **RLS-First Security**: Row Level Security ensures perfect multi-tenant isolation
3. **Real-time by Default**: Changes propagate instantly across all connected clients
4. **Event-Driven Architecture**: Edge Functions handle complex business logic
5. **Offline Resilience**: Graceful degradation when connectivity is lost

---

## 🔐 Authentication & Authorization

### 1. Initial Supabase Project Setup

```bash
# Install Supabase CLI
npm install -g supabase

# Initialize project
supabase init

# Start local development
supabase start

# Link to cloud project
supabase link --project-ref your-project-ref
```

### 2. Authentication Configuration

```sql
-- Enable necessary auth providers
-- Configure in Supabase Dashboard > Authentication > Providers

-- Custom JWT claims for multi-tenant isolation
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb AS $$
DECLARE
    claims jsonb;
    user_role text;
    salon_id uuid;
BEGIN
    -- Get user's role and salon_id
    SELECT 
        role::text,
        salon_id
    INTO 
        user_role,
        salon_id
    FROM public.users
    WHERE id = (event->>'user_id')::uuid;
    
    -- Build custom claims
    claims := jsonb_build_object(
        'salon_id', salon_id,
        'role', user_role,
        'app_metadata', jsonb_build_object(
            'salon_id', salon_id,
            'role', user_role
        )
    );
    
    -- Add claims to the original event
    event := jsonb_set(event, '{claims}', event->'claims' || claims);
    
    RETURN event;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Configure the hook
ALTER FUNCTION public.custom_access_token_hook OWNER TO supabase_auth_admin;
```

### 3. Application-Specific Auth Flows

#### POS Tablet App (Flutter)
```dart
// lib/infrastructure/supabase/auth_manager.dart
class SupabaseAuthManager {
  final _supabase = Supabase.instance.client;
  
  // Staff login with PIN
  Future<AuthResponse> loginWithPin(String email, String pin) async {
    // First verify PIN locally
    final hashedPin = await _hashPin(pin);
    
    // Then authenticate with Supabase
    final response = await _supabase.auth.signInWithPassword(
      email: email,
      password: hashedPin,
    );
    
    // Store session with salon context
    if (response.session != null) {
      final salonId = response.session!.user.appMetadata['salon_id'];
      await _storeSalonContext(salonId);
    }
    
    return response;
  }
  
  // Biometric re-authentication
  Future<bool> reauthenticateWithBiometric() async {
    final authenticated = await LocalAuthentication().authenticate(
      localizedReason: 'Touch IDで認証',
      options: AuthenticationOptions(biometricOnly: true),
    );
    
    if (authenticated) {
      await _supabase.auth.refreshSession();
    }
    
    return authenticated;
  }
}
```

#### Web Admin Portal (Next.js)
```typescript
// lib/supabase/auth.ts
import { createServerClient } from '@supabase/ssr'

export async function authenticateOwner(email: string, password: string) {
  const supabase = createServerClient()
  
  // Owner-only login
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  
  if (data?.user) {
    // Verify owner role
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', data.user.id)
      .single()
    
    if (userData?.role !== 'owner') {
      await supabase.auth.signOut()
      throw new Error('Owner access only')
    }
  }
  
  return { data, error }
}

// Middleware for owner-only routes
export async function requireOwner(request: Request) {
  const supabase = createServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session || session.user.app_metadata.role !== 'owner') {
    return new Response('Unauthorized', { status: 401 })
  }
}
```

#### Staff App (PWA)
```typescript
// lib/auth/staff-auth.ts
export class StaffAuthManager {
  private supabase = createClient()
  
  // Staff invitation and registration
  async verifyInvitation(token: string) {
    const { data, error } = await this.supabase.rpc(
      'verify_staff_invitation',
      { invitation_token: token }
    )
    
    return { isValid: !error && data?.valid, staffData: data }
  }
  
  async completeRegistration(
    token: string,
    password: string,
    digitalSignature: string
  ) {
    // Create auth account
    const { data: authData } = await this.supabase.auth.signUp({
      email: staffData.email,
      password,
      options: {
        data: {
          salon_id: staffData.salon_id,
          role: 'staff',
        }
      }
    })
    
    // Store digital agreement
    await this.supabase.from('staff_app_access').insert({
      user_id: authData.user.id,
      salon_id: staffData.salon_id,
      agreement_accepted: true,
      digital_signature: digitalSignature,
      agreement_accepted_at: new Date(),
    })
    
    return authData
  }
  
  // Device management
  async registerDevice() {
    const deviceInfo = await this.getDeviceInfo()
    
    // Check device limit
    const { count } = await this.supabase
      .from('staff_app_sessions')
      .select('*', { count: 'exact' })
      .eq('user_id', this.currentUser.id)
      .eq('is_active', true)
    
    if (count >= 3) {
      throw new Error('Device limit reached (3 devices maximum)')
    }
    
    // Register new device
    await this.supabase.from('staff_app_sessions').upsert({
      user_id: this.currentUser.id,
      device_id: deviceInfo.id,
      device_name: deviceInfo.name,
      device_type: deviceInfo.type,
      is_active: true,
    })
  }
}
```

---

## 🔄 Real-time Synchronization

### 1. Channel Architecture

```typescript
// Real-time channel naming convention
const CHANNEL_PATTERNS = {
  // Salon-wide channels
  salon: (salonId: string) => `salon:${salonId}`,
  
  // Feature-specific channels
  appointments: (salonId: string) => `appointments:${salonId}`,
  customers: (salonId: string) => `customers:${salonId}`,
  inventory: (salonId: string) => `inventory:${salonId}`,
  transactions: (salonId: string) => `transactions:${salonId}`,
  
  // Staff-specific channels
  staff: (salonId: string, staffId: string) => `staff:${salonId}:${staffId}`,
  commission: (staffId: string) => `commission:${staffId}`,
  
  // System channels
  config: (salonId: string) => `config:${salonId}`,
  health: (salonId: string) => `health:${salonId}`,
}
```

### 2. Subscription Management

```typescript
// lib/realtime/subscription-manager.ts
export class RealtimeSubscriptionManager {
  private subscriptions = new Map<string, RealtimeChannel>()
  private supabase: SupabaseClient
  
  constructor(supabase: SupabaseClient) {
    this.supabase = supabase
  }
  
  // Subscribe to appointment changes
  subscribeToAppointments(salonId: string, handlers: EventHandlers) {
    const channel = this.supabase
      .channel(CHANNEL_PATTERNS.appointments(salonId))
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `salon_id=eq.${salonId}`
        },
        (payload) => {
          switch (payload.eventType) {
            case 'INSERT':
              handlers.onInsert?.(payload.new)
              break
            case 'UPDATE':
              handlers.onUpdate?.(payload.new, payload.old)
              break
            case 'DELETE':
              handlers.onDelete?.(payload.old)
              break
          }
        }
      )
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        handlers.onPresenceSync?.(state)
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          channel.track({
            user_id: this.supabase.auth.user()?.id,
            online_at: new Date().toISOString(),
          })
        }
      })
    
    this.subscriptions.set(CHANNEL_PATTERNS.appointments(salonId), channel)
    return channel
  }
  
  // Broadcast custom events
  async broadcastEvent(channel: string, event: string, payload: any) {
    const ch = this.subscriptions.get(channel)
    if (ch) {
      await ch.send({
        type: 'broadcast',
        event,
        payload,
      })
    }
  }
  
  // Clean up subscriptions
  async unsubscribeAll() {
    for (const [_, channel] of this.subscriptions) {
      await this.supabase.removeChannel(channel)
    }
    this.subscriptions.clear()
  }
}
```

### 3. Conflict Resolution

```typescript
// lib/realtime/conflict-resolver.ts
export class ConflictResolver {
  // Last-write-wins with priority
  resolveConflict<T extends { updated_at: string; updated_by: string }>(
    local: T,
    remote: T,
    userRole: string
  ): T {
    // Priority: Owner > Manager > Staff
    const rolePriority = { owner: 3, manager: 2, staff: 1 }
    
    // If different roles, higher role wins
    const localRole = this.getUserRole(local.updated_by)
    const remoteRole = this.getUserRole(remote.updated_by)
    
    if (rolePriority[localRole] > rolePriority[remoteRole]) {
      return local
    }
    if (rolePriority[remoteRole] > rolePriority[localRole]) {
      return remote
    }
    
    // Same role: last-write-wins
    return new Date(local.updated_at) > new Date(remote.updated_at) 
      ? local 
      : remote
  }
  
  // Merge non-conflicting changes
  mergeChanges<T>(local: T, remote: T, conflictFields: string[]): T {
    const merged = { ...remote }
    
    for (const key in local) {
      if (!conflictFields.includes(key) && local[key] !== remote[key]) {
        merged[key] = local[key]
      }
    }
    
    return merged
  }
}
```

---

## 📦 Storage Configuration

### 1. Bucket Setup

```sql
-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('client-photos', 'client-photos', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('staff-photos', 'staff-photos', false, 5242880, ARRAY['image/jpeg', 'image/png']),
  ('receipts', 'receipts', false, 1048576, ARRAY['application/pdf']),
  ('documents', 'documents', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png']),
  ('exports', 'exports', false, 52428800, ARRAY['text/csv', 'application/json', 'application/vnd.ms-excel']);

-- Storage policies
CREATE POLICY "Salon members can upload client photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'client-photos' AND
  auth.salon_id() = (storage.foldername(name))[1]::uuid
);

CREATE POLICY "Salon members can view client photos"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'client-photos' AND
  auth.salon_id() = (storage.foldername(name))[1]::uuid
);
```

### 2. Image Upload & Optimization

```typescript
// lib/storage/image-manager.ts
export class ImageManager {
  private supabase: SupabaseClient
  
  async uploadClientPhoto(
    clientId: string,
    file: File,
    type: 'before' | 'after'
  ): Promise<string> {
    // Compress image before upload
    const compressed = await this.compressImage(file, {
      maxWidth: 1920,
      maxHeight: 1080,
      quality: 0.85,
    })
    
    // Generate unique path
    const salonId = await this.getSalonId()
    const timestamp = Date.now()
    const path = `${salonId}/${clientId}/${type}_${timestamp}.jpg`
    
    // Upload to Supabase Storage
    const { data, error } = await this.supabase.storage
      .from('client-photos')
      .upload(path, compressed, {
        contentType: 'image/jpeg',
        upsert: false,
      })
    
    if (error) throw error
    
    // Generate signed URL (expires in 1 year)
    const { data: urlData } = await this.supabase.storage
      .from('client-photos')
      .createSignedUrl(path, 31536000)
    
    // Store metadata in database
    await this.supabase.from('client_photos').insert({
      client_id: clientId,
      salon_id: salonId,
      photo_url: urlData.signedUrl,
      photo_type: type,
      file_size_bytes: compressed.size,
    })
    
    return urlData.signedUrl
  }
  
  private async compressImage(
    file: File,
    options: CompressionOptions
  ): Promise<Blob> {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        
        // Calculate dimensions
        let { width, height } = img
        if (width > options.maxWidth) {
          height = (options.maxWidth / width) * height
          width = options.maxWidth
        }
        if (height > options.maxHeight) {
          width = (options.maxHeight / height) * width
          height = options.maxHeight
        }
        
        canvas.width = width
        canvas.height = height
        ctx.drawImage(img, 0, 0, width, height)
        
        canvas.toBlob(
          (blob) => resolve(blob),
          'image/jpeg',
          options.quality
        )
      }
      img.src = URL.createObjectURL(file)
    })
  }
}
```

---

## ⚡ Edge Functions

### 1. Edge Function Setup

```bash
# Create new edge function
supabase functions new calculate-commissions

# Deploy function
supabase functions deploy calculate-commissions
```

### 2. Commission Calculation Function

```typescript
// supabase/functions/calculate-commissions/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req: Request) => {
  const { salonId, year, month } = await req.json()
  
  // Create Supabase client with service role
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  
  // Get all staff for the salon
  const { data: staff } = await supabase
    .from('staff')
    .select('id, user_id, commission_rate')
    .eq('salon_id', salonId)
  
  // Get commission rules
  const { data: rules } = await supabase
    .from('commission_rules')
    .select('*')
    .eq('salon_id', salonId)
    .eq('is_active', true)
  
  // Calculate for each staff member
  for (const member of staff) {
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)
    
    // Get transactions for the period
    const { data: transactions } = await supabase
      .from('transaction_items')
      .select(`
        *,
        transaction:transaction_id (
          total_amount,
          transaction_date
        )
      `)
      .eq('performed_by', member.id)
      .gte('transaction.transaction_date', startDate.toISOString())
      .lte('transaction.transaction_date', endDate.toISOString())
    
    // Calculate commissions
    let serviceCommission = 0
    let productCommission = 0
    let tierBonus = 0
    const details = []
    
    for (const item of transactions) {
      const applicableRule = findApplicableRule(item, rules)
      const commission = calculateItemCommission(item, applicableRule)
      
      if (item.item_type === 'service') {
        serviceCommission += commission
      } else {
        productCommission += commission
      }
      
      details.push({
        date: item.transaction.transaction_date,
        transaction_id: item.transaction_id,
        item_name: item.item_name,
        amount: item.total_price,
        commission_rate: applicableRule.commission_value,
        commission_amount: commission,
      })
    }
    
    // Calculate tier bonus
    const totalSales = transactions.reduce(
      (sum, t) => sum + t.total_price, 
      0
    )
    tierBonus = calculateTierBonus(totalSales, rules)
    
    // Store calculation
    await supabase.from('commission_calculations').upsert({
      user_id: member.user_id,
      salon_id: salonId,
      year,
      month,
      total_sales: totalSales,
      service_commission: serviceCommission,
      product_commission: productCommission,
      tier_bonus: tierBonus,
      total_commission: serviceCommission + productCommission + tierBonus,
      calculation_details: details,
      status: 'calculated',
      calculated_at: new Date(),
    })
  }
  
  return new Response(
    JSON.stringify({ success: true }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
```

### 3. Notification Function

```typescript
// supabase/functions/send-notification/index.ts
serve(async (req: Request) => {
  const { userId, type, title, message, data } = await req.json()
  
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  
  // Store notification
  const { data: notification } = await supabase
    .from('staff_notifications')
    .insert({
      user_id: userId,
      type,
      title,
      message,
      data,
    })
    .select()
    .single()
  
  // Get push tokens
  const { data: sessions } = await supabase
    .from('staff_app_sessions')
    .select('push_token')
    .eq('user_id', userId)
    .eq('is_active', true)
    .not('push_token', 'is', null)
  
  // Send push notifications
  for (const session of sessions) {
    await sendPushNotification(session.push_token, {
      title,
      body: message,
      data: {
        notificationId: notification.id,
        type,
        ...data,
      },
    })
  }
  
  // Broadcast to real-time channel
  const channel = supabase.channel(`notifications:${userId}`)
  await channel.send({
    type: 'broadcast',
    event: 'new_notification',
    payload: notification,
  })
  
  return new Response(JSON.stringify({ success: true }))
})
```

---

## 🔍 Database Functions & Triggers

### 1. Automated Calculations

```sql
-- Function to auto-calculate transaction totals
CREATE OR REPLACE FUNCTION calculate_transaction_totals()
RETURNS TRIGGER AS $$
BEGIN
    -- Calculate subtotal from items
    NEW.subtotal := (
        SELECT COALESCE(SUM(total_price), 0)
        FROM transaction_items
        WHERE transaction_id = NEW.id
    );
    
    -- Apply discount
    NEW.subtotal := NEW.subtotal - COALESCE(NEW.discount_amount, 0);
    
    -- Calculate tax (10% consumption tax)
    NEW.tax_amount := NEW.subtotal * 0.10;
    
    -- Calculate total
    NEW.total_amount := NEW.subtotal + NEW.tax_amount;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_calculate_totals
    BEFORE INSERT OR UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION calculate_transaction_totals();
```

### 2. Inventory Management

```sql
-- Function to handle inventory deduction on sale
CREATE OR REPLACE FUNCTION deduct_inventory_on_sale()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.item_type = 'product' THEN
        -- Deduct from inventory
        UPDATE products
        SET current_stock = current_stock - NEW.quantity
        WHERE id = NEW.item_id;
        
        -- Create inventory movement record
        INSERT INTO inventory_movements (
            salon_id,
            product_id,
            movement_type,
            quantity,
            reference_type,
            reference_id
        )
        SELECT 
            t.salon_id,
            NEW.item_id,
            'sale',
            -NEW.quantity,
            'transaction',
            NEW.transaction_id
        FROM transactions t
        WHERE t.id = NEW.transaction_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER deduct_inventory_trigger
    AFTER INSERT ON transaction_items
    FOR EACH ROW EXECUTE FUNCTION deduct_inventory_on_sale();
```

### 3. Real-time Metrics

```sql
-- Function to update daily metrics
CREATE OR REPLACE FUNCTION update_daily_metrics()
RETURNS TRIGGER AS $$
BEGIN
    -- Update or insert daily metrics
    INSERT INTO daily_metrics (
        salon_id,
        metric_date,
        transaction_count,
        revenue,
        unique_customers
    )
    VALUES (
        NEW.salon_id,
        NEW.transaction_date,
        1,
        NEW.total_amount,
        1
    )
    ON CONFLICT (salon_id, metric_date) DO UPDATE
    SET
        transaction_count = daily_metrics.transaction_count + 1,
        revenue = daily_metrics.revenue + NEW.total_amount,
        unique_customers = (
            SELECT COUNT(DISTINCT client_id)
            FROM transactions
            WHERE salon_id = NEW.salon_id
            AND transaction_date = NEW.transaction_date
        );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_metrics_trigger
    AFTER INSERT ON transactions
    FOR EACH ROW 
    WHEN (NEW.payment_status = 'completed')
    EXECUTE FUNCTION update_daily_metrics();
```

---

## 🔒 Row Level Security (RLS) Implementation

### 1. Helper Functions

```sql
-- Get current user's salon_id from JWT
CREATE OR REPLACE FUNCTION auth.salon_id()
RETURNS UUID AS $$
    SELECT COALESCE(
        current_setting('request.jwt.claims', true)::json->>'salon_id',
        (current_setting('request.jwt.claims', true)::json->'app_metadata'->>'salon_id')
    )::uuid
$$ LANGUAGE sql STABLE;

-- Get current user's role
CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS TEXT AS $$
    SELECT COALESCE(
        current_setting('request.jwt.claims', true)::json->>'role',
        (current_setting('request.jwt.claims', true)::json->'app_metadata'->>'role')
    )::text
$$ LANGUAGE sql STABLE;

-- Check if user is owner or manager
CREATE OR REPLACE FUNCTION auth.is_manager_or_above()
RETURNS BOOLEAN AS $$
    SELECT auth.user_role() IN ('owner', 'manager')
$$ LANGUAGE sql STABLE;
```

### 2. Application-Specific RLS Policies

```sql
-- Tablet App Policies (All staff can access)
CREATE POLICY "Tablet: Staff can view salon data"
ON appointments FOR SELECT
USING (
    salon_id = auth.salon_id() AND
    EXISTS (
        SELECT 1 FROM users
        WHERE id = auth.uid()
        AND salon_id = appointments.salon_id
    )
);

CREATE POLICY "Tablet: Staff can create appointments"
ON appointments FOR INSERT
WITH CHECK (
    salon_id = auth.salon_id() AND
    staff_id IN (
        SELECT id FROM staff WHERE salon_id = auth.salon_id()
    )
);

-- Web Admin Policies (Owner only)
CREATE POLICY "Admin: Owners have full access"
ON salons FOR ALL
USING (
    id = auth.salon_id() AND
    auth.user_role() = 'owner'
);

CREATE POLICY "Admin: Owners can manage all staff"
ON staff FOR ALL
USING (
    salon_id = auth.salon_id() AND
    auth.user_role() = 'owner'
);

-- Staff App Policies (Limited access)
CREATE POLICY "StaffApp: View own data"
ON commission_calculations FOR SELECT
USING (
    user_id = auth.uid() OR
    (salon_id = auth.salon_id() AND auth.user_role() = 'owner')
);

CREATE POLICY "StaffApp: View assigned clients only"
ON clients FOR SELECT
USING (
    salon_id = auth.salon_id() AND
    (
        assigned_staff = (SELECT id FROM staff WHERE user_id = auth.uid()) OR
        id IN (
            SELECT DISTINCT client_id 
            FROM appointments 
            WHERE staff_id = (SELECT id FROM staff WHERE user_id = auth.uid())
        )
    )
);

CREATE POLICY "StaffApp: Cannot modify client data"
ON clients FOR UPDATE
USING (false);
```

---

## 🔄 Offline Support & Sync Queue

### 1. Offline Detection

```typescript
// lib/offline/offline-manager.ts
export class OfflineManager {
  private isOnline = navigator.onLine
  private syncQueue: SyncOperation[] = []
  
  constructor(private supabase: SupabaseClient) {
    window.addEventListener('online', () => this.handleOnline())
    window.addEventListener('offline', () => this.handleOffline())
  }
  
  private handleOffline() {
    this.isOnline = false
    this.notifyUser('オフラインモードで動作しています')
  }
  
  private async handleOnline() {
    this.isOnline = true
    this.notifyUser('オンラインに復帰しました')
    await this.processSyncQueue()
  }
  
  async executeOperation(operation: DatabaseOperation) {
    if (this.isOnline) {
      try {
        return await this.executeRemote(operation)
      } catch (error) {
        // Fall back to offline
        return await this.executeOffline(operation)
      }
    } else {
      return await this.executeOffline(operation)
    }
  }
  
  private async executeOffline(operation: DatabaseOperation) {
    // Store in local database
    await this.storeLocally(operation)
    
    // Add to sync queue
    this.syncQueue.push({
      id: crypto.randomUUID(),
      operation,
      timestamp: new Date(),
      retryCount: 0,
    })
    
    return { success: true, offline: true }
  }
  
  private async processSyncQueue() {
    const pending = [...this.syncQueue]
    this.syncQueue = []
    
    for (const item of pending) {
      try {
        await this.executeRemote(item.operation)
        await this.markSynced(item.id)
      } catch (error) {
        item.retryCount++
        if (item.retryCount < 3) {
          this.syncQueue.push(item)
        } else {
          await this.handleSyncFailure(item)
        }
      }
    }
  }
}
```

### 2. Conflict Resolution

```typescript
// lib/sync/conflict-handler.ts
export class ConflictHandler {
  async resolveConflict(
    local: any,
    remote: any,
    type: string
  ): Promise<any> {
    switch (type) {
      case 'appointment':
        return this.resolveAppointmentConflict(local, remote)
      
      case 'inventory':
        return this.resolveInventoryConflict(local, remote)
      
      case 'client':
        return this.resolveClientConflict(local, remote)
      
      default:
        // Last-write-wins
        return local.updated_at > remote.updated_at ? local : remote
    }
  }
  
  private resolveAppointmentConflict(local: any, remote: any) {
    // Remote wins for status changes (cancellations)
    if (remote.status === 'cancelled' && local.status !== 'cancelled') {
      return remote
    }
    
    // Local wins for check-ins
    if (local.checked_in_at && !remote.checked_in_at) {
      return local
    }
    
    // Otherwise, last-write-wins
    return local.updated_at > remote.updated_at ? local : remote
  }
  
  private resolveInventoryConflict(local: any, remote: any) {
    // Sum the changes for inventory
    const localDiff = local.current_stock - local.previous_stock
    const remoteDiff = remote.current_stock - remote.previous_stock
    
    return {
      ...remote,
      current_stock: remote.previous_stock + localDiff + remoteDiff,
    }
  }
}
```

---

## 📊 Performance Optimization

### 1. Connection Pooling

```typescript
// lib/supabase/connection-pool.ts
export class SupabaseConnectionPool {
  private static instance: SupabaseClient
  private static realtimeClient: RealtimeClient
  
  static getClient(): SupabaseClient {
    if (!this.instance) {
      this.instance = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
          },
          realtime: {
            params: {
              eventsPerSecond: 10,
            },
          },
          db: {
            schema: 'public',
          },
        }
      )
    }
    return this.instance
  }
  
  static getRealtimeClient(): RealtimeClient {
    if (!this.realtimeClient) {
      this.realtimeClient = this.getClient().realtime
    }
    return this.realtimeClient
  }
}
```

### 2. Query Optimization

```typescript
// lib/supabase/query-optimizer.ts
export class QueryOptimizer {
  // Batch multiple queries
  async batchQueries(queries: Query[]) {
    const promises = queries.map(q => this.executeQuery(q))
    return await Promise.all(promises)
  }
  
  // Use select with specific columns
  async getAppointmentsOptimized(salonId: string, date: string) {
    return await this.supabase
      .from('appointments')
      .select(`
        id,
        start_time,
        end_time,
        status,
        client:clients!inner(
          family_name,
          given_name
        ),
        staff:staff!inner(
          display_name
        ),
        services:appointment_services(
          service:services(name, duration_minutes)
        )
      `)
      .eq('salon_id', salonId)
      .eq('appointment_date', date)
      .order('start_time')
  }
  
  // Use RPC for complex queries
  async getDashboardMetrics(salonId: string) {
    const { data } = await this.supabase.rpc('get_dashboard_metrics', {
      p_salon_id: salonId,
      p_date: new Date().toISOString(),
    })
    return data
  }
}
```

### 3. Caching Strategy

```typescript
// lib/cache/supabase-cache.ts
export class SupabaseCache {
  private cache = new Map<string, CacheEntry>()
  private ttl = 5 * 60 * 1000 // 5 minutes
  
  async get<T>(
    key: string,
    fetcher: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T> {
    const cached = this.cache.get(key)
    
    if (cached && !this.isExpired(cached)) {
      return cached.data as T
    }
    
    const data = await fetcher()
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: options?.ttl || this.ttl,
    })
    
    return data
  }
  
  invalidate(pattern: string) {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key)
      }
    }
  }
  
  private isExpired(entry: CacheEntry): boolean {
    return Date.now() - entry.timestamp > entry.ttl
  }
}
```

---

## 🚀 Deployment & Migration

### 1. Database Migration

```bash
# Create migration
supabase migration new add_staff_app_tables

# Apply migrations
supabase db push

# Generate TypeScript types
supabase gen types typescript --local > lib/database.types.ts
```

### 2. Environment Configuration

```bash
# .env.local (Development)
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# .env.production (Production)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
```

### 3. Health Monitoring

```typescript
// lib/monitoring/supabase-health.ts
export class SupabaseHealthMonitor {
  async checkHealth(): Promise<HealthStatus> {
    const checks = {
      database: await this.checkDatabase(),
      auth: await this.checkAuth(),
      storage: await this.checkStorage(),
      realtime: await this.checkRealtime(),
    }
    
    return {
      healthy: Object.values(checks).every(c => c),
      checks,
      timestamp: new Date(),
    }
  }
  
  private async checkDatabase(): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('salons')
        .select('id')
        .limit(1)
      return !error
    } catch {
      return false
    }
  }
  
  private async checkRealtime(): Promise<boolean> {
    return new Promise((resolve) => {
      const channel = this.supabase.channel('health-check')
      const timeout = setTimeout(() => resolve(false), 5000)
      
      channel
        .on('system', { event: '*' }, () => {
          clearTimeout(timeout)
          resolve(true)
          this.supabase.removeChannel(channel)
        })
        .subscribe()
    })
  }
}
```

---

## 📚 Best Practices

### Security
1. Always use RLS policies - never bypass
2. Validate JWT claims server-side
3. Use service role keys only in Edge Functions
4. Implement rate limiting on API calls
5. Audit sensitive operations

### Performance
1. Use specific select queries
2. Implement connection pooling
3. Cache frequently accessed data
4. Batch operations when possible
5. Use database functions for complex logic

### Reliability
1. Implement retry logic with exponential backoff
2. Handle offline scenarios gracefully
3. Use optimistic updates for better UX
4. Monitor real-time connection health
5. Implement proper error boundaries

### Japanese Compliance
1. Store all timestamps in JST
2. Format dates according to Japanese standards
3. Implement proper character encoding
4. Respect data privacy regulations (APPI)
5. Provide audit trails for compliance

---

*This implementation guide provides the foundation for building a robust, scalable, and secure multi-application system using Supabase as the backend infrastructure.*