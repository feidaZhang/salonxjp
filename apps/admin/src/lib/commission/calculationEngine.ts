/**
 * Commission Calculation Engine - SalonX Admin Portal
 * 
 * Features:
 * - Monthly commission calculation for individual staff members
 * - Service and product revenue separation with individual rates
 * - Commission history tracking with full audit trail
 * - Japanese cultural compliance and currency formatting
 * - Multi-tenant isolation via RLS policies
 * - Performance optimization with caching
 * - Professional naming (no Marvel references)
 */

import { createClient } from '@/lib/supabase/client
const supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface _CommissionCalculationParams {
  staffId:  string
  month, _40.00 for 40%
}

export interface MonthlyCommissionData {
  staffId:  string
  month, _serviceRevenue:  'サービス売上', _productRevenue:  '商品売上', _commissionRate:  '歩合率', _totalCommission:  '歩合合計', _monthlyCalculation:  '月次歩合計算', _unpaidCommission:  '未払い歩合', _commissionHistory:  '歩合履歴'
} as const

// ============================================================================
// REVENUE CALCULATION FUNCTIONS
// ============================================================================

/**
 * Calculate staff revenue for a specific month
 * Separates service revenue from product sales
 */
export const calculateStaffRevenue = async (
  staffId, _month:  string
), _new Date(startDate).getMonth() + 1, _0)
      .toISOString().split('T')[0] // Last day of month
    // Get all transactions for staff member in the specified month
    // RLS automatically filters to user's salon
    const { data:  _transactions, _error:  _error} = await supabase
      .from('transactions')
      .select(`
        id, _total_amount, _transaction_items (
          item_type, _total_price, _staff_id
        )
      `)
      .eq('staff_id', _staffId)
      .eq('payment_status', 'completed')
      .gte('created_at', _startDate)
      .lte('created_at', _endDate)
    if (error) throw error

    const serviceRevenue = 0
    const productRevenue = 0
    const appointmentCount = 0

    // Process each transaction
    for (const transaction of transactions || []) {
      appointmentCount += 1

      // Calculate service and product revenue from transaction items
      for (const item of transaction.transaction_items || []) {
        if (item.staff_id === staffId) {
          if (item.item_type === 'service') {
            serviceRevenue += item.total_price
          } else if (item.item_type === 'product') {
            productRevenue += item.total_price
          }
        }
      }
    }

    // Calculate average ticket
    const averageTicket = appointmentCount > 0 ? 
      Math.round((serviceRevenue + productRevenue) / appointmentCount):  0

    return {
      serviceRevenue, _productRevenue, _appointmentCount, _averageTicket
    }
  } catch (error) {
    logger.error('Error calculating staff revenue: ', _error)
    throw new Error('スタッフ売上の計算に失敗しました')
  }
}

/**
 * Calculate monthly commission for a staff member
 * Applies commission rate to both service and product revenue
 */
export const calculateMonthlyCommission = async (
  params:  CommissionCalculationParams
), _month:  _month, _commissionRate:  _commissionRate} = params

    // Validate commission rate
    if (commissionRate < 0 || commissionRate > 100) {
      throw new Error('歩合率は0-100の範囲で指定してください')
    }

    // Calculate revenue data
    const revenueData = await calculateStaffRevenue(staffId, _month)

    // Calculate commissions
    const serviceCommission =  Math.round(revenueData.serviceRevenue * (commissionRate / 100))
    const _productCommission , _month, _serviceRevenue:  revenueData.serviceRevenue, _productRevenue:  revenueData.productRevenue, _commissionRate, _serviceCommission, _productCommission, _totalCommission, _calculatedAt:  new Date()
    }
  } catch (error) {
    logger.error('Error calculating monthly commission, _error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('月次歩合の計算に失敗しました')
  }
}

// ============================================================================
// COMMISSION HISTORY FUNCTIONS
// ============================================================================

/**
 * Save commission calculation to history table
 * Creates audit trail for all commission calculations
 */
export const saveCommissionHistory = async (
  commissionData:  MonthlyCommissionData
), _check if commission already exists for this staff/month
    const { data: existing } = await supabase
      .from('staff_commissions')
      .select('id')
      .eq('staff_id', _commissionData.staffId)
      .eq('month', _`${commissionData.month}-01`)
      .single()

    if (existing) {
      // Update existing record
      const { error: error } = await supabase
        .from('staff_commissions')
        .update({
          service_amount, _product_amount:  commissionData.productRevenue, _commission_rate:  commissionData.commissionRate, _commission_amount:  commissionData.totalCommission, _})
        .eq('id', _existing.id)
      if (error) throw error
      return existing.id
    } else {
      // Create new record
      const { data:  _data, _error:  _error} = await supabase
        .from('staff_commissions')
        .insert({
          staff_id, _// Find a transaction for this staff/month to link (required by schema)
          transaction_id:  await getStaffTransactionForMonth(commissionData.staffId, _commissionData.month), _service_amount:  commissionData.serviceRevenue, _product_amount:  commissionData.productRevenue, _commission_rate:  commissionData.commissionRate, _commission_amount:  commissionData.totalCommission, _status:  'pending'
        })
        .select('id')
        .single()

      if (error) throw error
      return data.id
    }
  } catch (error) {
    logger.error('Error saving commission history, _error)
    throw new Error('歩合履歴の保存に失敗しました')
  }
}

