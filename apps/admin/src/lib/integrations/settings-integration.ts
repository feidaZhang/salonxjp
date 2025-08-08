/**
 * Settings System Integration - SalonX Admin Portal
 * ================================================
 * 
 * Deep integration between Settings and all other salon systems
 * Features:
 * - Dynamic tax rate application across all pricing systems
 * - Business rules configuration affecting services, appointments, and inventory
 * - Service category management with automatic pricing updates
 * - Inventory alert thresholds and automatic reorder rules
 * - Pricing strategy rules with bulk updates
 * - Multi-tenant isolation via RLS
 * - Japanese cultural compliance
 * - Performance targets: <100ms response time for settings queries
 */

import { createClient } from '@/lib/supabase/client
const supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface _BusinessTaxConfiguration {
  taxRate: number
  taxType: 'consumption' | 'service' | 'luxury'
  taxName: string
  taxNameKana: string
  isInclusive: boolean
  effectiveDate: Date
  region: string
  taxId: string
}

export interface _PricingStrategyRule {
  id: string
  name: string
  nameKana: string
  ruleType: 'percentage_increase' | 'percentage_decrease' | 'fixed_markup' | 'tiered_pricing'
  categoryIds: string[]
  serviceIds: string[]
  percentageAdjustment?: number
  fixedAdjustment?: number
  conditions: PricingCondition[]
  isActive: boolean
  validFrom: Date
  validUntil?: Date
  priority: number
}

export interface PricingCondition {
  field: 'service_category' | 'service_duration' | 'staff_skill_level' | 'appointment_time' | 'day_of_week'
  operator: 'equals' | 'greater_than' | 'less_than' | 'in' | 'between'
  value: string | number | string[]
  description: string
}

export interface _InventoryBusinessRule {
  id: string
  name: string
  nameKana: string
  ruleType: 'low_stock_alert' | 'auto_reorder' | 'price_adjustment' | 'usage_tracking'
  categoryIds: string[]
  productIds: string[]
  thresholds: {
    warningLevel: number
    criticalLevel: number
    reorderLevel: number
    maxStockLevel: number
  }
  actions: InventoryAction[]
  isActive: boolean
  priority: number
}

export interface _InventoryAction {
  actionType: 'send_alert' | 'create_order' | 'adjust_price' | 'restrict_sales'
  parameters: Record<string, unknown>
  delayMinutes: number
  recipientRoles: string[]
}

export interface ServiceCategoryConfiguration {
  id: string
  name: string
  nameKana: string
  color: string
  description: string
  bufferTimeMinutes: number
  setupTimeMinutes: number
  cleanupTimeMinutes: number
  defaultCommissionRate: number
  requiresCertification: boolean
  certificationValidityMonths: number
  pricingTier: 'basic' | 'premium' | 'luxury'
  isActive: boolean
  displayOrder: number
}

export interface _AppointmentBusinessRule {
  id: string
  name: string
  nameKana: string
  ruleType: 'booking_window' | 'cancellation_policy' | 'no_show_policy' | 'double_booking'
  conditions: BusinessRuleCondition[]
  actions: BusinessRuleAction[]
  isActive: boolean
  priority: number
}

export interface _BusinessRuleCondition {
  field: string
  operator: string
  value: any
  logicalOperator?: 'and' | 'or'
}

export interface _BusinessRuleAction {
  actionType: string
  parameters: Record<string, unknown>
  isImmediate: boolean
}

// Japanese terminology for settings integration
export const _SETTINGS_INTEGRATION_TERMS = {
  taxConfiguration: '税金設定',
  pricingStrategy: '価格戦略',
  businessRules: 'ビジネスルール',
  inventoryThresholds: '在庫閾値',
  categoryConfiguration: 'カテゴリ設定',
  automaticReorder: '自動発注',
  priceAdjustment: '価格調整',
  alertConfiguration: 'アラート設定',
  commissionSettings: '歩合設定',
  appointmentRules: '予約ルール',
  operatingHours: '営業時間',
  holidaySettings: '休日設定'
} as const

