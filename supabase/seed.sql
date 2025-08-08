-- SalonXJP Test Data Seed Script
-- This script creates test data for development and staging environments
-- WARNING: Do not run this in production!

-- ============================================================================
-- IMPORTANT: User Authentication Setup
-- ============================================================================
-- Users must be created through Supabase Auth Dashboard first:
-- 1. Go to https://supabase.com/dashboard/project/efdbaajwuvlzjbllvqqm/auth/users
-- 2. Create users with emails and passwords from TEST_CREDENTIALS.md
-- 3. Then run this script to create the associated data
-- ============================================================================

-- Create test account and salon (if not exists)
DO $$
DECLARE
  v_account_id UUID;
  v_salon_id UUID;
  v_owner_id UUID;
  v_manager_id UUID;
  v_staff1_id UUID;
  v_staff2_id UUID;
BEGIN
  -- Create primary test account
  INSERT INTO accounts (owner_email, current_plan, status)
  VALUES ('owner@salonx-test.jp', 'professional', 'active')
  ON CONFLICT (owner_email) DO UPDATE
  SET current_plan = 'professional', status = 'active'
  RETURNING id INTO v_account_id;

  -- Create primary test salon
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
    business_hours,
    settings
  )
  VALUES (
    v_account_id,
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
    }'::jsonb,
    '{
      "tax_rate": 0.10,
      "currency": "JPY",
      "locale": "ja-JP",
      "receipt_footer": "ご来店ありがとうございました"
    }'::jsonb
  )
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_salon_id;

  -- Create second test account for multi-tenant testing
  INSERT INTO accounts (owner_email, current_plan, status)
  VALUES ('owner2@salonx-test.jp', 'starter', 'active')
  ON CONFLICT (owner_email) DO NOTHING;

  -- Create second test salon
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
    business_hours
  )
  SELECT 
    id,
    'Elegance Hair Studio',
    'エレガンスヘアスタジオ',
    '03-9876-5432',
    'info@elegance-hair.jp',
    '106-0032',
    '東京都',
    '港区',
    '六本木3-4-5',
    '{
      "monday": {"open": "11:00", "close": "21:00"},
      "tuesday": {"open": "11:00", "close": "21:00"},
      "wednesday": {"open": "11:00", "close": "21:00"},
      "thursday": {"open": "11:00", "close": "21:00"},
      "friday": {"open": "11:00", "close": "21:00"},
      "saturday": {"open": "10:00", "close": "20:00"},
      "sunday": {"open": "10:00", "close": "19:00"}
    }'::jsonb
  FROM accounts
  WHERE owner_email = 'owner2@salonx-test.jp'
  ON CONFLICT DO NOTHING;

  -- Only proceed if we have a salon
  IF v_salon_id IS NOT NULL THEN
    
    -- ============================================================
    -- SERVICE CATEGORIES
    -- ============================================================
    INSERT INTO service_categories (salon_id, name, name_kana, display_order, color, is_active)
    VALUES 
      (v_salon_id, 'カット', 'カット', 1, '#FF6B6B', true),
      (v_salon_id, 'カラー', 'カラー', 2, '#4ECDC4', true),
      (v_salon_id, 'パーマ', 'パーマ', 3, '#45B7D1', true),
      (v_salon_id, 'トリートメント', 'トリートメント', 4, '#96CEB4', true)
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- SERVICES
    -- ============================================================
    INSERT INTO services (salon_id, category_id, name, name_kana, price, duration_minutes, display_order)
    SELECT 
      v_salon_id,
      sc.id,
      s.name,
      s.name_kana,
      s.price,
      s.duration,
      s.display_order
    FROM service_categories sc
    CROSS JOIN LATERAL (
      VALUES 
        -- カット services
        ('カット', 'メンズカット', 'メンズカット', 3300, 30, 1),
        ('カット', 'レディースカット', 'レディースカット', 4400, 45, 2),
        ('カット', 'キッズカット', 'キッズカット', 2200, 30, 3),
        -- カラー services
        ('カラー', 'フルカラー', 'フルカラー', 6600, 90, 1),
        ('カラー', 'リタッチカラー', 'リタッチカラー', 4400, 60, 2),
        ('カラー', 'ハイライト', 'ハイライト', 8800, 120, 3),
        -- パーマ services
        ('パーマ', 'パーマ', 'パーマ', 7700, 120, 1),
        ('パーマ', 'デジタルパーマ', 'デジタルパーマ', 11000, 150, 2),
        -- トリートメント services
        ('トリートメント', 'クイックトリートメント', 'クイックトリートメント', 2200, 15, 1),
        ('トリートメント', 'ディープトリートメント', 'ディープトリートメント', 4400, 30, 2)
    ) AS s(category_name, name, name_kana, price, duration, display_order)
    WHERE sc.salon_id = v_salon_id
      AND sc.name = s.category_name
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- SUPPLIERS
    -- ============================================================
    INSERT INTO suppliers (salon_id, name, name_kana, contact_person, phone, email, is_active)
    VALUES 
      (v_salon_id, '山田美容商事', 'ヤマダビヨウショウジ', '山田 一郎', '03-1111-2222', 'yamada@beauty-supply.jp', true),
      (v_salon_id, 'プロフェッショナルヘアケア', 'プロフェッショナルヘアケア', '佐藤 健', '03-3333-4444', 'info@pro-haircare.jp', true)
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- PRODUCTS
    -- ============================================================
    INSERT INTO products (salon_id, supplier_id, name, name_kana, sku, category, unit_price, retail_price, reorder_point, reorder_quantity)
    SELECT 
      v_salon_id,
      s.id,
      p.name,
      p.name_kana,
      p.sku,
      p.category,
      p.unit_price,
      p.retail_price,
      p.reorder_point,
      p.reorder_quantity
    FROM suppliers s
    CROSS JOIN LATERAL (
      VALUES 
        ('山田美容商事', 'プロフェッショナルシャンプー 500ml', 'プロフェッショナルシャンプー', 'SH-001', 'shampoo', 2000, 3300, 5, 10),
        ('山田美容商事', 'プロフェッショナルコンディショナー 500ml', 'プロフェッショナルコンディショナー', 'CD-001', 'conditioner', 2000, 3300, 5, 10),
        ('プロフェッショナルヘアケア', 'ヘアカラークリーム ブラウン', 'ヘアカラークリーム ブラウン', 'HC-BR-001', 'color', 1500, 2200, 10, 20),
        ('プロフェッショナルヘアケア', 'ヘアカラークリーム ブラック', 'ヘアカラークリーム ブラック', 'HC-BK-001', 'color', 1500, 2200, 10, 20),
        ('山田美容商事', 'ヘアワックス ストロングホールド', 'ヘアワックス ストロングホールド', 'ST-001', 'styling', 1000, 1650, 3, 6),
        ('山田美容商事', 'ヘアスプレー ハード', 'ヘアスプレー ハード', 'SP-001', 'styling', 1200, 1980, 3, 6)
    ) AS p(supplier_name, name, name_kana, sku, category, unit_price, retail_price, reorder_point, reorder_quantity)
    WHERE s.salon_id = v_salon_id
      AND s.name = p.supplier_name
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- INVENTORY (Initial stock)
    -- ============================================================
    INSERT INTO inventory (salon_id, product_id, quantity, location)
    SELECT 
      v_salon_id,
      p.id,
      CASE 
        WHEN p.sku LIKE 'SH-%' OR p.sku LIKE 'CD-%' THEN 15
        WHEN p.sku LIKE 'HC-%' THEN 20
        ELSE 8
      END,
      'メインストレージ'
    FROM products p
    WHERE p.salon_id = v_salon_id
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- CLIENTS (Customers)
    -- ============================================================
    INSERT INTO clients (
      salon_id,
      name,
      name_kana,
      phone,
      email,
      gender,
      birth_date,
      postal_code,
      address,
      notes,
      visit_count,
      last_visit_date,
      total_spent
    )
    VALUES 
      (
        v_salon_id,
        '山田 太郎',
        'ヤマダ タロウ',
        '090-1234-5678',
        'yamada@example.com',
        'male',
        '1985-03-15',
        '150-0002',
        '東京都渋谷区渋谷2-10-5',
        'カラーは明るめが好み、パーマアレルギーあり',
        15,
        CURRENT_DATE - INTERVAL '14 days',
        49500
      ),
      (
        v_salon_id,
        '鈴木 真由美',
        'スズキ マユミ',
        '080-9876-5432',
        'suzuki@example.com',
        'female',
        '1990-07-22',
        '150-0001',
        '東京都渋谷区神宮前3-15-8',
        '土曜日午前中希望、子連れOK',
        8,
        CURRENT_DATE - INTERVAL '30 days',
        35200
      ),
      (
        v_salon_id,
        '佐々木 健一',
        'ササキ ケンイチ',
        '070-5555-6666',
        'sasaki@example.com',
        'male',
        '1978-11-30',
        '150-0003',
        '東京都渋谷区東1-5-3',
        '短めカット希望、整髪料アレルギーなし',
        22,
        CURRENT_DATE - INTERVAL '7 days',
        72600
      ),
      (
        v_salon_id,
        '高橋 美香',
        'タカハシ ミカ',
        '090-3333-4444',
        'takahashi@example.com',
        'female',
        '1995-02-14',
        '106-0031',
        '東京都港区西麻布2-8-10',
        'カラー頻度高め、トリートメント重視',
        12,
        CURRENT_DATE - INTERVAL '21 days',
        52800
      ),
      (
        v_salon_id,
        'ウォークイン',
        'ウォークイン',
        null,
        null,
        'other',
        null,
        null,
        null,
        'ウォークイン用テンプレート',
        0,
        null,
        0
      )
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- TAX RATES
    -- ============================================================
    INSERT INTO tax_rates (salon_id, name, rate, is_default, is_active)
    VALUES 
      (v_salon_id, '消費税', 0.10, true, true),
      (v_salon_id, '軽減税率', 0.08, false, true)
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- SALON SETTINGS
    -- ============================================================
    INSERT INTO salon_settings (salon_id, setting_type, key, value, is_public)
    VALUES 
      (v_salon_id, 'business', 'default_appointment_duration', '30', true),
      (v_salon_id, 'business', 'appointment_buffer_time', '15', true),
      (v_salon_id, 'business', 'max_advance_booking_days', '90', true),
      (v_salon_id, 'pos', 'receipt_print_enabled', 'true', true),
      (v_salon_id, 'pos', 'email_receipt_default', 'false', true),
      (v_salon_id, 'pos', 'cash_drawer_initial_amount', '50000', false),
      (v_salon_id, 'notification', 'appointment_reminder_hours', '24', true),
      (v_salon_id, 'notification', 'low_stock_alert_enabled', 'true', true)
    ON CONFLICT DO NOTHING;

  END IF;
