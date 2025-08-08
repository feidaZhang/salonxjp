# SalonX Staff App Integration Plan
## Complete Implementation Strategy for Staff Progressive Web App
### Version 1.0 - January 2025

---

## 📋 Document Metadata

```yaml
document:
  type: "Staff App Integration Plan"
  version: "1.0.0"
  status: "COMPLETE"
  created_date: "2025-01-28"
  last_modified: "2025-01-28"
  scope:
    - "Architecture Integration"
    - "Authentication Flow"
    - "Data Access Patterns"
    - "Feature Implementation"
    - "Deployment Strategy"
  integration_points:
    - "Shared Supabase Backend"
    - "Real-time Sync with POS"
    - "Web Admin Configuration"
```

---

## 🎯 Executive Summary

The SalonX Staff App is a Progressive Web App (PWA) designed to empower salon staff with real-time access to their performance metrics, commission tracking, and client management tools. It integrates seamlessly with the existing POS Tablet and Web Admin Portal through a shared Supabase backend.

### Key Objectives
1. **Transparency**: Provide staff with clear visibility into their earnings and performance
2. **Engagement**: Increase staff motivation through real-time feedback
3. **Efficiency**: Streamline staff workflows with mobile-first design
4. **Security**: Ensure data access is properly restricted and audited
5. **Simplicity**: Avoid over-engineering while maintaining professional quality
6. **Cultural Compliance**: Japanese-only UI with complete cultural terminology adherence

---

## 🏗️ Architecture Integration

### System Position

```mermaid
graph TB
    subgraph "SalonX Ecosystem"
        subgraph "Data Layer"
            DB[(Supabase Database)]
            RT[Realtime Server]
            STORAGE[Object Storage]
        end
        
        subgraph "Applications"
            TABLET[POS Tablet<br/>Flutter]
            ADMIN[Web Admin<br/>Next.js]
            STAFF[Staff App<br/>Next.js PWA]
        end
        
        subgraph "User Roles"
            OWNER[Owner]
            MANAGER[Manager]
            STYLIST[Staff/Stylist]
        end
    end
    
    OWNER --> ADMIN
    OWNER --> TABLET
    MANAGER --> TABLET
    MANAGER --> ADMIN
    STYLIST --> TABLET
    STYLIST --> STAFF
    
    ADMIN -.->|Configure| DB
    TABLET -.->|Transact| DB
    STAFF -.->|Read| DB
    
    DB --> RT
    RT --> STAFF
    RT --> TABLET
    RT --> ADMIN
```

### Technology Stack

```yaml
frontend:
  framework: Next.js 14.1.0
  router: App Router
  language: TypeScript 5.3
  ui: 
    - Tailwind CSS 3.4
    - Custom mobile components
    - Radix UI primitives
    - Japanese-only interface (no English fallbacks)
  localization:
    - 100% Japanese text
    - Cultural terminology compliance (お客様, 様, 税込)
    - Japanese date/currency formatting
  state:
    - React Query 5.0 (server state)
    - React Context (auth state)
  pwa:
    - next-pwa 5.6
    - Workbox 7.0
    - View-only mode (no offline capabilities in MVP)
    - Installation prompts for mobile devices
    
backend:
  database: Shared Supabase instance
  auth: Supabase Auth (shared JWT, same users table)
  storage: Supabase Storage
  realtime: Supabase Realtime
  user_management: Uses existing users table with role differentiation
  
deployment:
  hosting: Custom domain deployment (separate Next.js app)
  domain: staff.salonx.jp
  ssl: Automatic SSL certificate
  cdn: Cloudflare for performance
```

---

## 🔐 Authentication & Authorization

### 1. Staff Invitation Flow

```mermaid
sequenceDiagram
    participant Owner
    participant WebAdmin
    participant Supabase
    participant Email
    participant Staff
    participant StaffApp
    
    Owner->>WebAdmin: Click "Invite to Staff App"
    WebAdmin->>Supabase: Create invitation record
    Supabase->>Email: Send invitation email
    Email->>Staff: Receive invitation link
    Staff->>StaffApp: Click registration link
    StaffApp->>StaffApp: Show registration form
    Staff->>StaffApp: Complete registration
    StaffApp->>Supabase: Create auth account
    Supabase->>Supabase: Link to staff record
    StaffApp->>Staff: Show onboarding
```

### 2. Authentication Implementation

