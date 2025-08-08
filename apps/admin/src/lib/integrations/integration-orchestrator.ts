/**
 * Integration Orchestrator - SalonX Admin Portal
 * ==============================================
 * 
 * Central orchestration hub for all system integrations
 * Coordinates complex workflows across POS, Appointments, Staff, Settings, and Inventory
 * Features:
 * - End-to-end transaction processing with multi-system coordination
 * - Intelligent workflow orchestration with error handling and rollback
 * - Performance optimization with parallel processing where safe
 * - Multi-tenant isolation ensuring perfect salon_id boundaries
 * - Japanese cultural compliance in all operations
 * - Comprehensive error recovery and compensation mechanisms
 * - Performance targets: <1s for complex multi-system workflows
 */

import { createClient } from '@/lib/supabase/client'
import { getAvailableServices, getAvailableProducts, validateTransactionItems, calculateTransactionPreview, processInventoryDeduction, type POSServiceSelection POSServiceSelection, type POSProductSelection POSProductSelection, type POSTransactionPreview } from './pos-integration'
import { calculateServiceDuration, getStaffServiceCapabilities, generateAppointmentEstimate, getAvailableTimeSlots, type ServiceBasedAppointment ServiceBasedAppointment, type AppointmentServiceEstimate } from './appointments-integration'
import { assignServiceToStaff, calculateCommissionPreview, getStaffSpecializationSummary, type StaffServiceAssignment StaffServiceAssignment, type CommissionPreview } from './staff-integration'
import { applyTaxToPrice, applyPricingRules, checkInventoryRules, type BusinessTaxConfiguration } from './settings-integration'
import { getSyncManager } from '../realtime/cross-system-sync'
import { getIntegrationMonitor } from '../realtime/integration-monitoring'
const supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface CompleteTransactionWorkflow {
  workflowId:  string
  customerId, _orchestration:  'オーケストレーション', _transactionProcessing:  '取引処理', _appointmentBooking:  '予約受付', _bulkUpdate:  '一括更新', _staffOnboarding:  'スタッフオンボーディング', _workflowStep:  'ワークフローステップ', _errorRecovery:  'エラー復旧', _rollback:  'ロールバック', _compensation:  '補償処理'
} as const

// Error messages in Japanese
export const ORCHESTRATION_ERROR_MESSAGES = {
  WORKFLOW_CREATION_FAILED, _STEP_EXECUTION_FAILED:  'ステップの実行に失敗しました', _ROLLBACK_FAILED:  'ロールバックに失敗しました', _VALIDATION_FAILED:  '検証に失敗しました', _INTEGRATION_ERROR:  'システム統合エラー', _TIMEOUT_ERROR:  'タイムアウトエラー', _COMPENSATION_FAILED:  '補償処理に失敗しました', _WORKFLOW_NOT_FOUND:  'ワークフローが見つかりません'
} as const

// ============================================================================
// INTEGRATION ORCHESTRATOR CLASS
// ============================================================================

export class IntegrationOrchestrator {
  private salonId, _CompleteTransactionWorkflow | AppointmentBookingWorkflow> = new Map()