END $$;

-- ============================================================
-- SAMPLE APPOINTMENTS (for tomorrow)
-- ============================================================
-- Note: These require staff users to be created first via Supabase Auth
-- After creating auth users, you can uncomment and run this section

/*
INSERT INTO appointments (
  salon_id,
  client_id,
  staff_id,
  start_time,
  end_time,
  status,
  total_price,
  notes,
  is_walk_in
)
SELECT 
  s.id as salon_id,
  c.id as client_id,
  u.id as staff_id,
  CASE 
    WHEN c.name = '山田 太郎' THEN (CURRENT_DATE + INTERVAL '1 day' + TIME '14:00')::timestamptz
    WHEN c.name = '鈴木 真由美' THEN (CURRENT_DATE + INTERVAL '1 day' + TIME '10:00')::timestamptz
    ELSE (CURRENT_DATE + INTERVAL '1 day' + TIME '16:00')::timestamptz
  END as start_time,
  CASE 
    WHEN c.name = '山田 太郎' THEN (CURRENT_DATE + INTERVAL '1 day' + TIME '14:30')::timestamptz
    WHEN c.name = '鈴木 真由美' THEN (CURRENT_DATE + INTERVAL '1 day' + TIME '12:15')::timestamptz
    ELSE (CURRENT_DATE + INTERVAL '1 day' + TIME '16:45')::timestamptz
  END as end_time,
  'confirmed',
  CASE 
    WHEN c.name = '山田 太郎' THEN 3300
    WHEN c.name = '鈴木 真由美' THEN 11000
    ELSE 4400
  END,
  CASE 
    WHEN c.name = '山田 太郎' THEN 'メンズカット'
    WHEN c.name = '鈴木 真由美' THEN 'レディースカット + フルカラー'
    ELSE 'レディースカット'
  END,
  false
FROM salons s
CROSS JOIN clients c
LEFT JOIN users u ON u.salon_id = s.id AND u.name LIKE '%田中%'
WHERE s.name = 'Sakura Beauty Salon'
  AND c.name IN ('山田 太郎', '鈴木 真由美', '佐々木 健一')
  AND u.id IS NOT NULL
ON CONFLICT DO NOTHING;
*/