```typescript
// app/auth/invitation/page.tsx
export default async function InvitationPage({ 
  searchParams 
}: { 
  searchParams: { token: string } 
}) {
  // Verify invitation token
  const { data: invitation } = await supabase
    .from('staff_invitations')
    .select('*, staff:staff_id(*), salon:salon_id(*)')
    .eq('token', searchParams.token)
    .eq('status', 'pending')
    .single()
  
  if (!invitation || isExpired(invitation.expires_at)) {
    return <InvitationExpired />
  }
  
  return (
    <InvitationForm 
      invitation={invitation}
      onSubmit={handleRegistration}
    />
  )
}

// lib/auth/registration.ts
async function handleRegistration(data: RegistrationData) {
  // Create Supabase auth account (uses shared users table with role differentiation)
  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        salon_id: invitation.salon_id,
        staff_id: invitation.staff_id,
        role: 'staff',
        full_name: invitation.staff.display_name
      }
    }
  })
  
  if (error) throw error
  
  // Create staff app access record
  await supabase.from('staff_app_access').insert({
    user_id: authData.user.id,
    salon_id: invitation.salon_id,
    enabled: true,
    features: invitation.enabled_features,
    agreement_accepted: true,
    agreement_accepted_at: new Date(),
    digital_signature: data.signature
  })
  
  // Update invitation status
  await supabase
    .from('staff_invitations')
    .update({ 
      status: 'accepted',
      accepted_at: new Date()
    })
    .eq('id', invitation.id)
  
  return authData
}
```

### 3. Device Management

```typescript
// lib/auth/device-manager.ts
export class DeviceManager {
  private readonly MAX_DEVICES = 3
  
  async registerDevice(): Promise<DeviceSession> {
    const deviceInfo = await this.getDeviceInfo()
    const userId = await this.getCurrentUserId()
    
    // Check current device count
    const { count } = await supabase
      .from('staff_app_sessions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_active', true)
    
    if (count >= this.MAX_DEVICES) {
      // Show device management screen
      throw new DeviceLimitError(
        'デバイス制限に達しました。既存のデバイスを削除してください。'
      )
    }
    
    // Register new device
    const { data: session } = await supabase
      .from('staff_app_sessions')
      .upsert({
        user_id: userId,
        device_id: deviceInfo.id,
        device_name: deviceInfo.name,
        device_type: deviceInfo.type,
        browser: deviceInfo.browser,
        os_version: deviceInfo.os,
        is_active: true,
        last_active_at: new Date()
      })
      .select()
      .single()
    
    // Store device ID locally
    localStorage.setItem('device_id', session.device_id)
    
    return session
  }
  
  private async getDeviceInfo(): Promise<DeviceInfo> {
    const ua = new UAParser()
    const result = ua.getResult()
    
    return {
      id: await this.getOrCreateDeviceId(),
      name: `${result.device.model || result.browser.name} on ${result.os.name}`,
      type: this.getDeviceType(result),
      browser: result.browser.name,
      os: `${result.os.name} ${result.os.version}`
    }
  }
}
```

---

## 📊 Data Access Patterns

### 1. Row Level Security Configuration

```sql
-- Staff can only see their own data
CREATE POLICY "Staff own data access" ON commission_calculations
  FOR SELECT USING (
    user_id = auth.uid() OR
    -- Owners can see all staff data
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND role = 'owner'
      AND salon_id = commission_calculations.salon_id
    )
  );

-- Staff can view limited client information
CREATE POLICY "Staff client access" ON clients
  FOR SELECT USING (
    salon_id = auth.salon_id() AND
    -- Only assigned clients or clients they've served
    (
      assigned_staff = (SELECT id FROM staff WHERE user_id = auth.uid())
      OR
      id IN (
        SELECT DISTINCT client_id 
        FROM appointments 
        WHERE staff_id = (SELECT id FROM staff WHERE user_id = auth.uid())
        AND appointment_date >= CURRENT_DATE - INTERVAL '6 months'
      )
    )
  );

-- Staff cannot modify critical data
CREATE POLICY "Staff read only" ON services
  FOR SELECT USING (salon_id = auth.salon_id());

CREATE POLICY "Staff read only" ON products
  FOR SELECT USING (salon_id = auth.salon_id());

-- Staff can update their own profile
CREATE POLICY "Staff profile update" ON staff
  FOR UPDATE USING (user_id = auth.uid())
  WITH CHECK (
    -- Can only update certain fields
    user_id = auth.uid() AND
    -- Prevent role escalation
    role = OLD.role AND
    salon_id = OLD.salon_id
  );
```

