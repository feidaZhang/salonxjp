/**
 * JST DateTime Utilities - Critical Timezone Fix
 * 
 * Fixes critical timezone bugs causing transactions after 9 PM JST
 * to be counted in the wrong day due to UTC date handling.
 * 
 * All business operations must use JST (Asia/Tokyo) timezone.
 */

/**
 * Get current date in JST timezone as YYYY-MM-DD string
 * Critical for daily aggregations and business day calculations
 */
export function getJSTToday(): string {
  const now = new Date()
  const jstDate = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }))
  
  const year = jstDate.getFullYear()
  const month = String(jstDate.getMonth() + 1).padStart(2, '0')
  const day = String(jstDate.getDate()).padStart(2, '0')
  
  return `${year}-${month}-${day}`
}

/**
 * Convert Date to JST timezone date string (YYYY-MM-DD)
 * Use this for any date that needs to be in JST business day context
 */
export function toJSTDateString(date: Date): string {
  const jstDate = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }))
  
  const year = jstDate.getFullYear()
  const month = String(jstDate.getMonth() + 1).padStart(2, '0')
  const day = String(jstDate.getDate()).padStart(2, '0')
  
  return `${year}-${month}-${day}`
}

/**
 * Get current JST DateTime as ISO string for Japan
 * Maintains timezone awareness for database timestamps
 */
export function getJSTNow(): Date {
  const now = new Date()
  return new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }))
}

/**
 * Convert UTC date to JST Date object
 */
export function toJSTDate(utcDate: Date): Date {
  return new Date(utcDate.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }))
}

/**
 * Get start and end of business day in JST
 * Critical for daily transaction aggregations
 */
export function getJSTBusinessDayRange(date?: Date): {
  startOfDay: string
  endOfDay: string
  dateString: string
} {
  const targetDate = date ? toJSTDate(date) : getJSTNow()
  const dateString = toJSTDateString(targetDate)
  
  return {
    startOfDay: `${dateString}T00:00:00+09:00`,
    endOfDay: `${dateString}T23:59:59+09:00`,
    dateString
  }
}

/**
 * Get JST time range for database queries
 * Ensures all daily queries use proper JST boundaries
 */
export function getJSTDayQueryRange(dateString?: string): {
  gte: string
  lt: string
} {
  const targetDateString = dateString || getJSTToday()
  
  return {
    gte: `${targetDateString}T00:00:00+09:00`,
    lt: `${targetDateString}T24:00:00+09:00`
  }
}

/**
 * Format JST date for Japanese display (YYYY年MM月DD日)
 */
export function formatJSTDateJapanese(date: Date): string {
  const jstDate = toJSTDate(date)
  const year = jstDate.getFullYear()
  const month = jstDate.getMonth() + 1
  const day = jstDate.getDate()
  
  return `${year}年${month}月${day}日`
}

/**
 * Check if two dates are the same JST business day
 * Critical for transaction day grouping
 */
export function isSameJSTBusinessDay(date1: Date, date2: Date): boolean {
  return toJSTDateString(date1) === toJSTDateString(date2)
}

/**
 * Get JST hour for peak hour calculations
 * Ensures business hours are calculated in Japan time
 */
export function getJSTHour(date: Date): number {
  const jstDate = toJSTDate(date)
  return jstDate.getHours()
}

/**
 * Validate JST business hours (9 AM - 9 PM JST)
 * Critical for salon operational hours
 */
export function isJSTBusinessHours(date: Date): boolean {
  const hour = getJSTHour(date)
  return hour >= 9 && hour <= 21 // 9 AM to 9 PM JST
}

/**
 * Legacy UTC to JST migration helper
 * Use this to convert existing UTC date strings to JST
 */
export function migrateUTCToJST(utcDateString: string): string {
  const utcDate = new Date(utcDateString)
  return toJSTDateString(utcDate)
}

/**
 * Get JST offset string for timezone-aware operations
 */
export function getJSTOffsetString(): string {
  return '+09:00'
}

/**
 * Create JST ISO string with proper timezone offset
 * Use for database timestamps that need timezone awareness
 */
export function createJSTISOString(date?: Date): string {
  const targetDate = date || new Date()
  const jstDate = toJSTDate(targetDate)
  
  const year = jstDate.getFullYear()
  const month = String(jstDate.getMonth() + 1).padStart(2, '0')
  const day = String(jstDate.getDate()).padStart(2, '0')
  const hours = String(jstDate.getHours()).padStart(2, '0')
  const minutes = String(jstDate.getMinutes()).padStart(2, '0')
  const seconds = String(jstDate.getSeconds()).padStart(2, '0')
  
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}+09:00`
}

// Export commonly used functions with shorter names for convenience
export const jstToday = getJSTToday
export const jstNow = getJSTNow
export const toJST = toJSTDate
export const jstDateString = toJSTDateString