// Error messages in Japanese
export const _SETTINGS_ERROR_MESSAGES = {
  TAX_RATE_INVALID: '無効な税率です',
  PRICING_RULE_CONFLICT: '価格ルールが競合しています',
  CATEGORY_NOT_FOUND: 'カテゴリが見つかりません',
  BUSINESS_RULE_INVALID: '無効なビジネスルールです',
  SETTINGS_UPDATE_FAILED: '設定の更新に失敗しました',
  RULE_VALIDATION_ERROR: 'ルール検証エラー',
  CONFIGURATION_CONFLICT: '設定が競合しています',
  INTEGRATION_ERROR: 'システム連携エラー'
} as const

// ============================================================================
// TAX CONFIGURATION FUNCTIONS
// ============================================================================

/**
 * Get current tax configuration for the salon
 * Returns active tax settings for pricing calculations
 */
export const getCurrentTaxConfiguration = async (): Promise<BusinessTaxConfiguration> => {
  try {
    const { data: _settings, error: _error} = await supabase
      .from('salon_settings')
      .select(`
        tax_rate,
        tax_inclusive_pricing,
        consumption_tax_rate,
        updated_at
      `)
      .single()

    if (error) {
      logger.error('[Settings Integration] Tax configuration query error:', error)
      // Return default Japanese consumption tax
      return {
        taxRate: 0.10, // 10% consumption tax
        taxType: 'consumption',
        taxName: '消費税',
        taxNameKana: 'ショウヒゼイ',
        isInclusive: true,
        effectiveDate: new Date(),
        region: 'JP',
        taxId: 'jp_consumption_tax'
      }
    }

    return {
      taxRate: settings.consumption_tax_rate || 0.10,
      taxType: 'consumption',
      taxName: '消費税',
      taxNameKana: 'ショウヒゼイ',
      isInclusive: settings.tax_inclusive_pricing || true,
      effectiveDate: new Date(settings.updated_at),
      region: 'JP',
      taxId: 'jp_consumption_tax'
    }

  } catch (error) {
    logger.error('[Settings Integration] Error getting tax configuration:', error)
    throw new Error(SETTINGS_ERROR_MESSAGES.TAX_RATE_INVALID)
  }
}

/**
 * Apply tax configuration to price calculation
 */
export const applyTaxToPrice = async (
  basePrice: number,
  isServicePrice: boolean = true
): Promise<{ priceWithTax: number; taxAmount: number; displayPrice: number }> => {
  try {
    const taxConfig = await getCurrentTaxConfiguration()
    
    let taxAmount: number
    let priceWithTax: number
    let displayPrice: number

    if (taxConfig.isInclusive) {
      // Tax is included in the base price
      priceWithTax = basePrice
      taxAmount = Math.round(basePrice * taxConfig.taxRate / (1 + taxConfig.taxRate))
      displayPrice = basePrice
    } else {
      // Tax is added to the base price
      taxAmount = Math.round(basePrice * taxConfig.taxRate)
      priceWithTax = basePrice + taxAmount
      displayPrice = priceWithTax
    }

    return {
      priceWithTax,
      taxAmount,
      displayPrice
    }

  } catch (error) {
    logger.error('[Settings Integration] Error applying tax to price:', error)
    throw new Error(SETTINGS_ERROR_MESSAGES.TAX_RATE_INVALID)
  }
}

// ============================================================================
// PRICING STRATEGY FUNCTIONS
// ============================================================================

/**
 * Get active pricing rules for services and categories
 */