### 2. Data Access Service

```typescript
// lib/data/staff-data-service.ts
export class StaffDataService {
  private supabase: SupabaseClient
  private userId: string
  private salonId: string
  
  // Get dashboard metrics
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const today = new Date()
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    
    // Get today's performance
    const { data: todayData } = await this.supabase
      .rpc('get_staff_daily_metrics', {
        p_user_id: this.userId,
        p_date: today.toISOString()
      })
    
    // Get monthly performance
    const { data: monthlyData } = await this.supabase
      .rpc('get_staff_monthly_metrics', {
        p_user_id: this.userId,
        p_year: today.getFullYear(),
        p_month: today.getMonth() + 1
      })
    
    // Get upcoming appointments
    const { data: appointments } = await this.supabase
      .from('appointments')
      .select(`
        id,
        start_time,
        end_time,
        client:clients(family_name, given_name),
        services:appointment_services(
          service:services(name)
        )
      `)
      .eq('staff_id', await this.getStaffId())
      .eq('appointment_date', today.toISOString().split('T')[0])
      .gte('start_time', new Date().toISOString())
      .order('start_time')
      .limit(5)
    
    return {
      today: {
        sales: todayData?.total_sales || 0,
        services: todayData?.service_count || 0,
        commission: todayData?.commission_amount || 0
      },
      month: {
        sales: monthlyData?.total_sales || 0,
        services: monthlyData?.service_count || 0,
        commission: monthlyData?.commission_amount || 0,
        rank: monthlyData?.rank || 0
      },
      upcomingAppointments: appointments || []
    }
  }
  
  // Get commission details
  async getCommissionDetails(
    year: number,
    month: number
  ): Promise<CommissionDetails> {
    const { data: calculation } = await this.supabase
      .from('commission_calculations')
      .select('*')
      .eq('user_id', this.userId)
      .eq('year', year)
      .eq('month', month)
      .single()
    
    if (!calculation) {
      return null
    }
    
    // Parse calculation details for transparency
    const details = calculation.calculation_details as any[]
    const byCategory = this.groupByCategory(details)
    const byDate = this.groupByDate(details)
    
    return {
      summary: {
        totalSales: calculation.total_sales,
        serviceCommission: calculation.service_commission,
        productCommission: calculation.product_commission,
        tierBonus: calculation.tier_bonus,
        totalCommission: calculation.total_commission
      },
      breakdown: {
        byCategory,
        byDate,
        details: details.map(d => ({
          date: d.date,
          service: d.service_name,
          amount: d.amount,
          rate: d.commission_rate,
          commission: d.commission_amount
        }))
      },
      status: calculation.status,
      paidAt: calculation.paid_at
    }
  }
  
  // Get assigned clients
  async getClients(options: ClientQueryOptions): Promise<ClientList> {
    let query = this.supabase
      .from('clients')
      .select('*', { count: 'exact' })
      .eq('salon_id', this.salonId)
    
    // Apply filters based on staff access
    if (options.assignedOnly) {
      query = query.eq('assigned_staff', await this.getStaffId())
    }
    
    if (options.search) {
      query = query.or(`
        family_name.ilike.%${options.search}%,
        given_name.ilike.%${options.search}%,
        family_name_kana.ilike.%${options.search}%,
        given_name_kana.ilike.%${options.search}%
      `)
    }
    
    // Pagination
    const { data, count } = await query
      .range(
        options.offset || 0,
        (options.offset || 0) + (options.limit || 20) - 1
      )
      .order('last_visit_date', { ascending: false })
    
    return {
      clients: data || [],
      total: count || 0,
      hasMore: count > (options.offset || 0) + (options.limit || 20)
    }
  }
}
```

---

## 🎨 User Interface Design

### 1. Mobile-First Layout

