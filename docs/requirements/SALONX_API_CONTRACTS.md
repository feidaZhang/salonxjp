# SalonX API & Integration Contracts
## Complete REST API, WebSocket, and External Service Specifications
### Version 1.0 - January 2025

---

## 📋 Document Metadata

```yaml
document:
  type: "API & Integration Contracts"
  version: "1.0.0"
  status: "COMPLETE"
  created_date: "2025-01-28"
  last_modified: "2025-01-28"
  scope:
    - "REST API Endpoints"
    - "WebSocket Events"
    - "Supabase RPC Functions"
    - "Edge Functions"
    - "External Service Integrations"
  applications:
    - "POS Tablet App"
    - "Web Admin Portal"
    - "Staff App"
```

---

## 🌐 API Overview

### Base URLs

```yaml
production:
  api: "https://api.salonx.jp/v1"
  supabase: "https://your-project.supabase.co"
  websocket: "wss://your-project.supabase.co/realtime/v1"
  
staging:
  api: "https://staging-api.salonx.jp/v1"
  supabase: "https://staging-project.supabase.co"
  websocket: "wss://staging-project.supabase.co/realtime/v1"
  
development:
  api: "http://localhost:3000/api/v1"
  supabase: "http://localhost:54321"
  websocket: "ws://localhost:54321/realtime/v1"
```

### Authentication

```yaml
authentication:
  type: "Bearer Token (JWT)"
  header: "Authorization: Bearer {token}"
  token_structure:
    iss: "https://your-project.supabase.co/auth/v1"
    sub: "{user_id}"
    aud: "authenticated"
    exp: "{expiration_timestamp}"
    iat: "{issued_at_timestamp}"
    app_metadata:
      salon_id: "{salon_id}"
      role: "owner | manager | staff"
    user_metadata:
      full_name: "{user_name}"
      email: "{user_email}"
```

---

## 📡 REST API Endpoints

### 1. Authentication Endpoints

#### POST /auth/login
```yaml
description: "Authenticate user and receive JWT token"
access: "Public"
request:
  body:
    email: string
    password: string
    device_info?: {
      device_id: string
      device_type: "tablet" | "web" | "mobile"
      app_version?: string
    }
response:
  200:
    user: User
    session: {
      access_token: string
      refresh_token: string
      expires_at: timestamp
    }
    salon: SalonProfile
  401:
    error: "Invalid credentials"
  429:
    error: "Too many attempts"
```

#### POST /auth/refresh
```yaml
description: "Refresh access token"
access: "Authenticated"
request:
  body:
    refresh_token: string
response:
  200:
    access_token: string
    expires_at: timestamp
  401:
    error: "Invalid refresh token"
```

#### POST /auth/logout
```yaml
description: "Invalidate session"
access: "Authenticated"
response:
  200:
    message: "Logged out successfully"
```

### 2. Salon Management Endpoints

#### GET /salons/{salon_id}
```yaml
description: "Get salon profile"
access: "Authenticated (salon member)"
response:
  200:
    salon: {
      id: uuid
      name: string
      phone: string
      address: string
      business_hours: object
      settings: object
      subscription_status: string
    }
```

#### PATCH /salons/{salon_id}
```yaml
description: "Update salon settings"
access: "Owner only"
request:
  body:
    name?: string
    phone?: string
    business_hours?: object
    settings?: object
response:
  200:
    salon: SalonProfile
  403:
    error: "Owner access required"
```

### 3. Staff Management Endpoints

#### GET /staff
```yaml
description: "List all staff members"
access: "Authenticated (salon member)"
parameters:
  query:
    salon_id: uuid
    status?: "active" | "inactive" | "all"
    role?: "owner" | "manager" | "staff"
response:
  200:
    staff: Staff[]
    total: number
```

#### POST /staff
```yaml
description: "Create new staff member"
access: "Owner/Manager"
request:
  body:
    email: string
    full_name: string
    role: "manager" | "staff"
    employee_id: string
    commission_rate?: number
response:
  201:
    staff: Staff
    invitation_sent: boolean
```

#### PATCH /staff/{staff_id}
```yaml
description: "Update staff information"
access: "Owner/Manager or Self"
request:
  body:
    full_name?: string
    role?: string
    commission_rate?: number
    permissions?: object
response:
  200:
    staff: Staff
```

### 4. Customer Management Endpoints

