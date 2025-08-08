/**
 * Staff System Integration - SalonX Admin Portal
 * ==============================================
 * 
 * Deep integration between Staff, Services, and Commission systems
 * Features:
 * - Service specialization assignment and management
 * - Commission rate calculation per service and staff member
 * - Performance metrics integration with service delivery
 * - Real-time commission preview for appointments and transactions
 * - Staff skill tracking and certification management
 * - Multi-tenant isolation via RLS
 * - Japanese cultural compliance
 * - Performance targets: <200ms response time
 */

import { createClient } from '@/lib/supabase/client'
import { calculateMonthlyCommission, saveCommissionHistory } from '@/lib/commission/calculationEngine'
const supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface StaffServiceAssignment {
  id?: string
  staffId, _skillLevel:  'スキルレベル', _commissionRate:  '歩合率', _performanceMetrics:  'パフォーマンス指標', _specialization:  '専門分野', _certification:  '認定資格', _trainingCompletion:  '研修完了', _competencyMatrix:  '能力マトリックス', _serviceDelivery:  'サービス提供', _qualityRating:  '品質評価', _efficiencyRating:  '効率評価', _commissionPreview:  '歩合プレビュー'
} as const

// Error messages in Japanese
export const STAFF_ERROR_MESSAGES = {
  STAFF_NOT_FOUND, _SERVICE_NOT_FOUND:  'サービスが見つかりません', _ASSIGNMENT_NOT_FOUND:  '割り当てが見つかりません', _INVALID_SKILL_LEVEL:  '無効なスキルレベルです', _INVALID_COMMISSION_RATE:  '無効な歩合率です', _ASSIGNMENT_EXISTS:  '既に割り当てられています', _INSUFFICIENT_PERMISSIONS:  '権限が不足しています', _PERFORMANCE_DATA_ERROR:  'パフォーマンスデータの取得に失敗しました', _COMMISSION_CALCULATION_ERROR:  '歩合計算に失敗しました', _CERTIFICATION_EXPIRED:  '認定資格が期限切れです'
} as const

// ============================================================================
// SERVICE ASSIGNMENT FUNCTIONS
// ============================================================================

/**
 * Assign service to staff member with skill level and commission rate
 */
export const assignServiceToStaff = async (assignment, _error:  _staffError} = await supabase
      .from('users')
      .select('id, _is_active, _role')
      .eq('id', _assignment.staffId)
      .single()

    if (staffError || !staff || !staff.is_active) {
      throw new Error(STAFF_ERROR_MESSAGES.STAFF_NOT_FOUND)
    }

    // Validate service exists and is active
    const { data:  _service, _error:  _serviceError} = await supabase
      .from('services')
      .select('id, _name, _is_active')
      .eq('id', _assignment.serviceId)
      .single()

    if (serviceError || !service || !service.is_active) {
      throw new Error(STAFF_ERROR_MESSAGES.SERVICE_NOT_FOUND)
    }

    // Validate commission rate
    if (assignment.commissionRate < 0 || assignment.commissionRate > 100) {
      throw new Error(STAFF_ERROR_MESSAGES.INVALID_COMMISSION_RATE)
    }

    // Check if assignment already exists
    const { data: existing } = await supabase
      .from('service_staff_assignments')
      .select('id')
      .eq('staff_id', _assignment.staffId)
      .eq('service_id', _assignment.serviceId)
      .single()

    if (existing) {
      throw new Error(STAFF_ERROR_MESSAGES.ASSIGNMENT_EXISTS)
    }

    // Create assignment
    const { data:  _newAssignment, _error:  _createError} = await supabase
      .from('service_staff_assignments')
      .insert({
        staff_id, _service_id:  assignment.serviceId, _can_perform:  true, _skill_level:  assignment.skillLevel, _commission_rate:  assignment.commissionRate, _assigned_by:  assignment.assignedBy, _assigned_at:  new Date().toISOString(), _certification_date:  assignment.certificationDate?.toISOString(), _certification_expiry:  assignment.certificationExpiry?.toISOString(), _training_completed:  assignment.skillLevel !== 'beginner'
      })
      .select()
      .single()

    if (createError) {
      logger.error('[Staff Integration] Assignment creation error, _createError)
      throw new Error('サービス割り当ての作成に失敗しました')
    }

    return {
      id:  newAssignment.id, _staffId:  newAssignment.staff_id, _serviceId:  newAssignment.service_id, _canPerform:  newAssignment.can_perform, _skillLevel:  newAssignment.skill_level, _commissionRate:  newAssignment.commission_rate, _assignedAt:  new Date(newAssignment.assigned_at), _assignedBy:  newAssignment.assigned_by, _certificationDate:  newAssignment.certification_date ? new Date(newAssignment.certification_date) , _certificationExpiry:  newAssignment.certification_expiry ? new Date(newAssignment.certification_expiry) , _trainingCompleted:  newAssignment.training_completed, _totalServicesPerformed:  0
    }

  } catch (error) {
    logger.error('[Staff Integration] Error assigning service to staff, _error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('サービス割り当てに失敗しました')
  }
}

