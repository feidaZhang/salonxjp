/**
 * Service Management Compliance Utilities
 * 
 * Helper functions to validate Japanese cultural compliance in service management
 */

import type { ServiceListItem } from '@salonx/shared-types'
// Define Japanese terms locally for testing
const _JAPANESE_TERMS = {
  forbiddenCustomerTerms: [
    'customer', 'client', 'user', 'users', 'clients', 'customers',
    '顧客', 'ユーザー', 'クライアント'
  ] as const
}

/**
 * Helper function to test component compliance
 */
export const _validateComponentCompliance = (componentHtml: string): boolean => {
  // Check for forbidden customer terms
  const _hasForbiddenTerms = JAPANESE_TERMS.forbiddenCustomerTerms.some(
    term => componentHtml.toLowerCase().includes(term.toLowerCase())
  )
  
  if (hasForbiddenTerms) {
    return false
  }
  
  // Check for proper tax-inclusive pricing format
  // If there's a yen symbol, it must include tax indication
  const _priceRegex = /¥[\d,]+\s*\(税込\)/
  if (componentHtml.includes('¥')) {
    if (!priceRegex.test(componentHtml)) {
      return false
    }
  }
  
  // Check for Marvel references (should be none)
  const _marvelTerms = ['stark', 'hulk', 'thor', 'captain', 'avengers', 'shield']
  const _hasMarvelTerms = marvelTerms.some(
    term => componentHtml.toLowerCase().includes(term)
  )
  
  if (hasMarvelTerms) {
    return false
  }
  
  return true
}

/**
 * Test utility to validate service data structure compliance
 */
export const _validateServiceDataCompliance = (service: ServiceListItem): string[] => {
  const errors: string[] = []
  
  // Check service name format
  if (!/^[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAFa-zA-Z0-9\s\-・]+$/.test(service.name)) {
    errors.push('Service name contains invalid characters')
  }
  
  // Check for forbidden terms in name
  if (JAPANESE_TERMS.forbiddenCustomerTerms.some(term => 
    service.name.toLowerCase().includes(term.toLowerCase())
  )) {
    errors.push('Service name contains forbidden customer terms')
  }
  
  // Check price format
  if (!service.formattedPrice.includes('税込')) {
    errors.push('Price must include tax indication (税込)')
  }
  
  // Check duration format
  if (!/^(\d+分|\d+時間|\d+時間\d+分)$/.test(service.formattedDuration)) {
    errors.push('Duration must be in proper Japanese format')
  }
  
  return errors
}

/**
 * Validate pricing format compliance
 */
export const _validatePricingFormat = (priceString: string): boolean => {
  // Must include ¥ symbol
  if (!priceString.includes('¥')) {
    return false
  }
  
  // Must include tax indication
  if (!priceString.includes('税込')) {
    return false
  }
  
  // Must match format: ¥X,XXX (税込)
  const _priceRegex = /¥[\d,]+\s*\(税込\)/
  return priceRegex.test(priceString)
}

/**
 * Validate Japanese name format
 */
export const _validateJapaneseName = (name: string): boolean => {
  // Must contain only Japanese characters, alphanumeric, spaces, hyphens, and middle dots
  const _nameRegex = /^[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAFa-zA-Z0-9\s\-・]+$/
  return nameRegex.test(name)
}

/**
 * Validate service category compliance
 */
export const _validateServiceCategory = (categoryName: string): boolean => {
  const _validCategories = [
    'ヘアケア', 'カット', 'カラー', 'パーマ', 'ストレート', 
    'トリートメント', 'ヘッドスパ', 'セット・スタイリング',
    'フェイシャル', 'その他'
  ]
  
  return validCategories.includes(categoryName)
}

/**
 * Check for professional naming (no Marvel references)
 */
export const _validateProfessionalNaming = (text: string): boolean => {
  const _marvelReferences = [
    'stark', 'tony', 'ironman', 'hulk', 'banner', 'thor', 'captain', 
    'america', 'widow', 'hawkeye', 'fury', 'shield', 'avengers',
    'スターク', 'トニー', 'アイアンマン', 'ハルク', 'バナー', 'ソー'
  ]
  
  const _lowerText = text.toLowerCase()
  return !marvelReferences.some(ref => lowerText.includes(ref.toLowerCase()))
}

/**
 * Validate complete service object compliance
 */
export const _validateCompleteServiceCompliance = (service: ServiceListItem): {
  isCompliant: boolean
  errors: string[]
} => {
  const _errors = validateServiceDataCompliance(service)
  
  // Additional checks
  if (!validateJapaneseName(service.name)) {
    errors.push('Service name format is invalid')
  }
  
  if (!validatePricingFormat(service.formattedPrice)) {
    errors.push('Price format is not compliant')
  }
  
  if (!validateProfessionalNaming(service.name)) {
    errors.push('Service name contains unprofessional references')
  }
  
  if (service.categoryName && !validateServiceCategory(service.categoryName)) {
    errors.push('Service category is not standard Japanese salon category')
  }
  
  return {
    isCompliant: errors.length === 0,
    errors
  }
}