  /**
   * Initialize orchestrator for a salon
   */
  async initialize(salonId:  string), _error)
      throw new Error(ORCHESTRATION_ERROR_MESSAGES.WORKFLOW_CREATION_FAILED)
    }
  }

  // = , _inventory, _staff commission, _and settings systems
   */
  async executeCompleteTransactionWorkflow(
    transactionData:  {
      customerId, _9)}`
    const startTime = new Date()

    // Initialize workflow
    const workflow:  CompleteTransactionWorkflow = {
      workflowId, _customerId:  transactionData.customerId, _staffId:  transactionData.staffId, _items:  [], _appointmentDate:  transactionData.appointmentDate, _estimatedDuration:  0, _subtotal:  0, _taxAmount:  0, _totalAmount:  0, _totalCommission:  0, _paymentMethod:  transactionData.paymentMethod, _status:  'pending', _steps:  [], _createdAt:  startTime
    }

    try {
      this.activeWorkflows.set(workflowId, _workflow)

      // Step 1:  Validate transaction items
      await this.executeWorkflowStep(workflow, {
        stepId:  'validate_items', _stepName:  '取引項目検証', _stepNameKana:  'トリヒキコウモクケンショウ', _status:  'pending', _rollbackRequired:  false, _rollbackCompleted:  false
      }, async () => {
        const validationResults = await validateTransactionItems(transactionData.items)
        const hasInvalidItems = validationResults.some(v => !v.isValid)
        
        if (hasInvalidItems) {
          const invalidItems = validationResults.filter(v => !v.isValid)
          throw new Error(`検証に失敗した項目:  ${invalidItems.map(i => i.validationMessage).join(', ')}`)
        }

        workflow.status = 'processing'
      })

      // Step 2:  Calculate pricing with rules and tax
      await this.executeWorkflowStep(workflow, {
        stepId:  'calculate_pricing', _stepName:  '価格計算', _stepNameKana:  'カカクケイサン', _status:  'pending', _rollbackRequired:  false, _rollbackCompleted:  false
      }, async () => {
        const workflowItems: WorkflowItem[] = []
        const totalDuration = 0

        for (const item of transactionData.items) {
          const basePrice = 0
          const adjustedPrice = 0
          const duration = 0
          const commissionAmount = 0

          if (item.itemType === 'service') {
            // Get service pricing
            const services = await getAvailableServices({ staffId:  item.staffId })
            const service = services.find(s => s.serviceId === item.itemId && s.staffId === (item.staffId || transactionData.staffId))
            
            if (!service) {
              throw new Error(`サービスが見つかりません, _basePrice, {
                staffSkillLevel:  'intermediate', _// Would get from staff data
                appointmentTime:  transactionData.appointmentDate, _dayOfWeek:  transactionData.appointmentDate?.getDay()
              }
            )

            adjustedPrice = pricingResult.adjustedPrice
            commissionAmount = service.estimatedCommission
            totalDuration += duration * item.quantity

          } else if (item.itemType === 'product') {
            // Get product pricing
            const products = await getAvailableProducts()
            const product = products.find(p => p.productId === item.itemId)
            
            if (!product) {
              throw new Error(`商品が見つかりません, _product.currentStock)
            if (inventoryCheck.alertLevel === 'critical') {
              throw new Error(`在庫不足:  ${product.productName}`)
            }
          }

          // Apply tax
          const taxResult = await applyTaxToPrice(adjustedPrice * item.quantity)

          workflowItems.push({
            itemId, _itemType:  item.itemType, _quantity:  item.quantity, _basePrice, _adjustedPrice, _taxAmount:  taxResult.taxAmount, _totalPrice:  taxResult.priceWithTax, _staffId:  item.staffId || transactionData.staffId, _commissionAmount, _isValidated:  true
          })
        }

        workflow.items = workflowItems
        workflow.estimatedDuration = totalDuration
        workflow.subtotal = workflowItems.reduce((sum, _item) => sum + (item.adjustedPrice * item.quantity), _0)
        workflow.taxAmount =  workflowItems.reduce((sum, _item) => sum + item.taxAmount, 0)
        workflow.totalAmount = workflowItems.reduce(_(sum, _item) => sum + item.totalPrice, 0)
        workflow.totalCommission = workflowItems.reduce(_(sum, _item) => sum + item.commissionAmount, 0)
      })

      // Step 3: Process payment
      await this.executeWorkflowStep(workflow, {
        stepId:  'process_payment', _stepName:  '支払い処理', _stepNameKana:  'シハライショリ', _status:  'pending', _rollbackRequired:  true, _rollbackCompleted:  false
      }, async () => {
        // Create transaction record
        const { data: _transaction, error: _error} = await supabase
          .from('transactions')
          .insert({
            salon_id:  this.salonId, _customer_id:  workflow.customerId, _staff_id:  workflow.staffId, _total_amount:  workflow.totalAmount, _tax_amount:  workflow.taxAmount, _payment_method:  workflow.paymentMethod, _payment_status:  'completed', _appointment_date:  transactionData.appointmentDate?.toISOString(), _duration_minutes:  workflow.estimatedDuration
          })
          .select()
          .single()

        if (error) {
          throw new Error(`取引作成エラー, _transaction_id:  transaction.id, _item_type:  item.itemType, _service_id:  item.itemType === 'service' ? item.itemId , _product_id:  item.itemType === 'product' ? item.itemId , _quantity:  item.quantity, _unit_price:  item.adjustedPrice, _total_price:  item.totalPrice, _staff_id:  item.staffId, _commission_amount:  item.commissionAmount
        }))

        const { error, {
        stepId:  'inventory_deduction', _stepName:  '在庫減算', _stepNameKana:  'ザイコゲンザン', _status:  'pending', _rollbackRequired:  true, _rollbackCompleted:  false
      }, async () => {
        const transactionId = workflow.steps.find(s => s.stepId === _workflow.items.map(item => ({
            itemId:  item.itemId, _itemType:  item.itemType, _quantity:  item.quantity
          })), _workflow.staffId
        )
      })

      // Step 5:  Update commission records
      await this.executeWorkflowStep(workflow, {
        stepId:  'commission_update', _stepName:  '歩合更新', _stepNameKana:  'ブアイコウシン', _status:  'pending', _rollbackRequired:  true, _rollbackCompleted:  false
      }, async () => {
        // Commission updates would be handled by the commission calculation engine
        // This is typically done in batch at end of day/month
        logger.info(_`[Orchestrator] Commission update queued for staff:  ${workflow.staffId}`)
      })

      // Complete workflow
      workflow.status = 'completed'
      workflow.completedAt = new Date()

      // Sync with other systems
      const syncManager = getSyncManager()
      await syncManager.initialize(this.salonId)

      logger.info(`[Integration Orchestrator] Transaction workflow completed, _error)
      
      // Execute rollback
      await this.rollbackWorkflow(workflow)
      
      workflow.status = 'failed'
      workflow.error = error instanceof Error ? error.message:  String(error)
      
      throw new Error(`ワークフロー実行エラー, _services, _staff, _and calendar systems
   */
  async executeAppointmentBookingWorkflow(
    appointmentData:  {
      customerId, _9)}`
    const startTime = new Date()

    const workflow:  AppointmentBookingWorkflow = {
      workflowId, _customerId:  appointmentData.customerId, _staffId:  appointmentData.staffId, _serviceId:  appointmentData.serviceId, _appointmentDate:  appointmentData.appointmentDate, _startTime:  appointmentData.startTime, _duration:  0, _estimatedEndTime:  '', _servicePrice:  0, _adjustedPrice:  0, _taxAmount:  0, _totalAmount:  0, _commissionAmount:  0, _status:  'draft', _steps:  [], _createdAt:  startTime
    }

    try {
      this.activeWorkflows.set(workflowId, _workflow)

      // Step 1:  Validate service and staff availability
      await this.executeWorkflowStep(workflow, {
        stepId:  'validate_availability', _stepName:  '空き状況確認', _stepNameKana:  'アキジョウキョウカクニン', _status:  'pending', _rollbackRequired:  false, _rollbackCompleted:  false
      }, async () => {
        // Check if staff can perform the service
        const capabilities = await getStaffServiceCapabilities(appointmentData.serviceId, _appointmentData.appointmentDate)
        const canPerform =  capabilities.some(c , _appointmentData.serviceId, _appointmentData.staffId
        )
        
        const isSlotAvailable = availableSlots.some(
          slot => slot.startTime === appointmentData.startTime && slot.isAvailable
        )
        
        if (!isSlotAvailable) {
          throw new Error('指定された時間は利用できません')
        }
      })

      // Step 2:  Calculate service duration and pricing
      await this.executeWorkflowStep(workflow, {
        stepId:  'calculate_service_details', _stepName:  'サービス詳細計算', _stepNameKana:  'サービスショウサイケイサン', _status:  'pending', _rollbackRequired:  false, _rollbackCompleted:  false
      }, async () => {
        // Get service duration
        const durationCalc = await calculateServiceDuration(appointmentData.serviceId, _appointmentData.staffId)
        workflow.duration =  durationCalc.totalDuration
        workflow.estimatedEndTime , _durationCalc.totalDuration)

        // Get appointment estimate
        const estimate =  await generateAppointmentEstimate(appointmentData.serviceId, _appointmentData.appointmentDate)
        workflow.servicePrice =  estimate.basePrice
        
        // Apply pricing rules
        const _pricingResult , _estimate.basePrice, {
            staffSkillLevel:  'intermediate', _// Would get from staff data
            appointmentTime:  appointmentData.appointmentDate, _dayOfWeek:  appointmentData.appointmentDate.getDay()
          }
        )
        
        workflow.adjustedPrice = pricingResult.adjustedPrice

        // Apply tax
        const taxResult = await applyTaxToPrice(workflow.adjustedPrice)
        workflow.taxAmount = taxResult.taxAmount
        workflow.totalAmount = taxResult.priceWithTax

        // Calculate commission
        const commissionPreview = await calculateCommissionPreview(appointmentData.staffId, _[{
          serviceId:  appointmentData.serviceId, _amount:  workflow.adjustedPrice, _itemType:  'service'
        }])
        
        workflow.commissionAmount = commissionPreview[0]?.commissionAmount || 0
      })

      // Step 3, {
        stepId:  'create_appointment', _stepName:  '予約作成', _stepNameKana:  'ヨヤクサクセイ', _status:  'pending', _rollbackRequired:  true, _rollbackCompleted:  false
      }, async () => {
        const { data: _appointment, error: _error} = await supabase
          .from('appointments')
          .insert({
            salon_id:  this.salonId, _customer_id:  workflow.customerId, _staff_id:  workflow.staffId, _service_id:  workflow.serviceId, _appointment_date:  workflow.appointmentDate.toISOString().split('T')[0], _start_time:  workflow.startTime, _end_time:  workflow.estimatedEndTime, _duration:  workflow.duration, _service_price:  workflow.adjustedPrice, _total_amount:  workflow.totalAmount, _commission_amount:  workflow.commissionAmount, _status:  'confirmed', _notes:  appointmentData.notes
          })
          .select()
          .single()

        if (error) {
          throw new Error(`予約作成エラー, _error)
      
      await this.rollbackWorkflow(workflow)
      
      workflow.status = 'cancelled'
      workflow.error = error instanceof Error ? error.message:  String(error)
      
      throw new Error(`予約ワークフローエラー, _step:  Omit<WorkflowStep, 'startTime' | 'endTime' | 'duration'>, _execution:  () => Promise<void>
  ): Promise<void> {
    const workflowStep: WorkflowStep = {
      ...step,
      status: 'processing',
      startTime: new Date()
    }

    workflow.steps.push(workflowStep)

    try {
      await execution()
      
      workflowStep.status = 'completed'
      workflowStep.endTime = new Date()
      workflowStep.duration = workflowStep.endTime.getTime() - workflowStep.startTime!.getTime()

    } catch (error) {
      workflowStep.status = 'failed'
      workflowStep.endTime = new Date()
      workflowStep.duration = workflowStep.endTime.getTime() - workflowStep.startTime!.getTime()
      workflowStep.error = error instanceof Error ? error.message : String(error)

      throw error
    }
  }

  /**
   * Rollback workflow steps that require rollback
   */
  private async rollbackWorkflow(workflow: CompleteTransactionWorkflow | AppointmentBookingWorkflow): Promise<void> {
    logger.info(`[Integration Orchestrator] Starting rollback for workflow: ${workflow.workflowId}`)

    // Rollback steps in reverse order
    const stepsToRollback = [...workflow.steps]
      .reverse()
      .filter(step => step.rollbackRequired && step.status === 'completed')
    for (const step of stepsToRollback) {
      try {
        await this.rollbackStep(step)
        step.rollbackCompleted = true
      } catch (error) {
        logger.error(`[Integration Orchestrator] Rollback failed for step ${step.stepId}:`, error)
        step.error = `Rollback failed: ${error instanceof Error ? error.message : String(error)}`
      }
    }
  }

  /**
   * Rollback a specific step
   */
  private async rollbackStep(step: WorkflowStep): Promise<void> {
    switch (step.stepId) {
      case 'process_payment':
        if (step.rollbackData?.transactionId) {
          await supabase
            .from('transactions')
            .update({ payment_status: 'cancelled' })
            .eq('id', step.rollbackData.transactionId)
        }
        break

      case 'create_appointment':
        if (step.rollbackData?.appointmentId) {
          await supabase
            .from('appointments')
            .update({ status: 'cancelled' })
            .eq('id', step.rollbackData.appointmentId)
        }
        break

      case 'inventory_deduction':
        // Would restore inventory levels
        logger.info('[Integration Orchestrator] Inventory rollback required')
        break

      default:
        logger.info(`[Integration Orchestrator] No rollback needed for step: ${step.stepId}`)
    }
  }

  /**
   * Get workflow status
   */
  getWorkflowStatus(workflowId: string): CompleteTransactionWorkflow | AppointmentBookingWorkflow | undefined {
    return this.activeWorkflows.get(workflowId)
  }

  /**
   * Calculate end time from start time and duration
   */
  private calculateEndTime(startTime: string, durationMinutes: number): string {
    const [hours, minutes] = startTime.split(':').map(Number)
    const startMinutes = hours * 60 + minutes
    const endMinutes = startMinutes + durationMinutes
    
    const endHours = Math.floor(endMinutes / 60)
    const endMins = endMinutes % 60
    
    return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`
  }

  /**
   * Clean up completed workflows
   */
  cleanup(): void {
    const cutoffTime = Date.now() - (24 * 60 * 60 * 1000) // 24 hours ago
    
    for (const [workflowId, workflow] of this.activeWorkflows) {
      if (workflow.createdAt.getTime() < cutoffTime && 
          (workflow.status === 'completed' || workflow.status === 'failed')) {
        this.activeWorkflows.delete(workflowId)
      }
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let orchestratorInstance: IntegrationOrchestrator | null = null

/**
 * Get singleton orchestrator instance
 */
export const getIntegrationOrchestrator = (): IntegrationOrchestrator => {
  if (!orchestratorInstance) {
    orchestratorInstance = new IntegrationOrchestrator()
  }
  return orchestratorInstance
}

/**
 * Initialize orchestrator for a salon
 */
export const initializeIntegrationOrchestrator = async (salonId: string): Promise<IntegrationOrchestrator> => {
  const orchestrator = getIntegrationOrchestrator()
  await orchestrator.initialize(salonId)
  return orchestrator
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format workflow status in Japanese
 */
export const formatWorkflowStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    'pending': '待機中',
    'processing': '処理中',
    'completed': '完了',
    'failed': '失敗',
    'cancelled': 'キャンセル',
    'draft': '下書き',
    'confirmed': '確定'
  }
  return statusMap[status] || status
}

/**
 * Get workflow status color for UI
 */
export const getWorkflowStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    'pending': 'text-yellow-600',
    'processing': 'text-blue-600',
    'completed': 'text-green-600',
    'failed': 'text-red-600',
    'cancelled': 'text-gray-600',
    'draft': 'text-gray-500',
    'confirmed': 'text-green-600'
  }
  return colorMap[status] || 'text-gray-600'
}