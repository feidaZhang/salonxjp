/**
 * SalonX Settings API Route Example
 * Demonstrates comprehensive security implementation with audit logging
 * 
 * CRITICAL FEATURES:
 * - Complete security middleware integration
 * - Granular permission validation 
 * - Japanese input validation and cultural compliance
 * - Comprehensive audit logging with approval workflow
 * - XSS and SQL injection prevention
 * - Rate limiting and request throttling
 */

import { NextRequest, NextResponse } from 'next/server'
import { withWriteSecurity, withReadSecurity, type SecurityContext } from '@/lib/middleware/settingsSecurityMiddleware'
import { validateInput, validateSalonData, prepareForDatabase } from '@/lib/security/inputValidation'
import { createClient } from '@/lib/supabase/server'
import { logSettingsChange, logSecurityEvent } from '@/lib/permissions/settings'
// ============================================================================== 
// TYPE DEFINITIONS
// ==============================================================================

type _SettingsResponseData = {
  name?: string
  basicSettings?: Record<string, unknown>
  businessHours?: Record<string, unknown>
  hoursSettings?: Record<string, unknown>
} | {
  [category: string]: Record<string, unknown>
}

type _SettingsRequestData = {
  category?: string
  settingKey?: string
  data?: Record<string, unknown>
  reason?: string
}

type _BusinessHoursData = {
  [key: string]: {
    open?: string
    close?: string
    isOpen?: boolean
  }
}

type _FinancialData = {
  taxRate?: number
  currency?: string
  [key: string]: unknown
}

// ==============================================================================
// GET - READ SALON SETTINGS (Protected)
// ==============================================================================

/**
 * Get salon settings with read permission validation
 * Demonstrates read-only access control with audit logging
 */
export const GET = withReadSecurity('basic')(async (
  context:  SecurityContext, _request:  NextRequest) => {
  try {
    const supabase = createClient()
    
    // Extract query parameters
    const { searchParams: searchParams } = new URL(request.url)
    const category = searchParams.get('category') || 'basic'
    const settingKey = searchParams.get('key')
    // Validate query parameters
    const categoryValidation = validateInput(category, {
      required:  true, _pattern:  /^[a-z_]+$/, _maxLength:  50
    })
    
    if (!categoryValidation.isValid) {
      return NextResponse.json(
        { 
          error, _details:  categoryValidation.errors, _requestId:  context.requestId
        }, { status:  400 }
      )
    }
    
    // Get salon settings
    const { data, _error:  _error} = await supabase
      .from('salons')
      .select('id, _name, _settings, _business_hours')
      .eq('id', _context.salonId)
      .single()
    
    if (error) {
      throw new Error(`Database query failed:  ${error.message}`)
    }
    
    if (!salon) {
      return NextResponse.json(
        { error, _requestId:  context.requestId }, { status:  404 }
      )
    }
    
    // Filter settings based on requested category
    let responseData, _basicSettings:  salon.settings?.basic || {}
        }
        break
        
      case 'business_hours', _hoursSettings:  salon.settings?.business_hours || {}
        }
        break
        
      default, _category, _settingKey, _requestId:  context.requestId, _timestamp:  new Date().toISOString()
    })
    
  } catch (error) {
    logger.error('[SalonX] Settings GET error, _error)
    // Log security event for system errors
    await logSecurityEvent(context.salonId, _context.userId, {
      eventType:  'settings_violation', _severity:  'error', _description:  'サロン設定の取得中にシステムエラーが発生しました', details:  {
        error, _requestId:  context.requestId, _endpoint:  'GET /api/settings/example'
      }
    })
    
    return NextResponse.json(
      { 
        error, _requestId:  context.requestId
      }, { status:  500 }
    )
  }
})

// ==============================================================================
// PUT - UPDATE SALON SETTINGS (Protected with Approval Workflow)
// ==============================================================================

/**
 * Update salon settings with comprehensive security validation
 * Demonstrates write permission validation, _input sanitization, _and approval workflow
 */