-- ============================================================
-- SUCCESS MESSAGE
-- ============================================================
DO $$
BEGIN
  RAISE NOTICE '✅ Test data seed completed successfully!';
  RAISE NOTICE '';
  RAISE NOTICE '📝 Next Steps:';
  RAISE NOTICE '1. Create auth users in Supabase Dashboard:';
  RAISE NOTICE '   https://supabase.com/dashboard/project/efdbaajwuvlzjbllvqqm/auth/users';
  RAISE NOTICE '';
  RAISE NOTICE '2. Use these test accounts (from TEST_CREDENTIALS.md):';
  RAISE NOTICE '   - owner@salonx-test.jp / TestOwner123!';
  RAISE NOTICE '   - manager@salonx-test.jp / TestManager123!';
  RAISE NOTICE '   - tanaka@salonx-test.jp / TestStaff123!';
  RAISE NOTICE '   - sato@salonx-test.jp / TestStaff123!';
  RAISE NOTICE '';
  RAISE NOTICE '3. After creating auth users, link them to the salon by:';
  RAISE NOTICE '   - Running the INSERT statements for the users table';
  RAISE NOTICE '   - Uncomment and run the appointments section';
  RAISE NOTICE '';
  RAISE NOTICE '⚠️  Remember: This is test data only - do not use in production!';
END $$;