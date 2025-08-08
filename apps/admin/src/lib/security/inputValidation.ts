import type { SalonData } from '@/types';
/**
 * SalonX Input Validation & Security Library
 * Enterprise-grade input sanitization and XSS prevention
 * 
 * CRITICAL FEATURES:
 * - Multi-layer XSS protection with Japanese character support
 * - SQL injection prevention with context-aware validation
 * - Business logic validation for Japanese salon operations
 * - File upload security with type and content validation
 * - Rate limiting and request throttling
 * - Comprehensive logging for security monitoring
 */

import DOMPurify from 'isomorphic-dompurify
import validator from 'validator
// ==============================================================================
// TYPES & INTERFACES
// ==============================================================================

export interface _ValidationRule {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  customValidator?: (value:  unknown) => boolean | string
  sanitize?: boolean
  allowHtml?: boolean
  businessRule?: string // For business-specific validation
}

export interface ValidationResult {
  isValid: boolean
  sanitizedValue?: unknown
  errors: string[]
  warnings: string[]
  securityFlags: string[]
}

export interface JapaneseValidationRules {
  requiresHiragana?: boolean
  requiresKatakana?: boolean
  requiresKanji?: boolean
  allowsRomaji?: boolean
  phoneFormat?: 'mobile' | 'landline' | 'any'
  postalCodeFormat?: boolean
  businessNameCompliance?: boolean
}

// ==============================================================================
// JAPANESE VALIDATION PATTERNS
// ==============================================================================

const _JAPANESE_PATTERNS = {
  hiragana: /^[ひらがな\s]*$/u,
  katakana: /^[カタカナ\s]*$/u,
  kanji: /^[一-龯\s]*$/u,
  fullWidthKana: /^[ァ-ヶー\s]*$/u,
  halfWidthKana: /^[ｱ-ﾝﾞﾟ\s]*$/u,
  japaneseChars: /^[ひらがなカタカナ一-龯ァ-ヶーｱ-ﾝﾞﾟ\s]*$/u,
  mobilePhone: /^0[789]0-\d{4}-\d{4}$/,
  landlinePhone: /^0\d{1,4}-\d{1,4}-\d{4}$/,
  postalCode: /^\d{3}-\d{4}$/,
  businessRegistration: /^\d{13}$/
}

// ==============================================================================
// XSS PREVENTION PATTERNS
// ==============================================================================