```tsx
// app/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="bg-gray-50 safe-top safe-bottom">
        <Providers>
          <MobileNavigation />
          <main className="pb-16 min-h-screen">
            {children}
          </main>
          <BottomTabBar />
        </Providers>
      </body>
    </html>
  )
}

// components/navigation/BottomTabBar.tsx
export function BottomTabBar() {
  const pathname = usePathname()
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-bottom">
      <div className="flex justify-around items-center h-16">
        <TabItem
          href="/dashboard"
          icon={<HomeIcon />}
          label="ホーム"
          active={pathname === '/dashboard'}
        />
        <TabItem
          href="/commissions"
          icon={<YenIcon />}
          label="歩合"
          active={pathname.startsWith('/commissions')}
        />
        <TabItem
          href="/clients"
          icon={<UsersIcon />}
          label="お客様"
          active={pathname.startsWith('/clients')}
        />
        <TabItem
          href="/schedule"
          icon={<CalendarIcon />}
          label="予定"
          active={pathname.startsWith('/schedule')}
        />
        <TabItem
          href="/profile"
          icon={<UserIcon />}
          label="プロフィール"
          active={pathname.startsWith('/profile')}
        />
      </div>
    </nav>
  )
}
```

### 2. Key Screens

#### Dashboard Screen
```tsx
// app/dashboard/page.tsx
export default async function DashboardPage() {
  return (
    <div className="p-4 space-y-4">
      {/* Welcome Header */}
      <header className="bg-white rounded-lg p-4 shadow-sm">
        <h1 className="text-lg font-bold">こんにちは、{userName}さん</h1>
        <p className="text-sm text-gray-600">{formatDate(new Date())}</p>
      </header>
      
      {/* Today's Performance */}
      <section className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-md font-semibold mb-3">本日の実績</h2>
        <div className="grid grid-cols-3 gap-4">
          <MetricCard
            label="売上"
            value="¥45,000"
            change="+15%"
            trend="up"
          />
          <MetricCard
            label="施術"
            value="8件"
            change="+2"
            trend="up"
          />
          <MetricCard
            label="歩合"
            value="¥11,250"
            change="+15%"
            trend="up"
          />
        </div>
      </section>
      
      {/* Monthly Progress */}
      <section className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-md font-semibold mb-3">今月の進捗</h2>
        <ProgressBar
          current={850000}
          target={1000000}
          label="目標まであと¥150,000"
        />
        <div className="mt-3 flex justify-between text-sm">
          <span className="text-gray-600">現在: ¥850,000</span>
          <span className="text-gray-600">目標: ¥1,000,000</span>
        </div>
      </section>
      
      {/* Upcoming Appointments */}
      <section className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-md font-semibold mb-3">次の予約</h2>
        <AppointmentList appointments={upcomingAppointments} />
      </section>
      
      {/* Recent Reviews */}
      <section className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-md font-semibold mb-3">最新のレビュー</h2>
        <ReviewSummary
          rating={4.8}
          count={23}
          recent={recentReviews}
        />
      </section>
    </div>
  )
}
```

#### Commission Detail Screen
```tsx
// app/commissions/[year]/[month]/page.tsx
export default async function CommissionDetailPage({
  params
}: {
  params: { year: string; month: string }
}) {
  const commission = await getCommissionDetails(
    parseInt(params.year),
    parseInt(params.month)
  )
  
  return (
    <div className="p-4 space-y-4">
      {/* Summary Card */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6">
        <h1 className="text-lg font-bold mb-2">
          {params.year}年{params.month}月の歩合
        </h1>
        <div className="text-3xl font-bold">
          ¥{commission.summary.totalCommission.toLocaleString()}
        </div>
        <div className="mt-2 text-sm opacity-90">
          売上: ¥{commission.summary.totalSales.toLocaleString()}
        </div>
      </div>
      
      {/* Breakdown */}
      <section className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-md font-semibold mb-3">内訳</h2>
        <div className="space-y-2">
          <BreakdownItem
            label="サービス歩合"
            amount={commission.summary.serviceCommission}
            percentage={25}
          />
          <BreakdownItem
            label="商品販売歩合"
            amount={commission.summary.productCommission}
            percentage={10}
          />
          <BreakdownItem
            label="達成ボーナス"
            amount={commission.summary.tierBonus}
            percentage={5}
          />
        </div>
      </section>
      
      {/* Daily Chart */}
      <section className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-md font-semibold mb-3">日別推移</h2>
        <DailyCommissionChart data={commission.breakdown.byDate} />
      </section>
      
      {/* Detailed List */}
      <section className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-md font-semibold mb-3">詳細</h2>
        <CommissionDetailList items={commission.breakdown.details} />
      </section>
    </div>
  )
}
```

---

## 🔄 Real-time Features

### 1. Real-time Notifications

