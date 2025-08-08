# SalonXJP Test Credentials & Seed Data

## 🔐 Test Account Credentials

### Supabase Dashboard Access

- **URL**: https://supabase.com/dashboard/project/efdbaajwuvlzjbllvqqm
- **Project Name**: SalonXJP Staging
- **Region**: Southeast Asia (Singapore)

### Admin Portal Access

- **URL**: http://localhost:3000 (local) / https://salonx-admin.render.com (production)
- **Test Accounts**: See below for role-based test users

### Tablet App Access

- **URL**: http://localhost:19006 (Expo) / TestFlight (iOS production)
- **Test Accounts**: Same as Admin Portal (shared authentication)

## 👥 Test User Accounts

### Owner Account (最高権限)

```
Email: owner@salonx-test.jp
Password: TestOwner123!
Role: owner
Salon: Sakura Beauty Salon (さくら美容室)
Features: Full system access, financial reports, settings management
```

### Manager Account (マネージャー)

```
Email: manager@salonx-test.jp
Password: TestManager123!
Role: manager
Salon: Sakura Beauty Salon (さくら美容室)
Features: Staff management, reports, appointments, POS access
```

### Staff Account 1 (スタッフ - 田中さん)

```
Email: tanaka@salonx-test.jp
Password: TestStaff123!
Role: staff
Name: 田中 花子 (Tanaka Hanako)
Salon: Sakura Beauty Salon (さくら美容室)
Commission Rate: 30%
Capacity: 3 (concurrent appointments)
PIN: 1234 (for POS quick switch)
```

### Staff Account 2 (スタッフ - 佐藤さん)

```
Email: sato@salonx-test.jp
Password: TestStaff123!
Role: staff
Name: 佐藤 美咲 (Sato Misaki)
Salon: Sakura Beauty Salon (さくら美容室)
Commission Rate: 25%
Capacity: 2 (concurrent appointments)
PIN: 5678 (for POS quick switch)
```

### Demo Multi-Tenant Account (別サロン)

```
Email: owner2@salonx-test.jp
Password: TestOwner123!
Role: owner
Salon: Elegance Hair Studio (エレガンスヘアスタジオ)
Note: For testing multi-tenant isolation
```

## 🏢 Test Salon Data

### Primary Test Salon

```
Name: Sakura Beauty Salon (さくら美容室)
Name Kana: サクラビヨウシツ
Phone: 03-1234-5678
Email: info@sakura-beauty.jp
Address:
  Postal Code: 〒150-0001
  Prefecture: 東京都
  City: 渋谷区
  Address Line 1: 神宮前1-2-3
  Address Line 2: サクラビル 2F
Business Hours:
  Monday-Friday: 10:00-20:00
  Saturday: 09:00-19:00
  Sunday: 09:00-18:00
  Holidays: Closed
```

## 👤 Test Customer Accounts

### Regular Customer 1

```
Name: 山田 太郎 様 (Yamada Taro)
Name Kana: ヤマダ タロウ
Phone: 090-1234-5678
Email: yamada@example.com
Visit Count: 15
Last Visit: 2 weeks ago
Preferred Staff: 田中 花子
Notes: カラーは明るめが好み、パーマアレルギーあり
```

### Regular Customer 2

```
Name: 鈴木 真由美 様 (Suzuki Mayumi)
Name Kana: スズキ マユミ
Phone: 080-9876-5432
Email: suzuki@example.com
Visit Count: 8
Last Visit: 1 month ago
Preferred Staff: 佐藤 美咲
Notes: 土曜日午前中希望、子連れOK
```

### Walk-in Customer Template

```
Name: ウォークイン 様
Phone: (not provided)
Email: (not provided)
Notes: Use for testing walk-in scenarios
```

## 🛍️ Test Services

### カット (Cut)

- **Men's Cut**: ¥3,300 (30 min)
- **Ladies' Cut**: ¥4,400 (45 min)
- **Kids' Cut**: ¥2,200 (30 min)

### カラー (Color)

- **Full Color**: ¥6,600 (90 min)
- **Root Touch-up**: ¥4,400 (60 min)
- **Highlights**: ¥8,800 (120 min)

### パーマ (Perm)

- **Regular Perm**: ¥7,700 (120 min)
- **Digital Perm**: ¥11,000 (150 min)

### トリートメント (Treatment)

- **Quick Treatment**: ¥2,200 (15 min)
- **Deep Treatment**: ¥4,400 (30 min)

## 📦 Test Products (Inventory)

### Shampoo Products

```
Product: Professional Shampoo 500ml
SKU: SH-001
Price: ¥3,300
Stock: 15 units
Reorder Point: 5 units
```

### Hair Color Products

