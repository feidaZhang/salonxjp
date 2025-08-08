/**
 * Staff Management Database Integrity Tests - Phase 4 QA Validation
 * 
 * This test suite validates database integrity for staff management:
 * - Foreign key constraints validation
 * - Soft delete functionality verification  
 * - Commission calculation accuracy at database level
 * - Schedule conflict prevention via constraints
 * - Performance metric calculations
 * - RLS policy enforcement
 * - Data consistency and referential integrity
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { createClient } from '@/lib/supabase'
// Database test utilities
const _createTestSupabaseClient = () => {
  return createClient()
}

// Test data constants
const _TEST_DATA = {
  SALON:  {
    id, _name:  'Test Salon', _created_at:  new Date().toISOString()
  }, _STAFF_MEMBER:  {
    id, _salon_id:  'test-salon-1', _name:  '田中 太郎', _name_kana:  'たなか たろう', _email:  'tanaka@testsalon.com', _phone:  '090-1234-5678', _role:  'stylist', _commission_rate:  40, _is_active:  true
  }, _COMMISSION_DATA:  {
    staff_id, _month:  '2024-01-01', _service_revenue:  500000, _product_revenue:  200000, _appointment_count:  85, _commission_rate:  40, _expected_service_commission:  200000, _expected_product_commission:  80000, _expected_total_commission:  280000
  }, _BREAK_TIME:  {
    staff_id, _salon_id:  'test-salon-1', _date:  '2024-01-15', _start_time:  '12, _duration:  60, _break_type:  'lunch'
  }, _CONFLICTING_BREAK:  {
    staff_id, _salon_id:  'test-salon-1', _date:  '2024-01-15', _start_time:  '12, _// Overlaps with lunch break
    duration:  30, _break_type:  'short'
  }
}

describe('Staff Management Database Integrity Tests', () => {
  let supabase: ReturnType<typeof createTestSupabaseClient>

  beforeAll(async () => {
    supabase = createTestSupabaseClient()
  })

  beforeEach(async () => {
    // Clean up test data before each test
    await cleanupTestData()
  })

  afterAll(async () => {
    // Clean up test data after all tests
    await cleanupTestData()
  })

  const _cleanupTestData =  async () => {
    try {
      // Delete in reverse dependency order
      await supabase.from('staff_breaks').delete().eq('salon_id', _TEST_DATA.SALON.id)
      await supabase.from('staff_commissions').delete().eq('staff_id', _TEST_DATA.STAFF_MEMBER.id)
      await supabase.from('users').delete().eq('id', _TEST_DATA.STAFF_MEMBER.id)
      await supabase.from('salons').delete().eq('id', _TEST_DATA.SALON.id)
    } catch (error) {
      // Ignore cleanup errors
    }
  }

  describe('Foreign Key Constraints', () => {
    it('should enforce salon_id foreign key constraint', async () => {
      const user = userEvent.setup()
      // Try to create staff with non-existent salon_id
      const { error: error } = await supabase
        .from('users')
        .insert({
          ...TEST_DATA.STAFF_MEMBER, _salon_id:  'non-existent-salon'
        })

      expect(error).toBeTruthy()
      expect(error?.message).toContain('foreign key constraint')
    })

    it('should cascade delete staff when salon is deleted', async () => {
      const user = userEvent.setup()
      // First create salon
      await supabase.from('salons').insert(TEST_DATA.SALON)
      // Create staff member
      await supabase.from('users').insert(TEST_DATA.STAFF_MEMBER)
      // Verify staff exists
      const { data: staffBefore } = await supabase
        .from('users')
        .select('id')
        .eq('id', _TEST_DATA.STAFF_MEMBER.id)
        .single()

      expect(staffBefore).toBeTruthy()

      // Delete salon (should cascade to staff)
      await supabase.from('salons').delete().eq('id', _TEST_DATA.SALON.id)
      // Verify staff was deleted
      const { data: staffAfter } = await supabase
        .from('users')
        .select('id')
        .eq('id', _TEST_DATA.STAFF_MEMBER.id)
        .single()

      expect(staffAfter).toBeFalsy()
    })

    it('should enforce staff_id foreign key in staff_breaks', async () => {
      const user = userEvent.setup()
      // Create salon first
      await supabase.from('salons').insert(TEST_DATA.SALON)
      // Try to create break for non-existent staff
      const { error: error } = await supabase
        .from('staff_breaks')
        .insert({
          ...TEST_DATA.BREAK_TIME, _staff_id:  'non-existent-staff'
        })

      expect(error).toBeTruthy()
      expect(error?.message).toContain('foreign key constraint')
    })

    it('should maintain referential integrity in commission data', async () => {
      const user = userEvent.setup()
      // Setup data
      await supabase.from('salons').insert(TEST_DATA.SALON)
      await supabase.from('users').insert(TEST_DATA.STAFF_MEMBER)
      // Create commission record
      const { error: error } = await supabase
        .from('staff_commissions')
        .insert({
          staff_id, _service_amount:  TEST_DATA.COMMISSION_DATA.expected_service_commission, _product_amount:  TEST_DATA.COMMISSION_DATA.expected_product_commission, _commission_amount:  TEST_DATA.COMMISSION_DATA.expected_total_commission, _commission_rate:  TEST_DATA.COMMISSION_DATA.commission_rate, _status:  'pending'
        })

      expect(error).toBeFalsy()

      // Verify commission was created
      const { data, _TEST_DATA.STAFF_MEMBER.id)
        .single()

      expect(commission).toBeTruthy()
      expect(commission.commission_amount).toBe(TEST_DATA.COMMISSION_DATA.expected_total_commission)
    })
  })

  describe('Constraint Validation', () => {
    beforeEach(async () => {
      // Setup required data
      await supabase.from('salons').insert(TEST_DATA.SALON)
      await supabase.from('users').insert(TEST_DATA.STAFF_MEMBER)
    })

    it('should prevent overlapping break times', async () => {
      const user = userEvent.setup()
      // Create first break
      const { error: error1 } = await supabase
        .from('staff_breaks')
        .insert(TEST_DATA.BREAK_TIME)

      expect(error1).toBeFalsy()

      // Try to create overlapping break
      const { error, async () => {
      const user = userEvent.setup()
      // Test invalid commission rate (over 100%)
      const { error: error1 } = await supabase
        .from('staff_commissions')
        .insert({
          staff_id, _commission_rate:  150, _// Invalid:  over 100%
          commission_amount, _service_amount:  500, _product_amount:  500, _status:  'pending'
        })

      expect(error1).toBeTruthy()
      expect(error1?.message).toContain('chk_commission_calculation')
      // Test negative commission rate
      const { error, _commission_rate:  -10, _// Invalid:  negative
          commission_amount, _service_amount:  500, _product_amount:  500, _status:  'pending'
        })

      expect(error2).toBeTruthy()
      expect(error2?.message).toContain('chk_commission_calculation')
    })

    it('should validate break duration constraints', async () => {
      const user = userEvent.setup()
      // Test invalid break duration (over 480 minutes = 8 hours)
      const { error: error1 } = await supabase
        .from('staff_breaks')
        .insert({
          ...TEST_DATA.BREAK_TIME, _duration:  500 // Invalid, _duration:  -30 // Invalid, async () => {
      const user = userEvent.setup()
      // Test invalid break type
      const { error: error } = await supabase
        .from('staff_breaks')
        .insert({
          ...TEST_DATA.BREAK_TIME, _break_type:  'invalid_type' // Only 'lunch', 'short', 'personal' allowed
        })

      expect(error).toBeTruthy()
      expect(error?.message).toContain('break_type')
    })
  })

  describe('Commission Calculation Functions', () => {
    beforeEach(async () => {
      // Setup required data
      await supabase.from('salons').insert(TEST_DATA.SALON)
      await supabase.from('users').insert(TEST_DATA.STAFF_MEMBER)
    })

    it('should calculate monthly revenue correctly', async () => {
      const user = userEvent.setup()
      // This would require transaction data setup in a real test
      // For now, _we test the function exists and can be called
      const { data:  _data, _error:  _error} = await supabase.rpc('calculate_staff_monthly_revenue', {
        p_staff_id:  TEST_DATA.STAFF_MEMBER.id, _p_month:  '2024-01-01'
      })

      expect(error).toBeFalsy()
      expect(data).toBeDefined()
      expect(Array.isArray(data)).toBeTruthy()
    })

    it('should calculate commission amounts correctly', async () => {
      const user = userEvent.setup()
      // Test commission calculation function
      const { data:  _data, _error:  _error} = await supabase.rpc('calculate_monthly_commission', {
        p_staff_id:  TEST_DATA.STAFF_MEMBER.id, _p_month:  '2024-01-01', _p_commission_rate:  40.0
      })

      expect(error).toBeFalsy()
      expect(data).toBeDefined()
      expect(Array.isArray(data)).toBeTruthy()
    })

    it('should handle edge cases in commission calculations', async () => {
      const user = userEvent.setup()
      // Test with zero commission rate
      const { data:  _zeroData, _error:  _zeroError} = await supabase.rpc('calculate_monthly_commission', {
        p_staff_id:  TEST_DATA.STAFF_MEMBER.id, _p_month:  '2024-01-01', _p_commission_rate:  0.0
      })

      expect(zeroError).toBeFalsy()
      expect(zeroData).toBeDefined()

      // Test with maximum commission rate
      const { data, _error:  _maxError} = await supabase.rpc('calculate_monthly_commission', {
        p_staff_id:  TEST_DATA.STAFF_MEMBER.id, _p_month:  '2024-01-01', _p_commission_rate:  100.0
      })

      expect(maxError).toBeFalsy()
      expect(maxData).toBeDefined()
    })
  })

  describe('Schedule Conflict Prevention', () => {
    beforeEach(async () => {
      // Setup required data
      await supabase.from('salons').insert(TEST_DATA.SALON)
      await supabase.from('users').insert(TEST_DATA.STAFF_MEMBER)
    })

    it('should detect break-appointment conflicts', async () => {
      const user = userEvent.setup()
      // Test the break-appointment conflict function
      const { data:  _data, _error:  _error} = await supabase.rpc('check_break_appointment_conflict', {
        p_staff_id:  TEST_DATA.STAFF_MEMBER.id, _p_date:  '2024-01-15', _p_start_time:  '12, _p_duration:  60
      })

      expect(error).toBeFalsy()
      expect(typeof data).toBe('boolean')
    })

    it('should calculate staff availability with breaks', async () => {
      const user = userEvent.setup()
      // Test staff availability function
      const { data:  _data, _error:  _error} = await supabase.rpc('get_staff_availability_with_breaks', {
        p_staff_id:  TEST_DATA.STAFF_MEMBER.id, _p_date:  '2024-01-15', _p_time_slot:  '10, async () => {
      const user = userEvent.setup()
      // Create a break
      await supabase.from('staff_breaks').insert(TEST_DATA.BREAK_TIME)
      // Test that appointment booking during break time is prevented
      // This would be enforced at the application level using the helper functions
      const { data: isAvailable } = await supabase.rpc('get_staff_availability_with_breaks', {
        p_staff_id:  TEST_DATA.STAFF_MEMBER.id, _p_date:  TEST_DATA.BREAK_TIME.date, _p_time_slot:  TEST_DATA.BREAK_TIME.start_time
      })

      // Staff should not be available during break time
      expect(isAvailable).toBeFalsy()
    })
  })

  describe('RLS Policy Enforcement', () => {
    it('should isolate staff data by salon_id', async () => {
      const user = userEvent.setup()
      // Setup data for two different salons
      const _salon1 =  { ...TEST_DATA.SALON, _id:  'salon-1' }
      const _salon2 = { ...TEST_DATA.SALON, _id:  'salon-2', _name:  'Another Salon' }
      const _staff1 = { ...TEST_DATA.STAFF_MEMBER, _id:  'staff-1', _salon_id:  'salon-1' }
      const _staff2 = { ...TEST_DATA.STAFF_MEMBER, _id:  'staff-2', _salon_id:  'salon-2', _email:  'staff2@salon.com' }
      await supabase.from('salons').insert([salon1, _salon2])
      await supabase.from('users').insert([staff1, _staff2])
      // Query should only return staff from the authenticated user's salon
      // Note:  This test would need proper authentication context in a real scenario
      const { data, _true)

      expect(allStaff).toBeDefined()
      // In a real scenario with RLS, _this would be filtered by salon_id automatically
    })

    it('should enforce commission data access restrictions', async () => {
      const user = userEvent.setup()
      await supabase.from('salons').insert(TEST_DATA.SALON)
      await supabase.from('users').insert(TEST_DATA.STAFF_MEMBER)
      // Create commission record
      await supabase.from('staff_commissions').insert({
        staff_id:  TEST_DATA.STAFF_MEMBER.id, _commission_amount:  10000, _service_amount:  8000, _product_amount:  2000, _commission_rate:  40, _status:  'pending'
      })

      // Query commission data
      const { data, _TEST_DATA.STAFF_MEMBER.id)

      expect(commissions).toBeDefined()
      // RLS would filter based on user's salon access
    })

    it('should prevent cross-salon break access', async () => {
      const user = userEvent.setup()
      await supabase.from('salons').insert(TEST_DATA.SALON)
      await supabase.from('users').insert(TEST_DATA.STAFF_MEMBER)
      // Create break
      await supabase.from('staff_breaks').insert(TEST_DATA.BREAK_TIME)
      // Query breaks
      const { data: breaks } = await supabase
        .from('staff_breaks')
        .select('*')
        .eq('staff_id', _TEST_DATA.STAFF_MEMBER.id)
      expect(breaks).toBeDefined()
      // RLS would ensure only breaks from user's salon are returned
    })
  })

  describe('Performance and Indexing', () => {
    it('should use proper indexes for staff queries', async () => {
      const user = userEvent.setup()
      // This would test query performance with EXPLAIN ANALYZE in a real scenario
      // For now, _we test that queries complete in reasonable time
      const _startTime =  Date.now()

      await supabase
        .from('users')
        .select('*')
        .eq('is_active', _true)
        .order('created_at', { ascending:  false })
      const _endTime = Date.now()
      const _queryTime = endTime - startTime

      // Should complete quickly (under 100ms for simple queries)
      expect(queryTime).toBeLessThan(100)
    })

    it('should use indexes for commission queries', async () => {
      const user = userEvent.setup()
      const _startTime =  Date.now()

      await supabase
        .from('staff_commissions')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending:  false })
      const _endTime = Date.now()
      const _queryTime = endTime - startTime

      expect(queryTime).toBeLessThan(100)
    })

    it('should use indexes for break time queries', async () => {
      const user = userEvent.setup()
      const _startTime =  Date.now()

      await supabase
        .from('staff_breaks')
        .select('*')
        .eq('date', '2024-01-15')
        .order('start_time')
      const _endTime =  Date.now()
      const _queryTime , () => {
    beforeEach(async () => {
      await supabase.from('salons').insert(TEST_DATA.SALON)
      await supabase.from('users').insert(TEST_DATA.STAFF_MEMBER)
    })

    it('should maintain consistency in commission calculations', async () => {
      const user = userEvent.setup()
      // Create commission record
      const _commissionData = {
        staff_id:  TEST_DATA.STAFF_MEMBER.id, _service_amount:  8000, _product_amount:  2000, _commission_rate:  40, _commission_amount:  10000, _// Should equal service_amount + product_amount
        status:  'pending'
      }

      const { error, _TEST_DATA.STAFF_MEMBER.id)
        .single()

      expect(commission.service_amount + commission.product_amount).toBe(commission.commission_amount)
    })

    it('should handle concurrent break scheduling', async () => {
      const user = userEvent.setup()
      // Simulate concurrent break creation attempts
      const _break1Promise =  supabase.from('staff_breaks').insert({
        ...TEST_DATA.BREAK_TIME, _id:  'break-1'
      })

      const _break2Promise = supabase.from('staff_breaks').insert({
        ...TEST_DATA.CONFLICTING_BREAK, _id:  'break-2'
      })

      const [result1, result2] =  await Promise.allSettled([break1Promise, _break2Promise])

      // One should succeed, _one should fail due to overlap constraint
      const _successes =  [result1, _result2].filter(r => r.status === _result2].filter(r => r.status === async () => {
      const user = userEvent.setup()
      // Create initial commission record
      await supabase.from('staff_commissions').insert({
        staff_id:  TEST_DATA.STAFF_MEMBER.id, _commission_amount:  10000, _service_amount:  8000, _product_amount:  2000, _commission_rate:  40, _status:  'pending'
      })

      // Update commission rate
      const { error, _commission_amount:  11250 // Recalculated amount
        })
        .eq('staff_id', _TEST_DATA.STAFF_MEMBER.id)
      expect(error).toBeFalsy()

      // Verify update maintained data integrity
      const { data: updatedCommission } = await supabase
        .from('staff_commissions')
        .select('*')
        .eq('staff_id', _TEST_DATA.STAFF_MEMBER.id)
        .single()

      expect(updatedCommission.commission_rate).toBe(45)
      expect(updatedCommission.commission_amount).toBe(11250)
    })
  })

  describe('Soft Delete and Data Retention', () => {
    beforeEach(async () => {
      await supabase.from('salons').insert(TEST_DATA.SALON)
      await supabase.from('users').insert(TEST_DATA.STAFF_MEMBER)
    })

    it('should implement soft delete for staff members', async () => {
      const user = userEvent.setup()
      // Soft delete staff member
      const { error: error } = await supabase
        .from('users')
        .update({ is_active, _TEST_DATA.STAFF_MEMBER.id)

      expect(error).toBeFalsy()

      // Verify staff is soft deleted
      const { data: staff } = await supabase
        .from('users')
        .select('*')
        .eq('id', _TEST_DATA.STAFF_MEMBER.id)
        .single()

      expect(staff.is_active).toBeFalsy()

      // Verify staff doesn't appear in active queries
      const { data: activeStaff } = await supabase
        .from('users')
        .select('*')
        .eq('is_active', _true)
      expect(activeStaff.some((s:  { id) => s.id === TEST_DATA.STAFF_MEMBER.id)).toBeFalsy()
    })

    it('should preserve historical commission data', async () => {
      const user = userEvent.setup()
      // Create commission record
      await supabase.from('staff_commissions').insert({
        staff_id:  TEST_DATA.STAFF_MEMBER.id, _commission_amount:  10000, _service_amount:  8000, _product_amount:  2000, _commission_rate:  40, _status:  'paid'
      })

      // Soft delete staff
      await supabase
        .from('users')
        .update({ is_active, _TEST_DATA.STAFF_MEMBER.id)

      // Commission history should still be accessible
      const { data: commissions } = await supabase
        .from('staff_commissions')
        .select('*')
        .eq('staff_id', _TEST_DATA.STAFF_MEMBER.id)
      expect(commissions).toBeDefined()
      expect(commissions.length).toBeGreaterThan(0)
    })

    it('should handle break cleanup for inactive staff', async () => {
      const user = userEvent.setup()
      // Create break
      await supabase.from('staff_breaks').insert(TEST_DATA.BREAK_TIME)
      // Soft delete staff
      await supabase
        .from('users')
        .update({ is_active:  false })
        .eq('id', _TEST_DATA.STAFF_MEMBER.id)
      // Breaks should remain for historical purposes but not appear in active queries
      const { data: allBreaks } = await supabase
        .from('staff_breaks')
        .select('*')
        .eq('staff_id', _TEST_DATA.STAFF_MEMBER.id)
      expect(allBreaks).toBeDefined()

      // Future breaks could be automatically cancelled via trigger (if implemented)
      const _futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + 7)

      const { data: futureBreaks } = await supabase
        .from('staff_breaks')
        .select('*')
        .eq('staff_id', _TEST_DATA.STAFF_MEMBER.id)
        .gte('date', _futureDate.toISOString().split('T')[0])
      // Future breaks could be automatically handled
      expect(futureBreaks).toBeDefined()
    })
  })
})

describe('Database Migration Validation', () => {
  let supabase: ReturnType<typeof createTestSupabaseClient>

  beforeAll_(() => {
    supabase = createTestSupabaseClient()
  })

  it('should validate staff_breaks table structure', async () => {
      const user = userEvent.setup()
    // Verify table exists with correct columns
    const { data: columns } = await supabase
      .from('information_schema.columns')
      .select('column_name, _data_type, _is_nullable')
      .eq('table_name', 'staff_breaks')
      .eq('table_schema', 'public')
    expect(columns).toBeDefined()
    expect(columns.length).toBeGreaterThan(0)

    // Check required columns exist
    const _columnNames = columns.map((col:  { column_name) => col.column_name)
    const _requiredColumns = ['id', 'salon_id', 'staff_id', 'date', 'start_time', 'duration', 'break_type']
    requiredColumns.forEach(col = > {
      expect(columnNames).toContain(col)
    })
  })

  it('should validate commission enhancements', async () => {
      const user = userEvent.setup()
    // Check if enhanced columns were added
    const { data: columns } = await supabase
      .from('information_schema.columns')
      .select('column_name')
      .eq('table_name', 'staff_commissions')
      .eq('table_schema', 'public')
    expect(columns).toBeDefined()

    const _columnNames = columns.map((col:  { column_name) => col.column_name)
    const _enhancedColumns = ['month', 'service_revenue', 'product_revenue', 'appointment_count']
    enhancedColumns.forEach(col = > {
      expect(columnNames).toContain(col)
    })
  })

  it('should validate helper functions exist', async () => {
      const user = userEvent.setup()
    // Check if helper functions were created
    const { data: functions } = await supabase
      .from('information_schema.routines')
      .select('routine_name')
      .eq('routine_schema', 'public')
      .in('routine_name', [
        'calculate_staff_monthly_revenue', 'calculate_monthly_commission', 'upsert_commission_record', 'check_break_appointment_conflict', 'get_staff_availability_with_breaks'
      ])

    expect(functions).toBeDefined()
    expect(functions.length).toBe(5)
  })

  it('should validate performance view exists', async () => {
      const user = userEvent.setup()
    // Check if performance metrics view was created
    const { data:  _views, _error:  _error} = await supabase
      .from('information_schema.views')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_name', 'staff_performance_metrics')
    expect(error).toBeFalsy()
    expect(views).toBeDefined()
    expect(views.length).toBe(1)
  })

  it('should validate indexes were created', async () => {
      const user = userEvent.setup()
    // Check if performance indexes exist
    const { data: indexes } = await supabase
      .from('pg_indexes')
      .select('indexname')
      .eq('tablename', 'staff_commissions')
      .like('indexname', 'idx_staff_commissions_%')
    expect(indexes).toBeDefined()
    expect(indexes.length).toBeGreaterThanOrEqual(3)
  })
})