```typescript
// lib/realtime/notification-manager.ts
export class NotificationManager {
  private channel: RealtimeChannel
  private permission: NotificationPermission = 'default'
  
  async initialize(userId: string) {
    // Request notification permission
    if ('Notification' in window) {
      this.permission = await Notification.requestPermission()
    }
    
    // Subscribe to personal channel
    this.channel = supabase
      .channel(`staff:${userId}`)
      .on('broadcast', { event: 'notification' }, (payload) => {
        this.handleNotification(payload.payload)
      })
      .subscribe()
  }
  
  private handleNotification(notification: StaffNotification) {
    // Update UI
    this.updateNotificationBadge()
    this.showInAppNotification(notification)
    
    // Show browser notification if permitted
    if (this.permission === 'granted' && document.hidden) {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        tag: notification.id,
        data: notification.data
      })
    }
  }
  
  private showInAppNotification(notification: StaffNotification) {
    // Toast notification
    toast.custom((t) => (
      <NotificationToast
        notification={notification}
        onDismiss={() => toast.dismiss(t.id)}
      />
    ))
  }
}
```

### 2. Live Dashboard Updates

```typescript
// hooks/useRealtimeDashboard.ts
export function useRealtimeDashboard() {
  const queryClient = useQueryClient()
  const [metrics, setMetrics] = useState<DashboardMetrics>()
  
  useEffect(() => {
    const channel = supabase
      .channel('dashboard-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'transactions',
          filter: `staff_id=eq.${staffId}`
        },
        (payload) => {
          // Update metrics optimistically
          setMetrics(prev => ({
            ...prev,
            today: {
              ...prev.today,
              sales: prev.today.sales + payload.new.total_amount,
              services: prev.today.services + 1
            }
          }))
          
          // Invalidate and refetch
          queryClient.invalidateQueries(['dashboard'])
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `staff_id=eq.${staffId}`
        },
        () => {
          // Refetch appointments
          queryClient.invalidateQueries(['appointments'])
        }
      )
      .subscribe()
    
    return () => {
      supabase.removeChannel(channel)
    }
  }, [staffId])
  
  return metrics
}
```

---

## 🚀 Progressive Web App Features

### 1. Service Worker Configuration

```javascript
// public/sw.js
const CACHE_NAME = 'salonx-staff-v1'
const urlsToCache = [
  '/',
  '/dashboard',
  '/commissions',
  '/clients',
  '/offline'
]

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  )
})

// Fetch event with offline fallback
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response
        }
        
        // Clone the request
        const fetchRequest = event.request.clone()
        
        return fetch(fetchRequest).then((response) => {
          // Check if valid response
          if (!response || response.status !== 200) {
            return response
          }
          
          // Clone the response
          const responseToCache = response.clone()
          
          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache)
            })
          
          return response
        })
      })
      .catch(() => {
        // Offline fallback
        return caches.match('/offline')
      })
  )
})

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-commissions') {
    event.waitUntil(syncCommissions())
  }
})
```

### 2. Web App Manifest

```json
{
  "name": "SalonX Staff",
  "short_name": "SalonX",
  "description": "スタッフ専用アプリ",
  "start_url": "/dashboard",
  "display": "standalone",
  "orientation": "portrait",
  "theme_color": "#3B82F6",
  "background_color": "#ffffff",
  "icons": [
    {
      "src": "/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png"
    },
    {
      "src": "/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png"
    },
    {
      "src": "/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png"
    },
    {
      "src": "/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "screenshots": [
    {
      "src": "/screenshot-dashboard.png",
      "sizes": "1170x2532",
      "type": "image/png"
    },
    {
      "src": "/screenshot-commission.png",
      "sizes": "1170x2532",
      "type": "image/png"
    }
  ],
  "categories": ["business", "productivity"],
  "lang": "ja"
}
```

---

## 📦 Deployment Strategy

### 1. Build Configuration

```yaml
# render.yaml
services:
  - type: web
    name: salonx-staff-app
    env: node
    buildCommand: pnpm install && pnpm build
    startCommand: pnpm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: NEXT_PUBLIC_SUPABASE_URL
        fromDatabase:
          name: supabase
          property: url
      - key: NEXT_PUBLIC_SUPABASE_ANON_KEY
        fromDatabase:
          name: supabase
          property: anonKey
    domains:
      - staff.salonx.jp
    healthCheckPath: /api/health
```

### 2. Environment Configuration