#### GET /customers
```yaml
description: "List customers with filters"
access: "Authenticated"
parameters:
  query:
    salon_id: uuid
    search?: string
    tags?: string[]
    assigned_staff?: uuid
    limit?: number
    offset?: number
response:
  200:
    customers: Customer[]
    total: number
    has_more: boolean
```

#### POST /customers
```yaml
description: "Create new customer"
access: "Authenticated"
request:
  body:
    family_name: string
    given_name: string
    family_name_kana: string
    given_name_kana: string
    phone?: string
    email?: string
    birth_date?: date
    notes?: string
response:
  201:
    customer: Customer
```

#### GET /customers/{customer_id}
```yaml
description: "Get customer details with history"
access: "Authenticated"
response:
  200:
    customer: Customer
    visit_history: Visit[]
    notes: Note[]
    photos: Photo[]
    total_spent: number
    average_spend: number
```

### 5. Appointment Endpoints

#### GET /appointments
```yaml
description: "List appointments"
access: "Authenticated"
parameters:
  query:
    salon_id: uuid
    date?: date
    start_date?: date
    end_date?: date
    staff_id?: uuid
    customer_id?: uuid
    status?: "pending" | "confirmed" | "completed" | "cancelled"
response:
  200:
    appointments: Appointment[]
    total: number
```

#### POST /appointments
```yaml
description: "Create appointment"
access: "Authenticated"
request:
  body:
    customer_id: uuid
    staff_id: uuid
    services: uuid[]
    appointment_date: date
    start_time: time
    notes?: string
response:
  201:
    appointment: Appointment
  409:
    error: "Time slot not available"
```

#### PATCH /appointments/{appointment_id}
```yaml
description: "Update appointment"
access: "Authenticated"
request:
  body:
    start_time?: time
    staff_id?: uuid
    services?: uuid[]
    status?: string
response:
  200:
    appointment: Appointment
```

#### POST /appointments/{appointment_id}/check-in
```yaml
description: "Check in customer"
access: "Authenticated"
response:
  200:
    appointment: Appointment
    checked_in_at: timestamp
```

### 6. Transaction Endpoints

#### GET /transactions
```yaml
description: "List transactions"
access: "Authenticated"
parameters:
  query:
    salon_id: uuid
    date?: date
    start_date?: date
    end_date?: date
    staff_id?: uuid
    payment_status?: string
response:
  200:
    transactions: Transaction[]
    total_amount: number
    total_count: number
```

#### POST /transactions
```yaml
description: "Create transaction"
access: "Authenticated"
request:
  body:
    customer_id?: uuid
    appointment_id?: uuid
    items: [{
      type: "service" | "product"
      id: uuid
      quantity: number
      unit_price: number
      performed_by?: uuid
    }]
    payment_method: "cash" | "card" | "other"
    discount_amount?: number
response:
  201:
    transaction: Transaction
    receipt_url: string
```

#### POST /transactions/{transaction_id}/void
```yaml
description: "Void transaction"
access: "Manager/Owner"
request:
  body:
    reason: string
response:
  200:
    transaction: Transaction
    voided_at: timestamp
```

### 7. Inventory Endpoints

#### GET /inventory
```yaml
description: "List inventory items"
access: "Authenticated"
parameters:
  query:
    salon_id: uuid
    category?: string
    low_stock?: boolean
response:
  200:
    products: Product[]
    low_stock_count: number
```

#### PATCH /inventory/{product_id}
```yaml
description: "Update inventory"
access: "Authenticated"
request:
  body:
    current_stock?: number
    minimum_stock?: number
    adjustment_reason?: string
response:
  200:
    product: Product
    movement_recorded: boolean
```

#### GET /inventory/movements
```yaml
description: "Get inventory movement history"
access: "Authenticated"
parameters:
  query:
    product_id?: uuid
    start_date?: date
    end_date?: date
    type?: string
response:
  200:
    movements: InventoryMovement[]
```

### 8. Analytics Endpoints

#### GET /analytics/dashboard
```yaml
description: "Get dashboard metrics"
access: "Authenticated"
parameters:
  query:
    salon_id: uuid
    date?: date
    period?: "day" | "week" | "month" | "year"
response:
  200:
    metrics: {
      revenue: number
      transactions: number
      appointments: number
      new_customers: number
      average_ticket: number
      occupancy_rate: number
    }
    trends: {
      revenue_change: number
      customer_change: number
    }
```