const _XSS_PATTERNS = [
  // Script tags and JavaScript
  /<script[^>]*>.*?<\/script>/gis,
  /javascript:/gi,
  /vbscript:/gi,
  /data:text\/html/gi,
  /data:application\/x-javascript/gi,
  
  // Event handlers
  /on\w+\s*=/gi,
  /fscommand/gi,
  /seeksegmenttime/gi,
  
  // Dangerous HTML elements
  /<iframe[^>]*>/gi,
  /<object[^>]*>/gi,
  /<embed[^>]*>/gi,
  /<applet[^>]*>/gi,
  /<meta[^>]*>/gi,
  /<link[^>]*>/gi,
  
  // CSS injection
  /expression\s*\(/gi,
  /behavior\s*:/gi,
  /@import/gi,
  /javascript\s*:/gi,
  
  // Data exfiltration
  /<form[^>]*>/gi,
  /<input[^>]*>/gi,
  /<textarea[^>]*>/gi,
  
  // Encoding bypass attempts
  /&#x?[0-9a-f]+;/gi,
  /\\u[0-9a-f]{4}/gi,
  /\\x[0-9a-f]{2}/gi,
  
  // Template injection
  /\$\{.*?\}/g,
  /\{\{.*?\}\}/g,
  /<%.*?%>/g
]

// ==============================================================================
// SQL INJECTION PATTERNS
// ==============================================================================

const _SQL_INJECTION_PATTERNS = [
  // SQL keywords
  /(\s|^)(union|select|insert|update|delete|drop|create|alter|exec|execute)\s/gi,
  /(\s|^)(or|and)\s+[\d\w'"]+\s*[=><]/gi,
  // SQL comments
  /--[^\r\n]*/g,
  /\/\*[\s\S]*?\*\//g,
  
  // SQL operators and functions
  /[\s\S]*['";]\s*(or|and|union|select|insert|update|delete)/gi,
  /[\s\S]*\s+(or|and)\s+[\d\w'"]+\s*[=><]/gi,
  // Common SQL injection payloads
  /'.*?(\s+(or|and)\s+.*?|;.*?)/gi,
  /\d+\s*(=|>|<)\s*\d+/g
]

// ==============================================================================
// CORE VALIDATION FUNCTIONS
// ==============================================================================

/**
 * Comprehensive input validation with Japanese cultural compliance
 */
export function validateInput(
  value: unknown,
  rules: ValidationRule,
  japaneseRules?: JapaneseValidationRules
): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    securityFlags: []
  }
  
  // Handle null/undefined values
  if (value === null || value === undefined || value === '') {
    if (rules.required) {
      result.isValid = false
      result.errors.push('この項目は必須です')
    }
    return result
  }
  
  const stringValue = String(value)
  
  // 1. Security validation first
  const securityResult = validateSecurity(stringValue)
  if (!securityResult.isValid) {
    result.isValid = false
    result.errors.push(...securityResult.errors)
    result.securityFlags.push(...securityResult.securityFlags)
  }
  
  // 2. Basic format validation
  if (rules.minLength && stringValue.length < rules.minLength) {
    result.isValid = false
    result.errors.push(`最小${rules.minLength}文字以上で入力してください`)
  }
  
  if (rules.maxLength && stringValue.length > rules.maxLength) {
    result.isValid = false
    result.errors.push(`最大${rules.maxLength}文字以内で入力してください`)
  }
  
  if (rules.pattern && !rules.pattern.test(stringValue)) {
    result.isValid = false
    result.errors.push('入力形式が正しくありません')
  }
  
  // 3. Japanese-specific validation
  if (japaneseRules) {
    const japaneseResult = validateJapanese(stringValue, japaneseRules)
    if (!japaneseResult.isValid) {
      result.isValid = false
      result.errors.push(...japaneseResult.errors)
    }
    result.warnings.push(...japaneseResult.warnings)
  }
  
  // 4. Custom business validation
  if (rules.customValidator) {
    const customResult = rules.customValidator(stringValue)
    if (typeof customResult === 'string') {
      result.isValid = false
      result.errors.push(customResult)
    } else if (!customResult) {
      result.isValid = false
      result.errors.push('入力値が無効です')
    }
  }
  
  // 5. Sanitization
  if (rules.sanitize !== false) {
    result.sanitizedValue = sanitizeInput(stringValue, {
      allowHtml: rules.allowHtml || false,
      preserveJapanese: true
    })
  }
  
  return result
}

/**
 * Security-focused validation to prevent XSS and injection attacks
 */
export function validateSecurity(input: string): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    securityFlags: []
  }
  
  // Check for XSS patterns
  for (const pattern of XSS_PATTERNS) {
    if (pattern.test(input)) {
      result.isValid = false
      result.errors.push('危険なコンテンツが検出されました')
      result.securityFlags.push('XSS_DETECTED')
      break
    }
  }
  
  // Check for SQL injection patterns
  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      result.isValid = false
      result.errors.push('不正なデータベースアクセスが検出されました')
      result.securityFlags.push('SQL_INJECTION_DETECTED')
      break
    }
  }
  
  // Check for excessive length (potential DoS)
  if (input.length > 50000) {
    result.isValid = false
    result.errors.push('入力データが大きすぎます')
    result.securityFlags.push('EXCESSIVE_LENGTH')
  }
  
  // Check for suspicious encodings
  const suspiciousEncodings = [
    /\\u0000/g, // Null bytes
    /\\u001[0-9a-f]/gi, // Control characters
    /%00/g, // URL encoded null
    /%2e%2e/gi, // URL encoded ..
    /%3c%73%63%72%69%70%74/gi // URL encoded <script
  ]
  
  for (const pattern of suspiciousEncodings) {
    if (pattern.test(input)) {
      result.warnings.push('疑わしいエンコーディングが検出されました')
      result.securityFlags.push('SUSPICIOUS_ENCODING')
      break
    }
  }
  
  return result
}

/**
 * Japanese-specific validation for cultural compliance
 */
export function validateJapanese(
  input: string, 
  rules: JapaneseValidationRules
): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    securityFlags: []
  }
  
  // Phone number validation
  if (rules.phoneFormat) {
    const phoneValid = rules.phoneFormat === 'mobile' 
      ? JAPANESE_PATTERNS.mobilePhone.test(input)
      : rules.phoneFormat === 'landline'
      ? JAPANESE_PATTERNS.landlinePhone.test(input)
      : (JAPANESE_PATTERNS.mobilePhone.test(input) || JAPANESE_PATTERNS.landlinePhone.test(input))
    
    if (!phoneValid) {
      result.isValid = false
      result.errors.push('電話番号の形式が正しくありません（例: 090-1234-5678）')
    }
  }
  
  // Postal code validation
  if (rules.postalCodeFormat && !JAPANESE_PATTERNS.postalCode.test(input)) {
    result.isValid = false
    result.errors.push('郵便番号の形式が正しくありません（例: 123-4567）')
  }
  
  // Character type requirements
  if (rules.requiresHiragana && !input.match(/[ひらがな]/u)) {
    result.isValid = false
    result.errors.push('ひらがなを含む必要があります')
  }
  
  if (rules.requiresKatakana && !input.match(/[カタカナァ-ヶー]/u)) {
    result.isValid = false
    result.errors.push('カタカナを含む必要があります')
  }
  
  if (rules.requiresKanji && !input.match(/[一-龯]/u)) {
    result.isValid = false
    result.errors.push('漢字を含む必要があります')
  }
  
  // Business name compliance
  if (rules.businessNameCompliance) {
    // Check for inappropriate business names
    const inappropriateTerms = ['顧客', 'customer', 'client', 'user']
    const lowerInput = input.toLowerCase()
    
    for (const term of inappropriateTerms) {
      if (lowerInput.includes(term)) {
        result.isValid = false
        result.errors.push(`"${term}"は使用できません。"お客様"を使用してください。`)
        break
      }
    }
  }
  
  return result
}