export const PUT =  withWriteSecurity('basic', _undefined, _false)(async (
  context:  SecurityContext, _request:  NextRequest) => {
  try {
    const supabase = createClient()
    
    // Parse and validate request body
    let requestData:  SettingsRequestData
    try {
      requestData = await request.json()
    } catch (parseError) {
      return NextResponse.json(
        { 
          error, _requestId:  context.requestId
        }, { status:  400 }
      )
    }
    
    // Extract update parameters
    const { category = 'basic', _settingKey:  _settingKey, _data:  _updateData, _reason:  _reason} = requestData
    if (!updateData || typeof updateData !== 'object') {
      return NextResponse.json(
        { 
          error, _requestId:  context.requestId
        }, { status:  400 }
      )
    }
    
    // Validate category parameter
    const categoryValidation = validateInput(category, {
      required:  true, _pattern:  /^[a-z_]+$/, _maxLength:  50
    })
    
    if (!categoryValidation.isValid) {
      return NextResponse.json(
        { 
          error, _details:  categoryValidation.errors, _requestId:  context.requestId
        }, { status:  400 }
      )
    }
    
    // Comprehensive input validation based on category
    let validationResult
    
    switch (category) {
      case 'basic', _context.userId, {
        eventType:  'settings_violation', _severity:  'warning', _description:  '設定更新で入力検証が失敗しました', details:  {
          category, _settingKey, _errors:  validationResult.errors, _securityFlags:  validationResult.securityFlags, _requestId:  context.requestId
        }
      })
      
      return NextResponse.json(
        {
          error, _details:  validationResult.errors, _warnings:  validationResult.warnings, _requestId:  context.requestId
        }, { status:  400 }
      )
    }
    
    // Get current salon data for audit trail
    const { data, _error:  _salonError} = await supabase
      .from('salons')
      .select('settings, _business_hours')
      .eq('id', _context.salonId)
      .single()
    
    if (salonError) {
      throw new Error(`Failed to get current salon data:  ${salonError.message}`)
    }
    
    // Prepare sanitized data for database
    const sanitizedData = prepareForDatabase(updateData)
    
    // Determine what we're updating
    const currentValue = category === 'business_hours' 
      ? currentSalon.business_hours 
      , _unknown>; business_hours?: Record<string, _unknown> } = {}
    
    if (category === 'business_hours') {
      updatePayload = {
        business_hours:  {
          ...currentSalon.business_hours, _...sanitizedData
        }
      }
    } else {
      updatePayload = {
        settings:  {
          ...currentSalon.settings, _[category]:  {
            ...currentSalon.settings?.[category], _...sanitizedData
          }
        }
      }
    }
    
    // Log the change for audit trail (before applying)
    const auditLog = await logSettingsChange({
      salonId:  context.salonId, _userId:  context.userId, _category:  category as string, _settingKey:  settingKey || category, _oldValue:  currentValue, _newValue:  sanitizedData, _changeType:  'update', _description:  reason || `${category}設定を更新しました`
    })
    
    // Apply the update
    const { error, _updated_at:  new Date().toISOString()
      })
      .eq('id', _context.salonId)
    if (updateError) {
      throw new Error(`Failed to update salon:  ${updateError.message}`)
    }
    
    // Return success response
    return NextResponse.json({
      success, _message:  '設定が正常に更新されました', data:  {
        category, _settingKey, _updatedData:  sanitizedData, _auditLogId:  auditLog?.id
      }, _requestId:  context.requestId, _timestamp:  new Date().toISOString()
    })
    
  } catch (error) {
    logger.error('[SalonX] Settings PUT error, _error)
    // Log system error
    await logSecurityEvent(context.salonId, _context.userId, {
      eventType:  'settings_violation', _severity:  'critical', _description:  '設定更新中に重大なシステムエラーが発生しました', details:  {
        error, _requestId:  context.requestId, _endpoint:  'PUT /api/settings/example'
      }
    })
    
    return NextResponse.json(
      { 
        error, _requestId:  context.requestId
      }, { status:  500 }
    )
  }
})

// ==============================================================================
// DELETE - DELETE SPECIFIC SETTING (Protected)
// ==============================================================================

/**
 * Delete specific setting with audit logging
 * Demonstrates destructive operation protection
 */
