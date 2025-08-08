/**
 * Settings Validation Module
 * 
 * Comprehensive validation for all salon settings with Japanese compliance
 */

export interface ValidationResult {
  isValid: boolean
  violations: string[]
  warnings?: string[]
}

export interface _BusinessHours {
  [day: string]: {
    is_open: boolean
    open_time: string | null
    close_time: string | null
    break_start?: string | null
    break_end?: string | null
  }
}

export interface _TaxSettings {
  consumption_tax_rate: number
  tax_included_display: boolean
  reduced_tax_items?: string[]
  tax_calculation_method: 'round_up' | 'round_down' | 'round_half_up'
}

/**
 * Validate business hours structure and rules
 */
export function _validateBusinessHours(businessHours:  BusinessHours), _hours]) => {
    if (hours.is_open) {
      // Check for required fields when open
      if (!hours.open_time || !hours.close_time) {
        violations.push(`${day}: 営業時間が設定されていません`)
        return
      }

      // Validate time format (HH:MM)
      const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/
      if (!timeRegex.test(hours.open_time)) {
        violations.push('Invalid time format')
        return
      }
      if (!timeRegex.test(hours.close_time)) {
        violations.push('Invalid time format')
        return
      }

      // Check that close time is after open time
      const openMinutes = parseTimeToMinutes(hours.open_time)
      const closeMinutes = parseTimeToMinutes(hours.close_time)
      
      if (closeMinutes <= openMinutes) {
        violations.push(`${day}: 閉店時間は開店時間より後にしてください`)
      }

      // Validate break times if provided
      if (hours.break_start && hours.break_end) {
        if (!timeRegex.test(hours.break_start) || !timeRegex.test(hours.break_end)) {
          violations.push(`${day}: 休憩時間の形式が正しくありません`)
        } else {
          const breakStartMinutes = parseTimeToMinutes(hours.break_start)
          const breakEndMinutes = parseTimeToMinutes(hours.break_end)
          
          if (breakEndMinutes <= breakStartMinutes) {
            violations.push(`${day}: 休憩終了時間は開始時間より後にしてください`)
          }
          
          if (breakStartMinutes <= openMinutes || breakEndMinutes >= closeMinutes) {
            violations.push(`${day}: 休憩時間は営業時間内に設定してください`)
          }
        }
      }

      // Warning for very long days (>12 hours)
      if ((closeMinutes - openMinutes) > (12 * 60)) {
        warnings.push(`${day}: 営業時間が12時間を超えています`)
      }
    }
  })

  return {
    isValid: violations.length === 0,
    violations,
    warnings
  }
}

/**
 * Validate tax settings business rules
 */
export function _validateTaxSettings(taxSettings: Partial<TaxSettings>): ValidationResult {
  const violations: string[] = []
  const warnings: string[] = []

  // Validate tax rate
  if (taxSettings.consumption_tax_rate !== undefined) {
    const rate = taxSettings.consumption_tax_rate
    if (rate < 0 || rate > 100) {
      violations.push('Tax rate must be between 0 and 100')
    }
    
    // Warning for unusual tax rates
    if (rate > 30) {
      warnings.push('税率が30%を超えています。確認してください。')
    }
  }

  // Validate calculation method
  if (taxSettings.tax_calculation_method) {
    const validMethods = ['round_up', 'round_down', 'round_half_up']
    if (!validMethods.includes(taxSettings.tax_calculation_method)) {
      violations.push('無効な税計算方法です')
    }
  }

  // Validate reduced tax items (Japanese compliance)
  if (taxSettings.reduced_tax_items) {
    taxSettings.reduced_tax_items.forEach(item => {
      if (!/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(item)) {
        warnings.push(`商品名「${item}」は日本語での記載を推奨します`)
      }
    })
  }

  return {
    isValid: violations.length === 0,
    violations,
    warnings
  }
}

/**
 * Validate salon basic information
 */
export function _validateSalonInfo(salonInfo: {
  salon_name?: string
  phone_number?: string
  email?: string
  website?: string
  address?: string
}): ValidationResult {
  const violations: string[] = []
  const warnings: string[] = []

  // Validate salon name
  if (salonInfo.salon_name !== undefined) {
    if (salonInfo.salon_name.length < 1) {
      violations.push('サロン名は必須です')
    }
    if (salonInfo.salon_name.length > 100) {
      violations.push('サロン名は100文字以内で入力してください')
    }
  }

  // Validate phone number (Japanese format)
  if (salonInfo.phone_number !== undefined) {
    const phoneRegex = /^\d{2,4}-\d{4}-\d{4}$/
    if (!phoneRegex.test(salonInfo.phone_number)) {
      violations.push('正しい電話番号形式で入力してください')
    }
  }

  // Validate email
  if (salonInfo.email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(salonInfo.email)) {
      violations.push('正しいメールアドレス形式で入力してください')
    }
  }

  // Validate website URL
  if (salonInfo.website !== undefined && salonInfo.website.length > 0) {
    try {
      new URL(salonInfo.website)
    } catch {
      violations.push('正しいウェブサイトURLを入力してください')
    }
  }

  return {
    isValid: violations.length === 0,
    violations,
    warnings
  }
}

/**
 * Helper function to parse time string to minutes since midnight
 */
function parseTimeToMinutes(timeString: string): number {
  const [hours, minutes] = timeString.split(':').map(Number)
  return hours * 60 + minutes
}

/**
 * Validate notification settings
 */
export function _validateNotificationSettings(settings: {
  email_notifications?: boolean
  sms_notifications?: boolean
  reminder_timing?: number[]
}): ValidationResult {
  const violations: string[] = []
  const warnings: string[] = []

  if (settings.reminder_timing) {
    // Check timing values are reasonable
    settings.reminder_timing.forEach(timing => {
      if (timing < 0 || timing > 168) { // 1 week max
        violations.push('リマインダー時間は0から168時間の間で設定してください')
      }
    })
  }

  return {
    isValid: violations.length === 0,
    violations,
    warnings
  }
}

/**
 * Validate security settings
 */
export function _validateSecuritySettings(settings: {
  session_timeout_minutes?: number
  require_password_change_days?: number
  audit_log_retention_days?: number
}): ValidationResult {
  const violations: string[] = []
  const warnings: string[] = []

  if (settings.session_timeout_minutes !== undefined) {
    if (settings.session_timeout_minutes < 5 || settings.session_timeout_minutes > 480) {
      violations.push('セッションタイムアウトは5分から8時間の間で設定してください')
    }
  }

  if (settings.require_password_change_days !== undefined) {
    if (settings.require_password_change_days < 30 || settings.require_password_change_days > 365) {
      violations.push('パスワード変更間隔は30日から365日の間で設定してください')
    }
  }

  if (settings.audit_log_retention_days !== undefined) {
    if (settings.audit_log_retention_days < 90) {
      violations.push('監査ログの保持期間は最低90日必要です')
    }
  }

  return {
    isValid: violations.length === 0,
    violations,
    warnings
  }
}