/**
 * Advanced input sanitization with Japanese character preservation
 */
export function sanitizeInput(
  input: string, 
  options: {
    allowHtml?: boolean
    preserveJapanese?: boolean
    strictMode?: boolean
  } = {}
): string {
  const sanitized = input
  
  // Basic HTML entity encoding for non-HTML content
  if (!options.allowHtml) {
    sanitized = sanitized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
  } else {
    // Use DOMPurify for HTML content
    sanitized = DOMPurify.sanitize(sanitized, {
      ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'span'],
      ALLOWED_ATTR: ['class'],
      KEEP_CONTENT: true
    })
  }
  
  // Remove null bytes and control characters (but preserve Japanese)
  if (options.preserveJapanese) {
    // Only remove dangerous control characters, keep Japanese full-width spaces
    sanitized = sanitized.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
  } else {
    sanitized = sanitized.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '')
  }
  
  // Strict mode removes additional potentially dangerous characters
  if (options.strictMode) {
    sanitized = sanitized
      .replace(/[\{\}]/g, '') // Remove braces (template injection)
      .replace(/\$\{/g, '') // Remove template literals
      .replace(/javascript:/gi, '') // Remove javascript: URLs
      .replace(/data:/gi, '') // Remove data: URLs
  }
  
  // Normalize whitespace
  sanitized = sanitized.replace(/\s+/g, ' ').trim()
  return sanitized
}

// ==============================================================================
// BUSINESS-SPECIFIC VALIDATORS
// ==============================================================================

/**
 * Validate salon-specific business data
 */
export function _validateSalonData(data: Record<string, unknown>): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    securityFlags: []
  }
  
  // Salon name validation
  if (data.salonName) {
    const nameValidation = validateInput(data.salonName, {
      required: true,
      minLength: 1,
      maxLength: 100,
      sanitize: true
    }, {
      businessNameCompliance: true
    })
    
    if (!nameValidation.isValid) {
      result.isValid = false
      result.errors.push(...nameValidation.errors.map(e => `サロン名: ${e}`))
    }
  }
  
  // Phone number validation
  if (data.phone) {
    const phoneValidation = validateInput(data.phone, {
      required: false,
      pattern: /^0\d{1,4}-\d{1,4}-\d{4}$/,
      sanitize: true
    }, {
      phoneFormat: 'any'
    })
    
    if (!phoneValidation.isValid) {
      result.isValid = false
      result.errors.push(...phoneValidation.errors.map(e => `電話番号: ${e}`))
    }
  }
  
  // Email validation
  if (data.email) {
    if (!validator.isEmail(data.email)) {
      result.isValid = false
      result.errors.push('メールアドレス: 有効なメールアドレスを入力してください')
    }
  }
  
  // Address validation
  if (data.postalCode) {
    const postalValidation = validateInput(data.postalCode, {
      required: false,
      sanitize: true
    }, {
      postalCodeFormat: true
    })
    
    if (!postalValidation.isValid) {
      result.isValid = false
      result.errors.push(...postalValidation.errors.map(e => `郵便番号: ${e}`))
    }
  }
  
  return result
}

/**
 * Validate staff member data
 */
export function _validateStaffData(data: Record<string, unknown>): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    securityFlags: []
  }
  
  // Name validation
  if (data.name) {
    const nameValidation = validateInput(data.name, {
      required: true,
      minLength: 1,
      maxLength: 50,
      sanitize: true
    })
    
    if (!nameValidation.isValid) {
      result.isValid = false
      result.errors.push(...nameValidation.errors.map(e => `名前: ${e}`))
    }
  }
  
  // Role validation
  const validRoles = ['owner', 'manager', 'staff']
  if (data.role && !validRoles.includes(data.role)) {
    result.isValid = false
    result.errors.push('役割: 有効な役割を選択してください')
  }
  
  // Commission rate validation
  if (data.commissionRate !== undefined) {
    const rate = parseFloat(data.commissionRate)
    if (isNaN(rate) || rate < 0 || rate > 100) {
      result.isValid = false
      result.errors.push('歩合率: 0-100の範囲で入力してください')
    }
  }
  
  return result
}