export const getActivePricingRules = async (filters?: {
  categoryId?: string
  serviceId?: string
  effectiveDate?: Date
}): Promise<PricingStrategyRule[]> => {
  try {
    const query = supabase
      .from('pricing_rules')
      .select(`
        id,
        name,
        name_kana,
        rule_type,
        category_ids,
        service_ids,
        percentage_adjustment,
        fixed_adjustment,
        conditions,
        is_active,
        valid_from,
        valid_until,
        priority
      `)
      .eq('is_active', true)
      .lte('valid_from', (filters?.effectiveDate || new Date()).toISOString())
      .order('priority', { ascending: false })
    // Filter by valid until date
    if (filters?.effectiveDate) {
      query = query.or(`valid_until.is.null,valid_until.gte.${filters.effectiveDate.toISOString()}`)
    }

    const { data: _rules, error: _error} = await query

    if (error) {
      logger.error('[Settings Integration] Pricing rules query error:', error)
      return []
    }

    // Filter by category or service if specified
    const filteredRules = (rules || []).filter(rule => {
      if (filters?.categoryId && rule.category_ids && !rule.category_ids.includes(filters.categoryId)) {
        return false
      }
      if (filters?.serviceId && rule.service_ids && !rule.service_ids.includes(filters.serviceId)) {
        return false
      }
      return true
    })

    return filteredRules.map(rule => ({
      id: rule.id,
      name: rule.name,
      nameKana: rule.name_kana,
      ruleType: rule.rule_type,
      categoryIds: rule.category_ids || [],
      serviceIds: rule.service_ids || [],
      percentageAdjustment: rule.percentage_adjustment,
      fixedAdjustment: rule.fixed_adjustment,
      conditions: rule.conditions || [],
      isActive: rule.is_active,
      validFrom: new Date(rule.valid_from),
      validUntil: rule.valid_until ? new Date(rule.valid_until) : undefined,
      priority: rule.priority
    }))

  } catch (error) {
    logger.error('[Settings Integration] Error getting pricing rules:', error)
    throw new Error('価格ルールの取得に失敗しました')
  }
}

/**
 * Apply pricing rules to service price
 */
export const applyPricingRules = async (
  serviceId: string,
  basePrice: number,
  context?: {
    categoryId?: string
    staffSkillLevel?: string
    appointmentTime?: Date
    dayOfWeek?: number
  }
): Promise<{ adjustedPrice: number; appliedRules: string[]; priceBreakdown: unknown[] }> => {
  try {
    const rules = await getActivePricingRules({
      serviceId,
      categoryId: context?.categoryId,
      effectiveDate: context?.appointmentTime
    })

    const adjustedPrice = basePrice
    const appliedRules: string[] = []
    const priceBreakdown: unknown[] = []

    // Apply rules in priority order
    for (const rule of rules) {
      const shouldApply = true

      // Check conditions
      for (const condition of rule.conditions) {
        const conditionMet = evaluatePricingCondition(condition, context)
        if (!conditionMet) {
          shouldApply = false
          break
        }
      }

      if (shouldApply) {
        const adjustment = 0

        switch (rule.ruleType) {
          case 'percentage_increase':
            adjustment = Math.round(adjustedPrice * (rule.percentageAdjustment || 0) / 100)
            adjustedPrice += adjustment
            break
          case 'percentage_decrease':
            adjustment = Math.round(adjustedPrice * (rule.percentageAdjustment || 0) / 100)
            adjustedPrice -= adjustment
            break
          case 'fixed_markup':
            adjustment = rule.fixedAdjustment || 0
            adjustedPrice += adjustment
            break
        }

        appliedRules.push(rule.name)
        priceBreakdown.push({
          ruleName: rule.name,
          ruleType: rule.ruleType,
          adjustment,
          priceAfterAdjustment: adjustedPrice
        })
      }
    }

    return {
      adjustedPrice: Math.max(0, adjustedPrice), // Ensure price is not negative
      appliedRules,
      priceBreakdown
    }

  } catch (error) {
    logger.error('[Settings Integration] Error applying pricing rules:', error)
    throw new Error('価格ルールの適用に失敗しました')
  }
}

/**
 * Evaluate a pricing condition against context
 */
const evaluatePricingCondition = (
  condition: PricingCondition,
  context?: {
    categoryId?: string
    staffSkillLevel?: string
    appointmentTime?: Date
    dayOfWeek?: number
  }
): boolean => {
  if (!context) return false

  switch (condition.field) {
    case 'service_category':
      return condition.operator === 'equals' && context.categoryId === condition.value
    case 'staff_skill_level':
      return condition.operator === 'equals' && context.staffSkillLevel === condition.value
    case 'day_of_week':
      return condition.operator === 'equals' && context.dayOfWeek === condition.value
    case 'appointment_time':
      if (!context.appointmentTime) return false
      const hour = context.appointmentTime.getHours()
      if (condition.operator === 'between' && Array.isArray(condition.value)) {
        return hour >= condition.value[0] && hour <= condition.value[1]
      }
      return false

    default:
      return false
  }
}

// ============================================================================
// INVENTORY BUSINESS RULES FUNCTIONS
// ============================================================================