#### GET /analytics/reports/{report_type}
```yaml
description: "Generate specific report"
access: "Owner/Manager"
parameters:
  path:
    report_type: "sales" | "staff" | "inventory" | "customers"
  query:
    start_date: date
    end_date: date
    format?: "json" | "csv" | "pdf"
response:
  200:
    report: Report
    download_url?: string
```

### 9. Commission Endpoints (Staff App)

#### GET /commissions
```yaml
description: "Get commission calculations"
access: "Authenticated (staff or owner)"
parameters:
  query:
    user_id?: uuid
    year: number
    month?: number
response:
  200:
    commissions: Commission[]
    total: number
    breakdown: {
      services: number
      products: number
      bonuses: number
    }
```

#### POST /commissions/calculate
```yaml
description: "Trigger commission calculation"
access: "Owner only"
request:
  body:
    salon_id: uuid
    year: number
    month: number
response:
  202:
    job_id: string
    status: "processing"
```

### 10. Review Endpoints (Staff App)

#### GET /reviews
```yaml
description: "Get staff reviews"
access: "Authenticated"
parameters:
  query:
    staff_id?: uuid
    rating?: number
    limit?: number
response:
  200:
    reviews: Review[]
    average_rating: number
    total: number
```

#### POST /reviews/{review_id}/response
```yaml
description: "Respond to review"
access: "Staff (own reviews)"
request:
  body:
    response: string
response:
  200:
    review: Review
```

---

## 🔌 WebSocket Events

### Connection

```javascript
// Connection URL
const ws = new WebSocket('wss://your-project.supabase.co/realtime/v1/websocket?apikey={anon_key}&vsn=1.0.0')

// Authentication
ws.send(JSON.stringify({
  topic: "realtime:*",
  event: "phx_join",
  payload: {
    access_token: "{jwt_token}"
  },
  ref: "1"
}))
```

### Channel Subscriptions

#### Salon Channel
```javascript
// Subscribe to salon-wide events
{
  topic: "realtime:salon:{salon_id}",
  event: "phx_join",
  payload: {},
  ref: "2"
}

// Events
- config_update: System configuration changed
- announcement: Salon-wide announcement
- emergency: Emergency notification
```

#### Appointments Channel
```javascript
// Subscribe to appointment changes
{
  topic: "realtime:appointments:{salon_id}",
  event: "phx_join",
  payload: {
    config: {
      postgres_changes: [{
        event: "*",
        schema: "public",
        table: "appointments",
        filter: "salon_id=eq.{salon_id}"
      }]
    }
  },
  ref: "3"
}

// Events
- INSERT: New appointment created
- UPDATE: Appointment modified
- DELETE: Appointment cancelled
```

#### Presence Channel
```javascript
// Track online users
{
  topic: "realtime:presence:{salon_id}",
  event: "phx_join",
  payload: {
    config: {
      presence: {
        key: "{user_id}"
      }
    }
  },
  ref: "4"
}

// Track user presence
{
  topic: "realtime:presence:{salon_id}",
  event: "presence",
  payload: {
    event: "track",
    payload: {
      user_id: "{user_id}",
      name: "{user_name}",
      device: "tablet",
      online_at: "{timestamp}"
    }
  }
}
```

### Event Payload Formats

#### Database Change Event
```json
{
  "topic": "realtime:appointments:{salon_id}",
  "event": "postgres_changes",
  "payload": {
    "data": {
      "commit_timestamp": "2025-01-28T10:00:00Z",
      "eventType": "INSERT",
      "schema": "public",
      "table": "appointments",
      "new": {
        "id": "uuid",
        "customer_id": "uuid",
        "staff_id": "uuid",
        "start_time": "2025-01-28T14:00:00Z"
      },
      "old": {}
    }
  }
}
```

#### Custom Broadcast Event
```json
{
  "topic": "realtime:salon:{salon_id}",
  "event": "broadcast",
  "payload": {
    "event": "staff_notification",
    "payload": {
      "type": "commission_updated",
      "message": "1月の歩合が更新されました",
      "data": {
        "month": 1,
        "year": 2025,
        "amount": 150000
      }
    }
  }
}
```

---

## 🔧 Supabase RPC Functions

### Database Functions