```
Product: Hair Color Cream - Brown
SKU: HC-BR-001
Price: ¥2,200
Stock: 20 units
Reorder Point: 10 units
```

### Styling Products

```
Product: Hair Wax Strong Hold
SKU: ST-001
Price: ¥1,650
Stock: 8 units
Reorder Point: 3 units
```

## 💳 Test Payment Scenarios

### Cash Payment Test

```
Transaction Total: ¥5,500 (tax included)
Payment Method: Cash
Amount Received: ¥10,000
Change: ¥4,500
```

### Card Payment Test

```
Transaction Total: ¥8,800 (tax included)
Payment Method: Card
Card Last 4: 1234
Authorization: AUTO-APPROVED (test mode)
```

### Split Payment Test

```
Transaction Total: ¥11,000
Cash: ¥5,000
Card: ¥6,000
```

## 🗓️ Test Appointments

### Standard Appointment

```
Customer: 山田 太郎 様
Service: Men's Cut
Staff: 田中 花子
Date: Tomorrow
Time: 14:00-14:30
Status: Confirmed
```

### Multi-Service Appointment

```
Customer: 鈴木 真由美 様
Services: Ladies' Cut + Full Color
Staff: 佐藤 美咲
Date: Tomorrow
Time: 10:00-12:15
Status: Confirmed
```

### Walk-in Appointment

```
Customer: Walk-in
Service: Men's Cut
Staff: Next Available
Time: Current Time
Status: In Progress
```

## 🔧 Database Seed Script

To populate the database with test data, run:

```sql
-- First, ensure you're connected to the Supabase database
-- Run these commands in Supabase SQL Editor or via migration

-- Create test salon and account (run as service role)
INSERT INTO accounts (owner_email, current_plan, status)
VALUES ('owner@salonx-test.jp', 'professional', 'active')
ON CONFLICT (owner_email) DO NOTHING;

-- Get the account ID
WITH account AS (
  SELECT id FROM accounts WHERE owner_email = 'owner@salonx-test.jp'
)
-- Create test salon
INSERT INTO salons (
  account_id,
  name,
  name_kana,
  phone,
  email,
  postal_code,
  prefecture,
  city,
  address_line1,
  address_line2,
  business_hours
)
SELECT
  account.id,
  'Sakura Beauty Salon',
  'サクラビヨウシツ',
  '03-1234-5678',
  'info@sakura-beauty.jp',
  '150-0001',
  '東京都',
  '渋谷区',
  '神宮前1-2-3',
  'サクラビル 2F',
  '{
    "monday": {"open": "10:00", "close": "20:00"},
    "tuesday": {"open": "10:00", "close": "20:00"},
    "wednesday": {"open": "10:00", "close": "20:00"},
    "thursday": {"open": "10:00", "close": "20:00"},
    "friday": {"open": "10:00", "close": "20:00"},
    "saturday": {"open": "09:00", "close": "19:00"},
    "sunday": {"open": "09:00", "close": "18:00"}
  }'::jsonb
FROM account
ON CONFLICT DO NOTHING;

-- Note: User creation must be done through Supabase Auth
-- Use the Supabase Dashboard to create auth users with the emails above
-- Then link them to the salon via the users table
```

## 🚀 Quick Start Testing

### 1. Local Development Setup

```bash
# Start local Supabase
npm run db:start

# Apply migrations
npm run db:push

# Start Admin Portal
npm run dev:admin

# Start Tablet App (separate terminal)
npm run dev:tablet
```

### 2. First Login Test

1. Navigate to http://localhost:3000
2. Use `owner@salonx-test.jp` / `TestOwner123!`
3. Verify Japanese UI (お客様 terminology)
4. Check multi-tenant isolation

### 3. POS Transaction Test

1. Open Tablet app
2. Login as `tanaka@salonx-test.jp`
3. Create walk-in appointment
4. Process payment (cash)
5. Verify receipt generation

### 4. Multi-Tenant Isolation Test

1. Login as `owner@salonx-test.jp`
2. Create test data
3. Logout and login as `owner2@salonx-test.jp`
4. Verify no data crossover

## 📝 Notes

- All passwords follow pattern: `Test{Role}123!`
- PIN codes are 4 digits for POS quick switch
- All monetary values include 10% consumption tax
- Phone numbers follow Japanese format: XXX-XXXX-XXXX
- Test data uses realistic Japanese names and addresses
- Email addresses use `.jp` domain for authenticity

## ⚠️ Security Reminder

**NEVER use these credentials in production!**
These are for development and staging only.

For production deployment:

1. Generate secure passwords
2. Use environment-specific credentials
3. Implement proper secret management
4. Enable 2FA for admin accounts
5. Rotate credentials regularly
