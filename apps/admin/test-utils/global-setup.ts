/**
 * Global Test Setup for SalonX Admin E2E Tests
 * =============================================
 * 
 * Initializes test environment with:
 * - Supabase local database seeding
 * - Test user accounts creation
 * - Multi-tenant salon data setup
 * - Performance baseline establishment
 * - Cultural compliance validation setup
 */

import { chromium, FullConfig } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

// Test environment configuration
const TEST_CONFIG = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-service-key',
  baseUrl: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000',
  testDataSeed: true,
  performanceBaseline: true,
}

// Test salon configurations
const TEST_SALONS = [
  {
    id: 'salon-test-123',
    name: '美容室テスト',
    email: 'test@salonx-demo.com',
    timezone: 'Asia/Tokyo',
    currency: 'JPY',
    tax_rate: 0.10,
  },
  {
    id: 'salon-test-456', 
    name: 'ヘアサロン検証',
    email: 'test2@salonx-demo.com',
    timezone: 'Asia/Tokyo',
    currency: 'JPY',
    tax_rate: 0.10,
  },
]

// Test user accounts
const TEST_USERS = [
  {
    email: 'owner@salonx-test.com',
    password: 'TestPassword123!',
    role: 'owner',
    salon_id: 'salon-test-123',
    family_name: '山田',
    given_name: '太郎',
  },
  {
    email: 'manager@salonx-test.com',
    password: 'TestPassword123!',
    role: 'manager', 
    salon_id: 'salon-test-123',
    family_name: '佐藤',
    given_name: '花子',
  },
  {
    email: 'staff@salonx-test.com',
    password: 'TestPassword123!',
    role: 'staff',
    salon_id: 'salon-test-123',
    family_name: '田中',
    given_name: '次郎',
  },
  {
    email: 'owner2@salonx-test.com',
    password: 'TestPassword123!',
    role: 'owner',
    salon_id: 'salon-test-456',
    family_name: '鈴木',
    given_name: '美雪',
  },
]

// Test client data for Japanese cultural compliance testing
const TEST_CLIENTS = [
  {
    salon_id: 'salon-test-123',
    family_name: '田中',
    given_name: '太郎',
    phone: '09012345678',
    email: 'tanaka@example.com',
    last_visit: new Date('2024-01-15'),
  },
  {
    salon_id: 'salon-test-123', 
    family_name: '山田',
    given_name: '花子',
    phone: '08012345678',
    email: 'yamada@example.com',
    last_visit: new Date('2024-01-20'),
  },
  {
    salon_id: 'salon-test-123',
    family_name: '佐藤',
    given_name: '一郎',
    phone: '07012345678',
    email: 'sato@example.com',
    last_visit: new Date('2024-01-10'),
  },
]

// Test service data
const TEST_SERVICES = [
  {
    salon_id: 'salon-test-123',
    name: 'カット',
    price: 3000,
    duration: 60,
    category: 'basic',
  },
  {
    salon_id: 'salon-test-123',
    name: 'カラー',
    price: 5000,
    duration: 90,
    category: 'color',
  },
  {
    salon_id: 'salon-test-123',
    name: 'パーマ',
    price: 7000,
    duration: 120,
    category: 'perm',
  },
]

// Test product inventory
const TEST_PRODUCTS = [
  {
    salon_id: 'salon-test-123',
    name: 'シャンプー',
    sku: 'SHMP-001',
    price: 2000,
    stock_quantity: 10,
    low_stock_threshold: 3,
  },
  {
    salon_id: 'salon-test-123',
    name: 'トリートメント',
    sku: 'TREAT-001', 
    price: 3000,
    stock_quantity: 5,
    low_stock_threshold: 2,
  },
  {
    salon_id: 'salon-test-123',
    name: 'ヘアオイル',
    sku: 'OIL-001',
    price: 1500,
    stock_quantity: 1, // Low stock for testing alerts
    low_stock_threshold: 3,
  },
]

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting SalonX Admin E2E Test Setup...')
  
  try {
    // Initialize Supabase client
    const supabase = createClient(TEST_CONFIG.supabaseUrl, TEST_CONFIG.supabaseServiceKey)
    
    // Verify Supabase connection
    const { data: health, error: healthError } = await supabase
      .from('salons')
      .select('count')
      .limit(1)
    
    if (healthError) {
      throw new Error(`Supabase connection failed: ${healthError.message}`)
    }
    
    console.log('✅ Supabase connection verified')
    
    // Clean existing test data
    await cleanupTestData(supabase)
    
    // Create test salons
    await createTestSalons(supabase)
    
    // Create test users
    await createTestUsers(supabase)
    
    // Seed test data
    if (TEST_CONFIG.testDataSeed) {
      await seedTestData(supabase)
    }
    
    // Establish performance baseline
    if (TEST_CONFIG.performanceBaseline) {
      await establishPerformanceBaseline()
    }
    
    // Validate application is running
    await validateApplicationHealth()
    
    console.log('✅ SalonX Admin E2E Test Setup Complete')
    
  } catch (error) {
    console.error('❌ Test setup failed:', error)
    throw error
  }
}