/**
 * Get active inventory business rules
 */
export const getInventoryBusinessRules = async (filters?: {
  ruleType?: string
  categoryId?: string
  productId?: string
}): Promise<InventoryBusinessRule[]> => {
  try {
    const query = supabase
      .from('inventory_business_rules')
      .select(`
        id,
        name,
        name_kana,
        rule_type,
        category_ids,
        product_ids,
        thresholds,
        actions,
        is_active,
        priority
      `)
      .eq('is_active', true)
      .order('priority', { ascending: false })
    if (filters?.ruleType) {
      query = query.eq('rule_type', filters.ruleType)
    }

    const { data: _rules, error: _error} = await query

    if (error) {
      logger.error('[Settings Integration] Inventory rules query error:', error)
      return []
    }

    // Filter by category or product if specified
    const filteredRules = (rules || []).filter(rule => {
      if (filters?.categoryId && rule.category_ids && !rule.category_ids.includes(filters.categoryId)) {
        return false
      }
      if (filters?.productId && rule.product_ids && !rule.product_ids.includes(filters.productId)) {
        return false
      }
      return true
    })

    return filteredRules.map(rule => ({
      id: rule.id,
      name: rule.name,
      nameKana: rule.name_kana,
      ruleType: rule.rule_type,
      categoryIds: rule.category_ids || [],
      productIds: rule.product_ids || [],
      thresholds: rule.thresholds || {
        warningLevel: 10,
        criticalLevel: 5,
        reorderLevel: 3,
        maxStockLevel: 100
      },
      actions: rule.actions || [],
      isActive: rule.is_active,
      priority: rule.priority
    }))

  } catch (error) {
    logger.error('[Settings Integration] Error getting inventory business rules:', error)
    throw new Error('在庫ビジネスルールの取得に失敗しました')
  }
}

/**
 * Check inventory levels against business rules and trigger actions
 */
export const checkInventoryRules = async (
  productId: string,
  currentStock: number
): Promise<{
  triggeredRules: string[]
  alertLevel: 'none' | 'warning' | 'critical'
  recommendedActions: string[]
}> => {
  try {
    const rules = await getInventoryBusinessRules({ productId })
    
    const triggeredRules: string[] = []
    let alertLevel: 'none' | 'warning' | 'critical' = 'none'
    const recommendedActions: string[] = []

    for (const rule of rules) {
      const thresholds = rule.thresholds

      // Check stock levels against thresholds
      if (currentStock <= thresholds.criticalLevel) {
        alertLevel = 'critical'
        triggeredRules.push(rule.name)
        
        // Process critical actions
        for (const action of rule.actions) {
          if (action.actionType === 'create_order') {
            recommendedActions.push('緊急発注が必要です')
          } else if (action.actionType === 'restrict_sales') {
            recommendedActions.push('販売制限を検討してください')
          }
        }
      } else if (currentStock <= thresholds.warningLevel && alertLevel !== 'critical') {
        alertLevel = 'warning'
        triggeredRules.push(rule.name)
        
        // Process warning actions
        for (const action of rule.actions) {
          if (action.actionType === 'send_alert') {
            recommendedActions.push('在庫アラートを送信')
          } else if (action.actionType === 'create_order') {
            recommendedActions.push('発注を検討してください')
          }
        }
      }
    }

    return {
      triggeredRules,
      alertLevel,
      recommendedActions
    }

  } catch (error) {
    logger.error('[Settings Integration] Error checking inventory rules:', error)
    throw new Error('在庫ルールチェックに失敗しました')
  }
}

// ============================================================================
// SERVICE CATEGORY CONFIGURATION FUNCTIONS
// ============================================================================

/**
 * Get service category configurations with business rules
 */
