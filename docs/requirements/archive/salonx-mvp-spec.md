# SalonX MVP Specification

## Overview
SalonX is a comprehensive salon management system for Japanese beauty salons, featuring subscription-based SaaS model with integrated tablet POS and web administration portal.

## Tech Stack
- **Database**: Supabase (PostgreSQL + Auth + Storage)
- **Tablet App**: Flutter 3.16+ + Dart
- **Web Admin**: Next.js 14 + Shadcn UI + TypeScript
- **API**: Supabase Edge Functions + REST
- **Hosting**: Render (backend/admin), App Store (tablet)
- **Payments**: 
  - MVP: Cash-only with receipt printing
  - Phase 2 (Q2 2025): Adyen integration for card payments
  - Subscriptions: Stripe (SaaS billing)
- **UI Libraries**: Flutter Material/Cupertino (tablet), Shadcn (web)

## Database Schema

```sql
-- Subscription & Account Management
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_email TEXT UNIQUE NOT NULL,
  stripe_customer_id TEXT,
  current_plan TEXT CHECK (plan IN ('starter', 'professional')),
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE salons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID REFERENCES accounts(id),
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  business_hours JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User Management (via Supabase Auth)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  salon_id UUID REFERENCES salons(id),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT CHECK (role IN ('owner', 'manager', 'staff')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Core Business Tables
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id),
  name TEXT NOT NULL,
  name_kana TEXT,
  phone TEXT,
  email TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id),
  name TEXT NOT NULL,
  category TEXT,
  price INTEGER NOT NULL,
  duration INTEGER NOT NULL, -- minutes
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER
);

-- Inventory Management
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id),
  name TEXT NOT NULL,
  barcode TEXT,
  category TEXT,
  supplier TEXT,
  cost_price INTEGER,
  retail_price INTEGER,
  is_active BOOLEAN DEFAULT true
);

CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id),
  product_id UUID REFERENCES products(id),
  current_stock INTEGER DEFAULT 0,
  minimum_stock INTEGER DEFAULT 5,
  last_updated TIMESTAMP DEFAULT NOW()
);

CREATE TABLE inventory_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id),
  product_id UUID REFERENCES products(id),
  movement_type TEXT CHECK (type IN ('purchase', 'sale', 'adjustment', 'damage')),
  quantity INTEGER NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Appointments & Calendar
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id),
  client_id UUID REFERENCES clients(id),
  staff_id UUID REFERENCES users(id),
  service_id UUID REFERENCES services(id),
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  status TEXT DEFAULT 'confirmed',
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Point of Sale
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id),
  client_id UUID REFERENCES clients(id),
  appointment_id UUID REFERENCES appointments(id),
  subtotal INTEGER NOT NULL,
  tax_amount INTEGER NOT NULL,
  total_amount INTEGER NOT NULL,
  payment_method TEXT,
  payment_status TEXT DEFAULT 'pending',
  staff_id UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE transaction_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id UUID REFERENCES transactions(id),
  item_type TEXT CHECK (type IN ('service', 'product')),
  item_id UUID, -- references either services or products
  quantity INTEGER DEFAULT 1,
  unit_price INTEGER NOT NULL,
  total_price INTEGER NOT NULL
);

-- Digital Karute (Client Records)
CREATE TABLE client_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID REFERENCES clients(id),
  url TEXT NOT NULL,
  caption TEXT,
  service_date DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE client_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID REFERENCES clients(id),
  appointment_id UUID REFERENCES appointments(id),
  note_type TEXT,
  content TEXT NOT NULL,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_appointments_date ON appointments(start_time);
CREATE INDEX idx_appointments_staff ON appointments(staff_id);
CREATE INDEX idx_transactions_date ON transactions(created_at);
CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_stock ON inventory(current_stock);
```

## Subscription & Onboarding Flow

### Subscription Plans
- **Starter Plan**: ¥12,800/month (up to 5 staff)
- **Professional Plan**: ¥19,800/month (up to 10 staff)

### Onboarding Process
1. **Account Creation** (Supabase Auth)
   - Owner signs up via web
   - Stripe subscription created
   - Salon record created
   
2. **Staff Provisioning**
   - Owner creates staff accounts in Supabase
   - Staff receive email invitations
   - Role-based access assigned

3. **Initial Setup Wizard**
   - Service catalog configuration
   - Staff schedules
   - Basic settings
   - Test data option

## API Structure

### Authentication & Authorization
```typescript
// All requests require Supabase JWT
headers: {
  'Authorization': 'Bearer {supabase-jwt}',
  'X-Salon-ID': '{salon-id}'
}

// Role-based middleware
function requireRole(roles: string[]) {
  // Check user.role against allowed roles
}
```

### Core Endpoints

#### Dashboard
- `GET /api/dashboard/stats` - Today's metrics
- `GET /api/dashboard/appointments` - Upcoming appointments
- `GET /api/dashboard/staff-capacity` - Staff availability

#### Appointments
- `GET /api/appointments` - List with filters
- `POST /api/appointments` - Create new
- `PUT /api/appointments/:id` - Update
- `DELETE /api/appointments/:id` - Cancel
- `GET /api/appointments/availability` - Check slots

#### Clients (CRM)
- `GET /api/clients` - Search and list
- `POST /api/clients` - Create new
- `GET /api/clients/:id` - Full details
- `PUT /api/clients/:id` - Update
- `GET /api/clients/:id/history` - Service history
- `POST /api/clients/:id/photos` - Upload photo
- `POST /api/clients/:id/notes` - Add note