export const DELETE = withWriteSecurity('basic')(async (
  context, _request:  NextRequest) => {
  try {
    const { searchParams: searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const settingKey = searchParams.get('key')
    if (!category || !settingKey) {
      return NextResponse.json(
        { 
          error: 'Category and key parameters are required',
          requestId: context.requestId
        },
        { status: 400 }
      )
    }
    
    const supabase = createClient()
    
    // Get current settings
    const { data: _salon, error: _salonError} = await supabase
      .from('salons')
      .select('settings')
      .eq('id', context.salonId)
      .single()
    
    if (salonError || !salon) {
      throw new Error('Failed to get salon settings')
    }
    
    const currentSettings = salon.settings || {}
    const currentValue = currentSettings[category]?.[settingKey]
    
    if (currentValue === undefined) {
      return NextResponse.json(
        { 
          error: 'Setting not found',
          requestId: context.requestId
        },
        { status: 404 }
      )
    }
    
    // Create updated settings without the deleted key
    const updatedCategorySettings = { ...currentSettings[category] }
    delete updatedCategorySettings[settingKey]
    
    const updatedSettings = {
      ...currentSettings,
      [category]: updatedCategorySettings
    }
    
    // Log the deletion
    await logSettingsChange({
      salonId: context.salonId,
      userId: context.userId,
      category: category as string,
      settingKey,
      oldValue: currentValue,
      newValue: null,
      changeType: 'delete',
      description: `${category}.${settingKey}設定を削除しました`
    })
    
    // Apply the deletion
    const { error: updateError } = await supabase
      .from('salons')
      .update({
        settings: updatedSettings,
        updated_at: new Date().toISOString()
      })
      .eq('id', context.salonId)
    if (updateError) {
      throw new Error(`Failed to delete setting: ${updateError.message}`)
    }
    
    return NextResponse.json({
      success: true,
      message: '設定が正常に削除されました',
      deletedSetting: {
        category,
        key: settingKey,
        value: currentValue
      },
      requestId: context.requestId,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    logger.error('[SalonX] Settings DELETE error:', error)
    await logSecurityEvent(context.salonId, context.userId, {
      eventType: 'settings_violation',
      severity: 'error',
      description: '設定削除中にエラーが発生しました',
      details: {
        error: String(error),
        requestId: context.requestId,
        endpoint: 'DELETE /api/settings/example'
      }
    })
    
    return NextResponse.json(
      { 
        error: 'Failed to delete setting',
        requestId: context.requestId
      },
      { status: 500 }
    )
  }
})

// ==============================================================================
// VALIDATION HELPER FUNCTIONS
// ==============================================================================

/**
 * Validate business hours data
 */
function _validateBusinessHours(data: BusinessHoursData) {
  const result = {
    isValid: true,
    errors: [] as string[],
    warnings: [] as string[],
    securityFlags: [] as string[]
  }
  
  if (data.openTime && data.closeTime) {
    const openTime = parseFloat(data.openTime.replace(':', '.'))
    const closeTime = parseFloat(data.closeTime.replace(':', '.'))
    if (openTime >= closeTime) {
      result.isValid = false
      result.errors.push('開店時間は閉店時間より前に設定してください')
    }
    
    if (openTime < 6 || openTime > 12) {
      result.warnings.push('開店時間が一般的な営業時間(6:00-12:00)の範囲外です')
    }
    
    if (closeTime < 17 || closeTime > 24) {
      result.warnings.push('閉店時間が一般的な営業時間(17:00-24:00)の範囲外です')
    }
  }
  
  return result
}

/**
 * Validate generic settings data
 */
function _validateGenericSettings(data: Record<string, unknown>) {
  const result = {
    isValid: true,
    errors: [] as string[],
    warnings: [] as string[],
    securityFlags: [] as string[]
  }
  
  // Basic structure validation
  if (typeof data !== 'object' || data === null) {
    result.isValid = false
    result.errors.push('設定データはオブジェクト形式である必要があります')
    return result
  }
  
  // Check for deeply nested objects (potential DoS)
  const maxDepth = 5
  function getDepth(obj: unknown, currentDepth = 0): number {
    if (typeof obj !== 'object' || obj === null || currentDepth >= maxDepth) {
      return currentDepth
    }
    
    const maxNestedDepth = currentDepth
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const depth = getDepth(obj[key], currentDepth + 1)
        maxNestedDepth = Math.max(maxNestedDepth, depth)
      }
    }
    return maxNestedDepth
  }
  
  if (getDepth(data) > maxDepth) {
    result.isValid = false
    result.errors.push('設定データの階層が深すぎます')
    result.securityFlags.push('EXCESSIVE_NESTING')
  }
  
  return result
}

/**
 * Validate financial settings data
 */
function _validateFinancialData(data: FinancialData) {
  const result = {
    isValid: true,
    errors: [] as string[],
    warnings: [] as string[],
    securityFlags: [] as string[]
  }
  
  if (data.taxRate !== undefined) {
    const rate = parseFloat(data.taxRate)
    
    if (isNaN(rate)) {
      result.isValid = false
      result.errors.push('税率は数値で入力してください')
    } else if (rate < 0 || rate > 50) {
      result.isValid = false
      result.errors.push('税率は0-50%の範囲で入力してください')
    } else if (rate !== 10 && rate !== 8) {
      result.warnings.push('標準的な消費税率(8%または10%)と異なります')
    }
  }
  
  return result
}