export const getServiceCategoryConfigurations = async (): Promise<ServiceCategoryConfiguration[]> => {
  try {
    const { data: _categories, error: _error} = await supabase
      .from('service_categories')
      .select(`
        id,
        name,
        name_kana,
        color,
        description,
        buffer_time_minutes,
        setup_time_minutes,
        cleanup_time_minutes,
        default_commission_rate,
        requires_certification,
        certification_validity_months,
        pricing_tier,
        is_active,
        display_order
      `)
      .eq('is_active', true)
      .order('display_order')
    if (error) {
      logger.error('[Settings Integration] Category configurations query error:', error)
      throw new Error(SETTINGS_ERROR_MESSAGES.CATEGORY_NOT_FOUND)
    }

    return (categories || []).map(category => ({
      id: category.id,
      name: category.name,
      nameKana: category.name_kana,
      color: category.color,
      description: category.description,
      bufferTimeMinutes: category.buffer_time_minutes || 15,
      setupTimeMinutes: category.setup_time_minutes || 5,
      cleanupTimeMinutes: category.cleanup_time_minutes || 10,
      defaultCommissionRate: category.default_commission_rate || 40,
      requiresCertification: category.requires_certification || false,
      certificationValidityMonths: category.certification_validity_months || 12,
      pricingTier: category.pricing_tier || 'basic',
      isActive: category.is_active,
      displayOrder: category.display_order || 0
    }))

  } catch (error) {
    logger.error('[Settings Integration] Error getting service category configurations:', error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('サービスカテゴリ設定の取得に失敗しました')
  }
}

/**
 * Update service category configuration
 */
export const updateServiceCategoryConfiguration = async (
  categoryId: string,
  updates: Partial<ServiceCategoryConfiguration>
): Promise<ServiceCategoryConfiguration> => {
  try {
    const { data: _updatedCategory, error: _error} = await supabase
      .from('service_categories')
      .update({
        name: updates.name,
        name_kana: updates.nameKana,
        color: updates.color,
        description: updates.description,
        buffer_time_minutes: updates.bufferTimeMinutes,
        setup_time_minutes: updates.setupTimeMinutes,
        cleanup_time_minutes: updates.cleanupTimeMinutes,
        default_commission_rate: updates.defaultCommissionRate,
        requires_certification: updates.requiresCertification,
        certification_validity_months: updates.certificationValidityMonths,
        pricing_tier: updates.pricingTier,
        display_order: updates.displayOrder,
        updated_at: new Date().toISOString()
      })
      .eq('id', categoryId)
      .select()
      .single()

    if (error) {
      logger.error('[Settings Integration] Category update error:', error)
      throw new Error(SETTINGS_ERROR_MESSAGES.SETTINGS_UPDATE_FAILED)
    }

    return {
      id: updatedCategory.id,
      name: updatedCategory.name,
      nameKana: updatedCategory.name_kana,
      color: updatedCategory.color,
      description: updatedCategory.description,
      bufferTimeMinutes: updatedCategory.buffer_time_minutes,
      setupTimeMinutes: updatedCategory.setup_time_minutes,
      cleanupTimeMinutes: updatedCategory.cleanup_time_minutes,
      defaultCommissionRate: updatedCategory.default_commission_rate,
      requiresCertification: updatedCategory.requires_certification,
      certificationValidityMonths: updatedCategory.certification_validity_months,
      pricingTier: updatedCategory.pricing_tier,
      isActive: updatedCategory.is_active,
      displayOrder: updatedCategory.display_order
    }

  } catch (error) {
    logger.error('[Settings Integration] Error updating service category configuration:', error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('サービスカテゴリ設定の更新に失敗しました')
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format tax rate as percentage
 */
export const formatTaxRate = (rate: number): string => {
  return `${(rate * 100).toFixed(1)}%`
}

/**
 * Format price with tax indication
 */
export const formatPriceWithTax = (price: number, isInclusive: boolean): string => {
  const formatted = `¥${price.toLocaleString('ja-JP')}`
  return isInclusive ? `${formatted} (税込)` : `${formatted} (税別)`
}

/**
 * Get alert level color for UI
 */
export const getAlertLevelColor = (level: 'none' | 'warning' | 'critical'): string => {
  switch (level) {
    case 'critical':
      return 'text-red-600'
    case 'warning':
      return 'text-yellow-600'
    default:
      return 'text-green-600'
  }
}

/**
 * Get pricing tier display name in Japanese
 */
export const getPricingTierName = (tier: 'basic' | 'premium' | 'luxury'): string => {
  const tierMap = {
    'basic': 'ベーシック',
    'premium': 'プレミアム',
    'luxury': 'ラグジュアリー'
  }
  return tierMap[tier]
}