async function cleanupTestData(supabase: any) {
  console.log('🧹 Cleaning up existing test data...')
  
  // Delete in reverse dependency order
  const tables = [
    'appointments',
    'transactions', 
    'inventory_movements',
    'products',
    'services',
    'clients',
    'staff',
    'salons'
  ]
  
  for (const table of tables) {
    try {
      const { error } = await supabase
        .from(table)
        .delete()
        .like('id', 'test-%')
        .or('salon_id.like.salon-test-%')
      
      if (error && !error.message.includes('No rows found')) {
        console.warn(`Warning cleaning ${table}:`, error.message)
      }
    } catch (err) {
      console.warn(`Warning cleaning ${table}:`, err)
    }
  }
  
  console.log('✅ Test data cleanup complete')
}

async function createTestSalons(supabase: any) {
  console.log('🏢 Creating test salons...')
  
  for (const salon of TEST_SALONS) {
    const { error } = await supabase
      .from('salons')
      .insert(salon)
    
    if (error) {
      throw new Error(`Failed to create salon ${salon.name}: ${error.message}`)
    }
  }
  
  console.log(`✅ Created ${TEST_SALONS.length} test salons`)
}

async function createTestUsers(supabase: any) {
  console.log('👥 Creating test users...')
  
  for (const user of TEST_USERS) {
    // Create auth user
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
    })
    
    if (authError) {
      throw new Error(`Failed to create auth user ${user.email}: ${authError.message}`)
    }
    
    // Create staff profile
    const { error: profileError } = await supabase
      .from('staff')
      .insert({
        id: authUser.user.id,
        salon_id: user.salon_id,
        email: user.email,
        family_name: user.family_name,
        given_name: user.given_name,
        role: user.role,
        status: 'active',
      })
    
    if (profileError) {
      throw new Error(`Failed to create staff profile ${user.email}: ${profileError.message}`)
    }
  }
  
  console.log(`✅ Created ${TEST_USERS.length} test users`)
}

async function seedTestData(supabase: any) {
  console.log('🌱 Seeding test data...')
  
  // Create clients
  for (const client of TEST_CLIENTS) {
    const { error } = await supabase
      .from('clients')
      .insert(client)
    
    if (error) {
      throw new Error(`Failed to create client: ${error.message}`)
    }
  }
  
  // Create services
  for (const service of TEST_SERVICES) {
    const { error } = await supabase
      .from('services')
      .insert(service)
    
    if (error) {
      throw new Error(`Failed to create service: ${error.message}`)
    }
  }
  
  // Create products
  for (const product of TEST_PRODUCTS) {
    const { error } = await supabase
      .from('products')
      .insert(product)
    
    if (error) {
      throw new Error(`Failed to create product: ${error.message}`)
    }
  }
  
  console.log('✅ Test data seeding complete')
}

async function establishPerformanceBaseline() {
  console.log('⚡ Establishing performance baseline...')
  
  const browser = await chromium.launch()
  const page = await browser.newPage()
  
  try {
    // Measure baseline page load time
    const startTime = Date.now()
    await page.goto(TEST_CONFIG.baseUrl)
    await page.waitForLoadState('networkidle')
    const loadTime = Date.now() - startTime
    
    console.log(`📊 Baseline page load time: ${loadTime}ms`)
    
    // Store baseline for comparison in tests
    process.env.BASELINE_LOAD_TIME = loadTime.toString()
    
  } catch (error) {
    console.warn('⚠️  Could not establish performance baseline:', error)
  } finally {
    await browser.close()
  }
}

async function validateApplicationHealth() {
  console.log('🔍 Validating application health...')
  
  const browser = await chromium.launch()
  const page = await browser.newPage()
  
  try {
    // Check if application is responding
    const response = await page.goto(TEST_CONFIG.baseUrl, { 
      waitUntil: 'networkidle',
      timeout: 30000 
    })
    
    if (!response || !response.ok()) {
      throw new Error(`Application not responding: ${response?.status()}`)
    }
    
    // Check for basic elements
    await page.waitForSelector('body', { timeout: 10000 })
    
    console.log('✅ Application health check passed')
    
  } catch (error) {
    throw new Error(`Application health check failed: ${error}`)
  } finally {
    await browser.close()
  }
}

export default globalSetup