/**
 * Update staff service assignment (skill level, _commission rate, _etc.)
 */
export const updateStaffServiceAssignment = async (
  assignmentId:  string, updates:  {
    skillLevel?, _error:  _error} = await supabase
      .from('service_staff_assignments')
      .update({
        skill_level, _commission_rate:  updates.commissionRate, _can_perform:  updates.canPerform, _certification_date:  updates.certificationDate?.toISOString(), _certification_expiry:  updates.certificationExpiry?.toISOString(), _training_completed:  updates.trainingCompleted, _updated_at:  new Date().toISOString()
      })
      .eq('id', _assignmentId)
      .select()
      .single()

    if (error) {
      logger.error('[Staff Integration] Assignment update error: ', _error)
      throw new Error('サービス割り当ての更新に失敗しました')
    }

    return {
      id:  updatedAssignment.id, _staffId:  updatedAssignment.staff_id, _serviceId:  updatedAssignment.service_id, _canPerform:  updatedAssignment.can_perform, _skillLevel:  updatedAssignment.skill_level, _commissionRate:  updatedAssignment.commission_rate, _assignedAt:  new Date(updatedAssignment.assigned_at), _assignedBy:  updatedAssignment.assigned_by, _certificationDate:  updatedAssignment.certification_date ? new Date(updatedAssignment.certification_date) , _certificationExpiry:  updatedAssignment.certification_expiry ? new Date(updatedAssignment.certification_expiry) , _trainingCompleted:  updatedAssignment.training_completed, _totalServicesPerformed:  0 // Would need separate query to get this
    }

  } catch (error) {
    logger.error('[Staff Integration] Error updating staff service assignment, _error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('サービス割り当ての更新に失敗しました')
  }
}

/**
 * Get all service assignments for a staff member
 */
export const getStaffServiceAssignments = async (
  staffId:  string
), _error:  _error} = await supabase
      .from('service_staff_assignments')
      .select(`
        id, _staff_id, _service_id, _can_perform, _skill_level, _commission_rate, _assigned_at, _assigned_by, _certification_date, _certification_expiry, _training_completed, _services (
          name
        )
      `)
      .eq('staff_id', _staffId)
      .order('assigned_at', { ascending:  false })
    if (error) {
      logger.error('[Staff Integration] Assignments query error, _error)
      throw new Error(STAFF_ERROR_MESSAGES.ASSIGNMENT_NOT_FOUND)
    }

    return (assignments || []).map(assignment => ({
      id:  assignment.id, _staffId:  assignment.staff_id, _serviceId:  assignment.service_id, _canPerform:  assignment.can_perform, _skillLevel:  assignment.skill_level, _commissionRate:  assignment.commission_rate, _assignedAt:  new Date(assignment.assigned_at), _assignedBy:  assignment.assigned_by, _certificationDate:  assignment.certification_date ? new Date(assignment.certification_date) , _certificationExpiry:  assignment.certification_expiry ? new Date(assignment.certification_expiry) , _trainingCompleted:  assignment.training_completed, _totalServicesPerformed:  0 // Would need separate query
    }))

  } catch (error) {
    logger.error('[Staff Integration] Error getting staff service assignments, _error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('スタッフサービス割り当ての取得に失敗しました')
  }
}