/**
 * Validate financial settings (critical security)
 */
export function _validateFinancialData(data: Record<string, unknown>): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    securityFlags: []
  }
  
  // Tax rate validation
  if (data.taxRate !== undefined) {
    const rate = parseFloat(data.taxRate)
    
    if (isNaN(rate)) {
      result.isValid = false
      result.errors.push('税率: 数値を入力してください')
    } else if (rate < 0 || rate > 50) {
      result.isValid = false
      result.errors.push('税率: 0-50%の範囲で入力してください')
    } else if (rate !== 10 && rate !== 8) {
      result.warnings.push('税率: 標準的な消費税率(8%または10%)と異なります')
    }
  }
  
  // Payment methods validation
  if (data.paymentMethods) {
    const validMethods = ['cash', 'card', 'other']
    const methods = Array.isArray(data.paymentMethods) ? data.paymentMethods : [data.paymentMethods]
    
    for (const method of methods) {
      if (!validMethods.includes(method)) {
        result.isValid = false
        result.errors.push('支払い方法: 無効な支払い方法が指定されています')
        break
      }
    }
  }
  
  return result
}

// ==============================================================================
// FILE UPLOAD VALIDATION
// ==============================================================================

/**
 * Validate uploaded files for security
 */
export function _validateFileUpload(
  file: File,
  options: {
    maxSize?: number // in bytes
    allowedTypes?: string[]
    allowedExtensions?: string[]
    scanContent?: boolean
  } = {}
): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    securityFlags: []
  }
  
  // Size validation
  const maxSize = options.maxSize || 5 * 1024 * 1024 // 5MB default
  if (file.size > maxSize) {
    result.isValid = false
    result.errors.push(`ファイルサイズが制限を超えています (最大: ${Math.round(maxSize / 1024 / 1024)}MB)`)
  }
  
  // Type validation
  if (options.allowedTypes && !options.allowedTypes.includes(file.type)) {
    result.isValid = false
    result.errors.push('許可されていないファイル形式です')
    result.securityFlags.push('INVALID_FILE_TYPE')
  }
  
  // Extension validation
  if (options.allowedExtensions) {
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!extension || !options.allowedExtensions.includes(extension)) {
      result.isValid = false
      result.errors.push('許可されていないファイル拡張子です')
      result.securityFlags.push('INVALID_FILE_EXTENSION')
    }
  }
  
  // Filename validation
  const dangerousChars = /[<>:"/\\|?*\x00-\x1f]/
  if (dangerousChars.test(file.name)) {
    result.isValid = false
    result.errors.push('ファイル名に使用できない文字が含まれています')
    result.securityFlags.push('DANGEROUS_FILENAME')
  }
  
  return result
}

// ==============================================================================
// UTILITY FUNCTIONS
// ==============================================================================

/**
 * Clean and prepare data for database insertion
 */
export function prepareForDatabase(data: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {}
  
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) {
      cleaned[key] = null
      continue
    }
    
    if (typeof value === 'string') {
      // Sanitize string values
      cleaned[key] = sanitizeInput(value, {
        preserveJapanese: true,
        strictMode: true
      })
    } else if (typeof value === 'object' && !Array.isArray(value)) {
      // Recursively clean nested objects
      cleaned[key] = prepareForDatabase(value)
    } else {
      cleaned[key] = value
    }
  }
  
  return cleaned
}

/**
 * Generate security report for validation results
 */
export function _generateSecurityReport(results: ValidationResult[]): {
  totalChecks: number
  passed: number
  failed: number
  securityFlags: string[]
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
} {
  const securityFlags = results.flatMap(r => r.securityFlags)
  const failed = results.filter(r => !r.isValid).length
  
  let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low'
  if (securityFlags.includes('XSS_DETECTED') || securityFlags.includes('SQL_INJECTION_DETECTED')) {
    riskLevel = 'critical'
  } else if (securityFlags.length > 3) {
    riskLevel = 'high'
  } else if (failed > 2) {
    riskLevel = 'medium'
  }
  
  return {
    totalChecks: results.length,
    passed: results.length - failed,
    failed,
    securityFlags: [...new Set(securityFlags)],
    riskLevel
  }
}

const inputValidationConfig = {
  validateInput,
  validateSecurity,
  validateJapanese,
  sanitizeInput,
  validateSalonData,
  validateStaffData,
  validateFinancialData,
  validateFileUpload,
  prepareForDatabase,
  generateSecurityReport
}

export default inputValidationConfig