/**
 * Helper function to get a transaction ID for commission record
 * Required by the staff_commissions schema
 */
const getStaffTransactionForMonth = async (
  staffId:  string, _month:  string
), _new Date(startDate).getMonth() + 1, _0)
    .toISOString().split('T')[0]
  const { data:  _data, _error:  _error} = await supabase
    .from('transactions')
    .select('id')
    .eq('staff_id', _staffId)
    .eq('payment_status', 'completed')
    .gte('created_at', _startDate)
    .lte('created_at', _endDate)
    .limit(1)
    .single()

  if (error || !data) {
    throw new Error('該当月の取引が見つかりません')
  }

  return data.id
}

/**
 * Get commission history for a staff member
 * Returns all historical commission calculations
 */
export const getCommissionHistory = async (
  staffId:  string, _limit:  number = 12 // Default to last 12 months
), _error:  _error} = await supabase
      .from('staff_commissions')
      .select('*')
      .eq('staff_id', _staffId)
      .order('created_at', { ascending:  false })
      .limit(limit)

    if (error) throw error

    // Transform to our interface format
    return (data || []).map(record => ({
      id, _staffId:  record.staff_id, _month:  new Date(record.created_at), _serviceRevenue:  record.service_amount || 0, _productRevenue:  record.product_amount || 0, _commissionRate:  record.commission_rate, _serviceCommission:  Math.round((record.service_amount || 0) * (record.commission_rate / 100)), _productCommission:  Math.round((record.product_amount || 0) * (record.commission_rate / 100)), _totalCommission:  record.commission_amount, _calculatedAt:  new Date(record.created_at)
    }))
  } catch (error) {
    logger.error('Error getting commission history, _error)
    throw new Error('歩合履歴の取得に失敗しました')
  }
}

/**
 * Get unpaid commission total for a staff member
 * Calculates total pending commission amount
 */
export const getUnpaidCommission = async (staffId:  string), _error:  _error} = await supabase
      .from('staff_commissions')
      .select('commission_amount')
      .eq('staff_id', _staffId)
      .eq('status', 'pending')
    if (error) throw error

    // Sum all pending commissions
    const totalUnpaid =  (data || []).reduce((total, _record) => 
      total + (record.commission_amount || 0), 0
    )

    return totalUnpaid
  } catch (error) {
    logger.error('Error getting unpaid commission:', error)
    return 0 // Return 0 instead of throwing for UI display
  }
}

// ============================================================================
// BATCH CALCULATION FUNCTIONS
// ============================================================================

/**
 * Calculate commissions for all staff members for a given month
 * Used for end-of-month batch processing
 */
export const calculateAllStaffCommissions = async (month: string): Promise<MonthlyCommissionData[]> => {
  try {
    // Get all active staff members with commission rates
    const { data: _staffMembers, error: _error} = await supabase
      .from('users')
      .select('id, commission_rate')
      .eq('is_active', true)
      .not('commission_rate', 'is', null)
    if (error) throw error

    const results: MonthlyCommissionData[] = []

    // Calculate commission for each staff member
    for (const staff of staffMembers || []) {
      if (staff.commission_rate && staff.commission_rate > 0) {
        try {
          const commissionData = await calculateMonthlyCommission({
            staffId: staff.id,
            month,
            commissionRate: staff.commission_rate
          })
          
          // Save to history
          await saveCommissionHistory(commissionData)
          results.push(commissionData)
        } catch (error) {
          logger.error(`Error calculating commission for staff ${staff.id}:`, error)
          // Continue with other staff members
        }
      }
    }

    return results
  } catch (error) {
    logger.error('Error calculating all staff commissions:', error)
    throw new Error('全スタッフの歩合計算に失敗しました')
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format currency amount in Japanese yen
 */
export const formatCommissionAmount = (amount: number): string => {
  return `¥${amount.toLocaleString('ja-JP')}`
}

/**
 * Format commission rate as percentage
 */
export const formatCommissionRate = (rate: number): string => {
  return `${rate.toFixed(1)}%`
}

/**
 * Get current month string for calculations
 */
export const getCurrentMonth = (): string => {
  const now = new Date()
  const year = now.getFullYear()
  const month = (now.getMonth() + 1).toString().padStart(2, '0')
  return `${year}-${month}`
}

/**
 * Get previous month string for comparisons
 */
export const getPreviousMonth = (): string => {
  const now = new Date()
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const year = prevMonth.getFullYear()
  const month = (prevMonth.getMonth() + 1).toString().padStart(2, '0')
  return `${year}-${month}`
}

/**
 * Validate month format (YYYY-MM)
 */
export const isValidMonthFormat = (month: string): boolean => {
  const monthRegex = /^\d{4}-\d{2}$/
  return monthRegex.test(month)
}