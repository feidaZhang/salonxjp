/**
 * Japanese Formatting Utilities
 * 
 * Comprehensive formatting functions for Japanese locale requirements
 */

/**
 * Format time in Japanese 24-hour format
 */
export function _formatJapaneseTime(time: string | Date): string {
  if (typeof time === 'string') {
    // Assume HH:MM format
    return time
  }
  
  return time.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

/**
 * Format currency in Japanese yen with proper formatting
 */
export function formatJapaneseCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
  
  // Ensure we use the regular yen symbol, not full-width
  return formatted.replace('￥', '¥')
}

/**
 * Format date in Japanese format (YYYY年MM月DD日)
 */
export function _formatJapaneseDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return dateObj.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    era: 'short'
  }).replace(/令和\d+年/, match => match) // Keep era if present
}

/**
 * Format datetime in Japanese format
 */
export function _formatJapaneseDateTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const datePart = formatJapaneseDate(dateObj)
  const timePart = formatJapaneseTime(dateObj)
  
  return `${datePart} ${timePart}`
}

/**
 * Format phone number in Japanese format (XXX-XXXX-XXXX)
 */
export function _formatJapanesePhone(phoneNumber: string): string {
  // Remove all non-digit characters
  const digits = phoneNumber.replace(/\D/g, '')
  // Format based on length
  if (digits.length === 10) {
    // Mobile: 090-1234-5678
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
  } else if (digits.length === 11) {
    // Mobile with 11 digits: 090-1234-5678
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
  } else if (digits.length === 9) {
    // Landline: 03-1234-5678
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`
  }
  
  // Default formatting
  return phoneNumber
}

/**
 * Format customer name with honorific (様)
 */
export function _formatCustomerName(familyName: string, givenName: string): string {
  return `${familyName} ${givenName} 様`
}

/**
 * Format staff name without honorific
 */
export function _formatStaffName(familyName: string, givenName: string): string {
  return `${familyName} ${givenName}`
}

/**
 * Format business hours in Japanese
 */
export function _formatBusinessHours(hours: {
  is_open: boolean
  open_time: string | null
  close_time: string | null
}): string {
  if (!hours.is_open) {
    return '定休日'
  }
  
  if (!hours.open_time || !hours.close_time) {
    return '時間未設定'
  }
  
  return `${hours.open_time} - ${hours.close_time}`
}

/**
 * Format Japanese weekday names
 */
export function _formatJapaneseWeekday(dayIndex: number): string {
  const weekdays = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日']
  return weekdays[dayIndex] || '不明'
}

/**
 * Format appointment duration in Japanese
 */
export function _formatAppointmentDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分`
  }
  
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  
  if (remainingMinutes === 0) {
    return `${hours}時間`
  }
  
  return `${hours}時間${remainingMinutes}分`
}

/**
 * Format percentage in Japanese
 */
export function _formatJapanesePercentage(value: number): string {
  return `${value}%`
}

/**
 * Format file size in Japanese
 */
export function _formatJapaneseFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const size = bytes
  const unitIndex = 0
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  
  return `${size.toFixed(1)}${units[unitIndex]}`
}

/**
 * Format address in Japanese style
 */
export function _formatJapaneseAddress(address: {
  prefecture?: string
  city?: string
  area?: string
  building?: string
}): string {
  const parts = [
    address.prefecture,
    address.city,
    address.area,
    address.building
  ].filter(Boolean)
  
  return parts.join('')
}

/**
 * Format tax display (税込/税抜)
 */
export function _formatTaxDisplay(taxIncluded: boolean): string {
  return taxIncluded ? '税込' : '税抜'
}

/**
 * Format inventory quantity with unit
 */
export function _formatInventoryQuantity(quantity: number, unit: string = '個'): string {
  return `${quantity}${unit}`
}

/**
 * Format commission rate
 */
export function _formatCommissionRate(rate: number): string {
  return `${rate}%`
}

/**
 * Format price range
 */
export function _formatPriceRange(minPrice: number, maxPrice: number): string {
  const minFormatted = formatJapaneseCurrency(minPrice)
  const maxFormatted = formatJapaneseCurrency(maxPrice)
  
  if (minPrice === maxPrice) {
    return minFormatted
  }
  
  return `${minFormatted} - ${maxFormatted}`
}