#### get_dashboard_metrics
```sql
-- Function signature
CREATE OR REPLACE FUNCTION get_dashboard_metrics(
  p_salon_id UUID,
  p_date DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  revenue NUMERIC,
  transactions INTEGER,
  appointments INTEGER,
  new_customers INTEGER,
  average_ticket NUMERIC
)

-- Usage
SELECT * FROM get_dashboard_metrics('salon_id', '2025-01-28');
```

#### calculate_staff_commissions
```sql
-- Function signature
CREATE OR REPLACE FUNCTION calculate_staff_commissions(
  p_salon_id UUID,
  p_year INTEGER,
  p_month INTEGER
)
RETURNS TABLE (
  staff_id UUID,
  total_sales NUMERIC,
  commission_amount NUMERIC,
  breakdown JSONB
)

-- Usage
SELECT * FROM calculate_staff_commissions('salon_id', 2025, 1);
```

#### check_appointment_availability
```sql
-- Function signature
CREATE OR REPLACE FUNCTION check_appointment_availability(
  p_staff_id UUID,
  p_date DATE,
  p_start_time TIME,
  p_duration INTEGER
)
RETURNS BOOLEAN

-- Usage
SELECT check_appointment_availability('staff_id', '2025-01-28', '14:00', 90);
```

#### get_customer_history
```sql
-- Function signature
CREATE OR REPLACE FUNCTION get_customer_history(
  p_customer_id UUID,
  p_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
  visit_date DATE,
  services TEXT[],
  staff_name TEXT,
  total_amount NUMERIC,
  notes TEXT
)

-- Usage
SELECT * FROM get_customer_history('customer_id', 20);
```

---

## ⚡ Edge Functions

### 1. Process Payment

```typescript
// /functions/process-payment/index.ts
interface PaymentRequest {
  transaction_id: string
  amount: number
  method: 'card' | 'ic_card' | 'qr_code'
  provider: 'adyen' | 'stripe'
  token?: string
}

interface PaymentResponse {
  success: boolean
  payment_id?: string
  error?: string
}

// Endpoint
POST /functions/v1/process-payment
Authorization: Bearer {token}
Content-Type: application/json

// Request
{
  "transaction_id": "uuid",
  "amount": 5500,
  "method": "card",
  "provider": "adyen",
  "token": "payment_token"
}

// Response
{
  "success": true,
  "payment_id": "pay_12345",
  "receipt_url": "https://..."
}
```

### 2. Send Notification

```typescript
// /functions/send-notification/index.ts
interface NotificationRequest {
  type: 'email' | 'sms' | 'push' | 'line'
  recipient: string
  template: string
  data: Record<string, any>
}

// Endpoint
POST /functions/v1/send-notification
Authorization: Bearer {token}

// Request
{
  "type": "email",
  "recipient": "customer@example.com",
  "template": "appointment_reminder",
  "data": {
    "customer_name": "田中 太郎 様",
    "appointment_date": "2025年1月28日",
    "service": "カット",
    "staff": "山田"
  }
}
```

### 3. Generate Report

```typescript
// /functions/generate-report/index.ts
interface ReportRequest {
  salon_id: string
  report_type: string
  start_date: string
  end_date: string
  format: 'pdf' | 'excel' | 'csv'
}

// Endpoint
POST /functions/v1/generate-report
Authorization: Bearer {token}

// Request
{
  "salon_id": "uuid",
  "report_type": "monthly_sales",
  "start_date": "2025-01-01",
  "end_date": "2025-01-31",
  "format": "pdf"
}

// Response
{
  "job_id": "job_123",
  "status": "processing",
  "estimated_time": 30,
  "callback_url": "https://..."
}
```

---

## 🔗 External Service Integrations

### 1. Staff App Webhooks (Commission Updates)