```bash
# .env.production
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_APP_URL=https://staff.salonx.jp

# Security headers
NEXT_PUBLIC_CSP="default-src 'self'; script-src 'self' 'unsafe-inline';"
NEXT_PUBLIC_PERMISSIONS_POLICY="camera=(), microphone=(), geolocation=()"
```

### 3. CI/CD Pipeline

```yaml
# .github/workflows/deploy-staff-app.yml
name: Deploy Staff App

on:
  push:
    branches: [main]
    paths:
      - 'apps/staff-app/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install pnpm
        run: npm install -g pnpm
        
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
        
      - name: Run tests
        run: pnpm test:staff-app
        
      - name: Build application
        run: pnpm build:staff-app
        
      - name: Deploy to Render
        env:
          RENDER_API_KEY: ${{ secrets.RENDER_API_KEY }}
        run: |
          curl -X POST \
            -H "Authorization: Bearer $RENDER_API_KEY" \
            https://api.render.com/v1/services/$SERVICE_ID/deploys
```

---

## 🧪 Testing Strategy

### 1. Unit Tests

```typescript
// __tests__/commission-calculation.test.ts
describe('Commission Calculation', () => {
  it('should calculate service commission correctly', () => {
    const service = {
      amount: 10000,
      commissionRate: 0.25
    }
    
    expect(calculateCommission(service)).toBe(2500)
  })
  
  it('should apply tier bonus correctly', () => {
    const monthlySales = 1200000
    const tierRules = [
      { threshold: 1000000, bonus: 0.05 }
    ]
    
    expect(calculateTierBonus(monthlySales, tierRules)).toBe(60000)
  })
})
```

### 2. Integration Tests

```typescript
// __tests__/staff-dashboard.integration.test.tsx
describe('Staff Dashboard Integration', () => {
  it('should load dashboard metrics for authenticated staff', async () => {
    const { getByText } = render(<DashboardPage />)
    
    await waitFor(() => {
      expect(getByText(/本日の実績/)).toBeInTheDocument()
      expect(getByText(/¥/)).toBeInTheDocument()
    })
  })
  
  it('should update metrics in real-time', async () => {
    const { rerender } = render(<DashboardPage />)
    
    // Simulate real-time event
    act(() => {
      mockRealtimeEvent('transaction_created', {
        amount: 5000,
        staff_id: currentStaffId
      })
    })
    
    await waitFor(() => {
      expect(screen.getByText(/¥5,000/)).toBeInTheDocument()
    })
  })
})
```

---

## 📋 Implementation Roadmap

### Phase 1: Foundation (Week 1)
- [x] Project setup with Next.js 14
- [ ] Supabase integration
- [ ] Authentication flow
- [ ] PWA configuration
- [ ] Basic navigation

### Phase 2: Core Features (Week 2-3)
- [ ] Dashboard implementation
- [ ] Commission tracking
- [ ] Client management
- [ ] Schedule view
- [ ] Profile management

### Phase 3: Real-time & Notifications (Week 4)
- [ ] WebSocket integration
- [ ] Push notifications
- [ ] Live updates
- [ ] Offline support

### Phase 4: Polish & Testing (Week 5)
- [ ] UI/UX refinement
- [ ] Performance optimization
- [ ] Security audit
- [ ] User testing
- [ ] Bug fixes

### Phase 5: Deployment (Week 6)
- [ ] Production setup
- [ ] Domain configuration
- [ ] SSL certificates
- [ ] Monitoring setup
- [ ] Soft launch

---

## 🔒 Security Considerations

### Data Access
- Staff can only view their own performance data
- Client information is limited to assigned/served customers
- No access to financial settings or other staff's commissions
- All actions are audit logged

### Authentication
- JWT tokens with salon_id and role claims
- Device fingerprinting and limiting
- Session timeout after inactivity
- Biometric authentication support on mobile

### Privacy
- Client photos require explicit consent
- Personal data is encrypted at rest
- APPI compliance for Japanese privacy laws
- Data retention policies enforced

---

## 📊 Success Metrics

### Technical KPIs
- Page load time < 2 seconds
- Time to interactive < 3 seconds
- Lighthouse score > 90
- 99.9% uptime
- < 1% error rate

### Business KPIs
- 80% staff adoption rate
- Daily active usage > 70%
- User satisfaction > 4.5/5
- Support ticket reduction 30%
- Commission calculation accuracy 100%

---

*This integration plan provides a complete roadmap for implementing the SalonX Staff App as a seamless part of the existing ecosystem.*