#### Inventory
- `GET /api/products` - Product catalog
- `POST /api/products` - Add product
- `PUT /api/products/:id` - Update product
- `GET /api/inventory` - Current stock levels
- `POST /api/inventory/movement` - Record movement
- `GET /api/inventory/low-stock` - Alert items

#### Point of Sale
- `POST /api/transactions` - Create transaction
- `GET /api/transactions/:id` - Get details
- `POST /api/transactions/:id/payment` - Process payment
- `GET /api/transactions/daily` - Daily summary

#### Staff Management
- `GET /api/staff` - List all staff
- `POST /api/staff/invite` - Send invitation
- `PUT /api/staff/:id` - Update details
- `PUT /api/staff/:id/schedule` - Set schedule

#### Reports
- `GET /api/reports/sales` - Sales summary
- `GET /api/reports/services` - Service analytics
- `GET /api/reports/inventory` - Stock report
- `GET /api/reports/staff` - Performance metrics

## Tablet App Features (Flutter)

### 1. Authentication
- Email/password login
- Biometric authentication
- Remember device option
- Role-based UI adaptation

### 2. Dashboard
Based on Lovable designs:
- **Metrics Cards**: Today's sales, bookings, new clients, average spend
- **Upcoming Appointments**: Scrollable list with client/service info
- **Staff Capacity**: Visual indicators per staff member
- **Quick Actions**: New appointment, new customer, sales entry, staff

### 3. Calendar
- Multi-staff horizontal view (as per design)
- 30-minute time slots
- Color-coded by service type
- Drag-drop rescheduling
- Tap for appointment details
- Availability indicators

### 4. Client Management (Digital Karute)
- Search bar with instant results
- Client list with last visit info
- Detailed client view:
  - Overview tab (contact, preferences)
  - Photos tab (before/after gallery)
  - Service History tab
  - Notes tab
  - Current Session tab

### 5. Inventory Management
- Product search/scan
- Stock levels display
- Quick adjustment buttons
- Low stock alerts
- Movement history
- Supplier quick-order

### 6. Point of Sale
- Client selection
- Service/product toggle
- Cart management
- Payment processing (Cash-only MVP)
- Tax calculation (10% consumption tax)
- Receipt printing (Star mPOP printer)
- Daily cash reconciliation

### 7. Staff View
- Personal schedule
- Client bookings
- Commission tracking (read-only)
- Performance metrics

## Web Admin Features (Next.js + Shadcn)

### 1. Dashboard
- Business metrics overview
- Multi-period comparisons
- Alert notifications
- Quick actions panel

### 2. Staff Management
- Staff list with status
- Invitation system
- Role assignment
- Schedule management
- Performance tracking
- Commission settings

### 3. Service Catalog
- Service categories
- Pricing management
- Duration settings
- Staff assignments
- Active/inactive toggle

### 4. Inventory Control
- Product database
- Stock management
- Supplier information
- Purchase orders
- Stock alerts configuration
- Movement reports

### 5. Reports & Analytics
- Sales reports (daily/monthly)
- Service popularity
- Staff utilization
- Inventory turnover
- Client retention
- Custom date ranges

### 6. System Settings
- Salon information
- Business hours
- Tax configuration
- Receipt customization
- Integration settings
- Data export tools

### 7. Data Import & Migration (MVP Feature)
- CSV/Excel template downloads
- Bulk import for:
  - Customers (お客様)
  - Staff members
  - Services catalog
  - Product inventory
- Validation with Japanese error messages
- Import history and audit logs
- Rollback capability on errors
- Progress tracking for large files

### 8. Subscription Management
- Current plan details
- Usage statistics
- Billing history
- Plan upgrade/downgrade
- Payment method update

## Design System Implementation

### Tablet App (Flutter)
```dart
// Based on Lovable designs
const theme = {
  colors: {
    primary: '#E67E22', // Orange from designs
    secondary: '#2C3E50',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    text: '#333333',
    success: '#27AE60',
    warning: '#F39C12',
    error: '#E74C3C'
  },
  fonts: {
    regular: 'Noto Sans JP',
    medium: 'Noto Sans JP Medium',
    bold: 'Noto Sans JP Bold'
  }
};

// Component usage
import { 
  Button, Card, Input, 
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
```

### Web Admin (Shadcn)
```javascript
// Shadcn with Japanese optimization
import { 
  Button, Card, Input, Table,
  Dialog, Select, Tabs, Calendar,
  Alert, Badge, Skeleton
} from '@/components/ui';

// Custom font configuration
const fontFamily = '"Noto Sans JP", sans-serif';
```

## Security & Compliance

### Authentication
- Supabase Auth with RLS policies
- JWT tokens with short expiry
- Role-based access control
- Device fingerprinting (tablet)

### Data Protection
- All API calls over HTTPS
- Sensitive data encrypted at rest
- Client photos with access control
- Audit logs for compliance

### Japanese Compliance
- APPI compliant data handling
- Proper tax calculation (10%)
- Japanese format for dates/currency
- Privacy policy and terms in Japanese

## Deployment Strategy

### Tablet App
1. Build with EAS Build
2. Internal testing via TestFlight
3. App Store submission
4. Phased rollout to users

### Web Admin
1. Deploy to Render
2. Environment configuration
3. Custom domain setup
4. SSL certificate

### Database
1. Supabase project setup
2. Schema deployment
3. RLS policies configuration
4. Backup automation

## MVP Success Criteria

### Technical
- All core features functional
- <2s page load times
- Stable offline operation (tablet)
- Successful payment processing

### Business
- Complete salon operation workflow
- Staff can process full appointment cycle
- Inventory tracking accurate
- Reports provide actionable insights

### User Experience
- Intuitive navigation
- Minimal training required
- Error messages in Japanese
- Responsive on all devices