```yaml
endpoints:
  commission_update_webhook:
    method: POST
    url: https://staff.salonx.jp/api/webhooks/commission-update
    authentication: HMAC-SHA256
    rate_limit: "100 requests/min"
    headers:
      Content-Type: "application/json"
      X-Webhook-Signature: "{hmac_signature}"
      X-Webhook-Timestamp: "{iso_timestamp}"
    payload:
      event: "transaction.completed" | "transaction.refunded"
      timestamp: string # ISO 8601
      salon_id: string
      staff_id: string
      transaction_id: string
      commission_data:
        services:
          - service_id: string
            service_name: string
            amount: number
            commission_rate: number
            commission_amount: number
        products:
          - product_id: string
            product_name: string
            amount: number
            commission_rate: number
            commission_amount: number
        total_commission: number
      signature: string # HMAC-SHA256
    
    retry_policy:
      max_attempts: 3
      backoff: exponential # [1s, 3s, 9s]
      timeout: 5000ms
    
    responses:
      200:
        description: "Webhook processed successfully"
        body:
          success: true
          message: "歩合データを更新しました"
      401:
        description: "Invalid signature or expired timestamp"
        body:
          error: "Unauthorized"
          message: "署名の検証に失敗しました"
      429:
        description: "Rate limit exceeded"
        body:
          error: "Too Many Requests"
          message: "レート制限に達しました。しばらくお待ちください。"
      500:
        description: "Server error"
        body:
          error: "Internal Server Error"
          message: "サーバーエラーが発生しました"
```

### 2. Stripe (Subscription Billing)

```yaml
endpoints:
  create_customer:
    method: POST
    url: https://api.stripe.com/v1/customers
    headers:
      Authorization: "Bearer {stripe_secret_key}"
    body:
      email: string
      name: string
      metadata:
        salon_id: string
        
  create_subscription:
    method: POST
    url: https://api.stripe.com/v1/subscriptions
    body:
      customer: string
      items:
        - price: string
      metadata:
        salon_id: string
        plan: "starter" | "professional"
        
  webhook_events:
    - customer.subscription.created
    - customer.subscription.updated
    - customer.subscription.deleted
    - invoice.payment_succeeded
    - invoice.payment_failed
```

### 2. Adyen (Payment Processing)

```yaml
endpoints:
  create_payment:
    method: POST
    url: https://checkout-test.adyen.com/v69/payments
    headers:
      X-API-Key: "{adyen_api_key}"
    body:
      amount:
        currency: "JPY"
        value: number
      reference: string
      merchantAccount: string
      paymentMethod: object
      
  capture_payment:
    method: POST
    url: https://pal-test.adyen.com/pal/servlet/Payment/v68/capture
    body:
      merchantAccount: string
      originalReference: string
      modificationAmount:
        currency: "JPY"
        value: number
```

### 3. SendGrid (Email)

```yaml
endpoints:
  send_email:
    method: POST
    url: https://api.sendgrid.com/v3/mail/send
    headers:
      Authorization: "Bearer {sendgrid_api_key}"
    body:
      personalizations:
        - to:
          - email: string
            name: string
      from:
        email: "noreply@salonx.jp"
        name: "SalonX"
      subject: string
      content:
        - type: "text/html"
          value: string
      template_id?: string
```

### 4. LINE (Messaging - Japan)

```yaml
endpoints:
  send_message:
    method: POST
    url: https://api.line.me/v2/bot/message/push
    headers:
      Authorization: "Bearer {line_channel_token}"
    body:
      to: string
      messages:
        - type: "text"
          text: string
          
  send_template:
    method: POST
    url: https://api.line.me/v2/bot/message/push
    body:
      to: string
      messages:
        - type: "template"
          altText: string
          template: object
```

### 5. Star mPOP (Receipt Printer)

```yaml
sdk_integration:
  platform: iOS/Android
  sdk: StarIO
  connection: Bluetooth/USB
  
commands:
  print_receipt:
    initialize_printer:
      - connect_bluetooth(printer_address)
      - check_status()
    format_receipt:
      - add_text_align(center)
      - add_text("サロン名")
      - add_line_feed()
      - add_text_align(left)
      - add_text("日付: 2025年1月28日")
      - add_items(transaction_items)
      - add_total(amount)
    print:
      - send_commands()
      - cut_paper()
      - disconnect()
```

---

## 🔒 Security Specifications

### Rate Limiting

```yaml
rate_limits:
  public_endpoints:
    requests_per_minute: 60
    requests_per_hour: 1000
    
  authenticated_endpoints:
    requests_per_minute: 300
    requests_per_hour: 10000
    
  sensitive_endpoints:
    requests_per_minute: 10
    requests_per_hour: 100
    
  by_endpoint:
    /auth/login:
      requests_per_minute: 5
      lockout_duration: 900 # 15 minutes
    /transactions:
      requests_per_minute: 100
    /reports:
      requests_per_minute: 10
```

### Input Validation