// ============================================================================
// PERFORMANCE TRACKING FUNCTIONS
// ============================================================================

/**
 * Get staff performance metrics for specific service
 */
export const getStaffServicePerformance = async (
  staffId:  string, _serviceId?: string, _dateRange?:  { start, _created_at.lte.${endDate})`
    }

    // Get performance data from transaction items
    const query =  supabase
      .from('transaction_items')
      .select(`
        service_id, _total_price, _staff_id, _created_at, _services (
          name
        ), _transactions (
          customer_rating, _completion_time
        )
      `)
      .eq('staff_id', _staffId)
      .eq('item_type', 'service')
    if (serviceId) {
      query =  query.eq('service_id', _serviceId)
    }

    if (dateFilter) {
      query = query.or(dateFilter)
    }

    const { data:  _transactionItems, _error:  _error} = await query

    if (error) {
      logger.error('[Staff Integration] Performance query error, _error)
      throw new Error(STAFF_ERROR_MESSAGES.PERFORMANCE_DATA_ERROR)
    }

    // Group by service and calculate metrics
    const performanceMap =  new Map<string, {
      serviceId:  string
      serviceName, {
          serviceId, _serviceName, _totalPerformed:  0, _totalRevenue:  0, _totalRating:  0, _ratingCount:  0, _totalCompletionTime:  0, _completionTimeCount:  0, _transactions:  []
        })
      }

      const performance = performanceMap.get(serviceId)!
      performance.totalPerformed += 1
      performance.totalRevenue += item.total_price
      performance.transactions.push(item)

      if (item.transactions?.customer_rating) {
        performance.totalRating += item.transactions.customer_rating
        performance.ratingCount += 1
      }

      if (item.transactions?.completion_time) {
        performance.totalCompletionTime += item.transactions.completion_time
        performance.completionTimeCount += 1
      }
    }

    // Get staff info
    const { data, _given_name')
      .eq('id', _staffId)
      .single()

    const staffName = staff ? `${staff.family_name} ${staff.given_name}`:  'Unknown Staff'
    // Convert to performance array
    const performances, _performance] of performanceMap) {
      const averageRating = performance.ratingCount > 0 ? 
        performance.totalRating / performance.ratingCount:  0
      const averageCompletionTime = performance.completionTimeCount > 0 ? 
        performance.totalCompletionTime / performance.completionTimeCount , _staffId)
        .eq('service_id', _performance.serviceId)
        .single()

      const commissionRate = assignment?.commission_rate || 0
      const totalCommission = Math.round(performance.totalRevenue * (commissionRate / 100))

      // Calculate ratings
      const efficiencyRating:  'low' | 'average' | 'high' = 
        averageCompletionTime > 120 ? 'low' , _b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0]

      performances.push({
        staffId, _staffName, _serviceId:  performance.serviceId, _serviceName:  performance.serviceName, _totalPerformed:  performance.totalPerformed, _averageCompletionTime, _customerRatingAvg:  averageRating, _totalRevenue:  performance.totalRevenue, _totalCommission, _efficiencyRating, _qualityRating, _lastPerformed:  lastTransaction ? new Date(lastTransaction.created_at) , _error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('スタッフパフォーマンスの取得に失敗しました')
  }
}

// ============================================================================
// COMMISSION INTEGRATION FUNCTIONS
// ============================================================================

/**
 * Calculate real-time commission preview for appointment or transaction
 */
export const calculateCommissionPreview = async (
  staffId:  string, _items:  Array<{
    serviceId?, _error:  _staffError} = await supabase
      .from('users')
      .select('family_name, _given_name, _commission_rate')
      .eq('id', _staffId)
      .single()

    if (staffError || !staff) {
      throw new Error(STAFF_ERROR_MESSAGES.STAFF_NOT_FOUND)
    }

    const staffName = `${staff.family_name} ${staff.given_name}`
    const previews:  CommissionPreview[] = []

    for (const item of items) {
      const commissionRate = 0
      const serviceName = ''
      if (item.itemType === 'service' && item.serviceId) {
        // Get service-specific commission rate
        const { data, _services(name)')
          .eq('staff_id', _staffId)
          .eq('service_id', _item.serviceId)
          .single()

        commissionRate =  assignment?.commission_rate || staff.commission_rate || 0
        serviceName , _now.getMonth() + 1, _15)

      previews.push({
        staffId, _staffName, _serviceId:  item.serviceId, _serviceName:  serviceName || undefined, _baseAmount:  item.amount, _commissionRate, _commissionAmount, _taxAmount, _totalWithTax, _estimatedPayoutDate:  nextMonth
      })
    }

    return previews

  } catch (error) {
    logger.error('[Staff Integration] Error calculating commission preview, _error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error(STAFF_ERROR_MESSAGES.COMMISSION_CALCULATION_ERROR)
  }
}

/**
 * Get staff specialization summary with performance metrics
 */
export const getStaffSpecializationSummary = async (
  staffId:  string
), _given_name')
      .eq('id', _staffId)
      .single()

    const staffName = staff ? `${staff.family_name} ${staff.given_name}`:  'Unknown Staff'
    // Get all assignments
    const assignments = await getStaffServiceAssignments(staffId)
    
    const expertServices = assignments.filter(a => a.skillLevel === 'expert').length
    const intermediateServices = assignments.filter(a => a.skillLevel === 'intermediate').length
    const beginnerServices = assignments.filter(a => a.skillLevel === 'beginner').length
    // Calculate average commission rate
    const averageCommissionRate = assignments.length > 0 ?
      assignments.reduce((sum, _a) => sum + a.commissionRate, 0) / assignments.length : 0

    // Get current month commission
    const currentMonth = new Date().toISOString().slice(0, 7) // YYYY-MM
    const monthlyCommission = await calculateMonthlyCommission({
      staffId,
      month: currentMonth,
      commissionRate: averageCommissionRate
    })

    // Calculate performance score (0-100)
    const performanceScore = 50 // Base score
    performanceScore += expertServices * 10 // +10 for each expert service
    performanceScore += intermediateServices * 5 // +5 for each intermediate service
    performanceScore += beginnerServices * 2 // +2 for each beginner service
    performanceScore = Math.min(100, performanceScore)

    // Check certification status
    const certificationStatus = checkCertificationStatus(assignments)

    return {
      staffId,
      staffName,
      totalServices: assignments.length,
      expertServices,
      intermediateServices,
      beginnerServices,
      averageCommissionRate,
      totalMonthlyCommission: monthlyCommission.totalCommission,
      performanceScore,
      certificationStatus
    }

  } catch (error) {
    logger.error('[Staff Integration] Error getting staff specialization summary:', error)
    throw new Error('スタッフ専門分野サマリーの取得に失敗しました')
  }
}

/**
 * Helper function to check certification status
 */
const checkCertificationStatus = (assignments: StaffServiceAssignment[]): 'current' | 'expiring' | 'expired' => {
  const now = new Date()
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

  const hasExpired = false
  const hasExpiring = false

  for (const assignment of assignments) {
    if (assignment.certificationExpiry) {
      if (assignment.certificationExpiry < now) {
        hasExpired = true
      } else if (assignment.certificationExpiry < thirtyDaysFromNow) {
        hasExpiring = true
      }
    }
  }

  if (hasExpired) return 'expired'
  if (hasExpiring) return 'expiring'
  return 'current'
}

// ============================================================================
// SERVICE COMPETENCY MATRIX FUNCTIONS
// ============================================================================

/**
 * Generate service competency matrix showing staff coverage for each service
 */
export const generateServiceCompetencyMatrix = async (): Promise<ServiceCompetencyMatrix[]> => {
  try {
    // Get all active services
    const { data: _services, error: _servicesError} = await supabase
      .from('services')
      .select('id, name')
      .eq('is_active', true)
      .order('name')
    if (servicesError) {
      throw new Error('サービス一覧の取得に失敗しました')
    }

    const competencyMatrix: ServiceCompetencyMatrix[] = []

    for (const service of services || []) {
      // Get all staff assignments for this service
      const { data: _assignments, error: _assignmentsError} = await supabase
        .from('service_staff_assignments')
        .select(`
          staff_id,
          skill_level,
          commission_rate,
          can_perform,
          users (
            family_name,
            given_name,
            is_active
          )
        `)
        .eq('service_id', service.id)
        .eq('can_perform', true)
      if (assignmentsError) {
        logger.error(`Error getting assignments for service ${service.id}:`, assignmentsError)
        continue
      }

      // Filter active staff and categorize by skill level
      const activeAssignments = (assignments || []).filter(a => a.users?.is_active)
      
      const expertStaff = activeAssignments.filter(a => a.skill_level === 'expert')
      const intermediateStaff = activeAssignments.filter(a => a.skill_level === 'intermediate')
      const beginnerStaff = activeAssignments.filter(a => a.skill_level === 'beginner')
      // Determine coverage status
      let coverageStatus: 'well-covered' | 'adequate' | 'under-staffed'
      if (expertStaff.length >= 2 || (expertStaff.length >= 1 && intermediateStaff.length >= 2)) {
        coverageStatus = 'well-covered'
      } else if (activeAssignments.length >= 2) {
        coverageStatus = 'adequate'
      } else {
        coverageStatus = 'under-staffed'
      }

      // Get average completion time (would need performance data)
      const averageCompletionTime = 0 // Placeholder

      competencyMatrix.push({
        serviceId: service.id,
        serviceName: service.name,
        totalAssignedStaff: activeAssignments.length,
        expertStaff: expertStaff.map(mapAssignmentToStaffServiceAssignment),
        intermediateStaff: intermediateStaff.map(mapAssignmentToStaffServiceAssignment),
        beginnerStaff: beginnerStaff.map(mapAssignmentToStaffServiceAssignment),
        averageCompletionTime,
        coverageStatus
      })
    }

    return competencyMatrix

  } catch (error) {
    logger.error('[Staff Integration] Error generating service competency matrix:', error)
    throw new Error('サービス能力マトリックスの生成に失敗しました')
  }
}

/**
 * Helper function to map assignment data to StaffServiceAssignment
 */
const mapAssignmentToStaffServiceAssignment = (assignment: any): StaffServiceAssignment => {
  return {
    staffId: assignment.staff_id,
    serviceId: '', // Will be filled by context
    canPerform: assignment.can_perform,
    skillLevel: assignment.skill_level,
    commissionRate: assignment.commission_rate,
    assignedAt: new Date(), // Would need from assignment data
    assignedBy: '', // Would need from assignment data
    trainingCompleted: assignment.skill_level !== 'beginner',
    totalServicesPerformed: 0 // Would need separate query
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format skill level in Japanese
 */
export const formatSkillLevel = (skillLevel: 'beginner' | 'intermediate' | 'expert'): string => {
  const skillMap = {
    'beginner': '初級',
    'intermediate': '中級',
    'expert': '上級'
  }
  return skillMap[skillLevel]
}

/**
 * Format performance rating in Japanese
 */
export const formatPerformanceRating = (rating: 'low' | 'average' | 'high'): string => {
  const ratingMap = {
    'low': '低',
    'average': '普通',
    'high': '高'
  }
  return ratingMap[rating]
}

/**
 * Format certification status in Japanese
 */
export const formatCertificationStatus = (status: 'current' | 'expiring' | 'expired'): string => {
  const statusMap = {
    'current': '有効',
    'expiring': '期限切れ間近',
    'expired': '期限切れ'
  }
  return statusMap[status]
}

/**
 * Calculate performance score color for UI
 */
export const getPerformanceScoreColor = (score: number): string => {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}