```typescript
// Validation schemas using Zod
const CustomerSchema = z.object({
  family_name: z.string().min(1).max(50),
  given_name: z.string().min(1).max(50),
  family_name_kana: z.string().regex(/^[ァ-ヶー]+$/),
  given_name_kana: z.string().regex(/^[ァ-ヶー]+$/),
  phone: z.string().regex(/^\d{2,4}-\d{2,4}-\d{4}$/),
  email: z.string().email().optional(),
  birth_date: z.string().datetime().optional()
})

const TransactionSchema = z.object({
  customer_id: z.string().uuid().optional(),
  items: z.array(z.object({
    type: z.enum(['service', 'product']),
    id: z.string().uuid(),
    quantity: z.number().min(1),
    unit_price: z.number().min(0)
  })).min(1),
  payment_method: z.enum(['cash', 'card', 'ic_card', 'qr_code']),
  discount_amount: z.number().min(0).optional()
})
```

### CORS Configuration

```yaml
cors:
  allowed_origins:
    production:
      - https://app.salonx.jp
      - https://admin.salonx.jp
      - https://staff.salonx.jp
    staging:
      - https://staging-app.salonx.jp
      - https://staging-admin.salonx.jp
    development:
      - http://localhost:3000
      - http://localhost:8080
      
  allowed_methods:
    - GET
    - POST
    - PATCH
    - DELETE
    - OPTIONS
    
  allowed_headers:
    - Authorization
    - Content-Type
    - X-Request-ID
    - X-Device-ID
    
  exposed_headers:
    - X-Total-Count
    - X-Page-Count
    
  max_age: 86400 # 24 hours
  credentials: true
```

---

## 📝 Error Response Format

### Standard Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "入力内容に誤りがあります",
    "details": [
      {
        "field": "email",
        "message": "有効なメールアドレスを入力してください"
      }
    ],
    "request_id": "req_123456",
    "timestamp": "2025-01-28T10:00:00Z"
  }
}
```

### Error Codes

```yaml
error_codes:
  # Authentication
  AUTH_INVALID_CREDENTIALS: "認証情報が正しくありません"
  AUTH_TOKEN_EXPIRED: "セッションの有効期限が切れました"
  AUTH_INSUFFICIENT_PERMISSIONS: "権限が不足しています"
  
  # Validation
  VALIDATION_ERROR: "入力内容に誤りがあります"
  VALIDATION_REQUIRED_FIELD: "必須項目です"
  VALIDATION_INVALID_FORMAT: "形式が正しくありません"
  
  # Business Logic
  APPOINTMENT_CONFLICT: "指定された時間は既に予約されています"
  INVENTORY_INSUFFICIENT: "在庫が不足しています"
  PAYMENT_FAILED: "決済に失敗しました"
  
  # System
  INTERNAL_ERROR: "システムエラーが発生しました"
  SERVICE_UNAVAILABLE: "サービスが一時的に利用できません"
  RATE_LIMIT_EXCEEDED: "リクエスト数が制限を超えました"
```

---

## 🚀 API Versioning

### Version Strategy

```yaml
versioning:
  strategy: "URL path versioning"
  current_version: "v1"
  supported_versions:
    - v1: "2025-01-01 to present"
  
  deprecation_policy:
    notice_period: "6 months"
    sunset_period: "12 months"
    
  version_header:
    name: "X-API-Version"
    format: "YYYY-MM-DD"
    
  breaking_changes:
    notification: "Email to registered developers"
    migration_guide: "Published 3 months before"
```

---

## 📊 Monitoring & Observability

### Request/Response Logging

```yaml
logging:
  request:
    - timestamp
    - method
    - path
    - headers (sanitized)
    - body (sanitized)
    - user_id
    - salon_id
    - device_id
    
  response:
    - status_code
    - duration_ms
    - body_size
    - error (if applicable)
    
  sensitive_fields:
    - password
    - credit_card
    - api_key
    - refresh_token
```

### Metrics Collection

```yaml
metrics:
  api_metrics:
    - request_count
    - request_duration
    - error_rate
    - success_rate
    
  business_metrics:
    - transactions_processed
    - appointments_created
    - customers_registered
    
  performance_metrics:
    - database_query_time
    - cache_hit_rate
    - websocket_connections
```

---

*This API contract specification provides a complete reference for all interactions between SalonX applications and external services.*