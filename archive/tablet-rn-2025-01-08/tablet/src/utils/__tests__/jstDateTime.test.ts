/**
 * JST DateTime Utility Tests
 * Critical timezone functionality tests for Japanese salon operations
 */

import {
  getJSTToday,
  toJSTDateString,
  getJSTNow,
  toJSTDate,
  getJSTBusinessDayRange,
  getJSTDayQueryRange,
  formatJSTDateJapanese,
  isSameJSTBusinessDay,
  getJSTHour,
  isJSTBusinessHours,
  migrateUTCToJST,
  createJSTISOString
} from '../jstDateTime'

describe('JST DateTime Utilities', () => {
  describe('getJSTToday', () => {
    it('should return current JST date as YYYY-MM-DD string', () => {
      const result = getJSTToday()
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(result.length).toBe(10)
    })

    it('should handle timezone conversion correctly', () => {
      // Mock date at 11 PM JST (2 PM UTC same day)
      const mockDate = new Date('2025-01-15T14:00:00Z') // 2 PM UTC = 11 PM JST
      jest.spyOn(global, 'Date').mockImplementation(() => mockDate)
      
      const result = getJSTToday()
      expect(result).toBe('2025-01-15') // Should be same day in JST
      
      jest.restoreAllMocks()
    })

    it('should handle day boundary correctly', () => {
      // Mock date at 1 AM JST (4 PM UTC previous day) 
      const mockDate = new Date('2025-01-14T16:00:00Z') // 4 PM UTC = 1 AM JST next day
      jest.spyOn(global, 'Date').mockImplementation(() => mockDate)
      
      const result = getJSTToday()
      expect(result).toBe('2025-01-15') // Should be next day in JST
      
      jest.restoreAllMocks()
    })
  })

  describe('toJSTDateString', () => {
    it('should convert UTC date to JST date string', () => {
      const utcDate = new Date('2025-01-15T15:30:00Z') // 3:30 PM UTC
      const result = toJSTDateString(utcDate)
      expect(result).toBe('2025-01-16') // Next day in JST (+9 hours)
    })

    it('should handle JST business day boundary (9 PM)', () => {
      const utcDate = new Date('2025-01-15T12:00:00Z') // 12 PM UTC = 9 PM JST
      const result = toJSTDateString(utcDate)
      expect(result).toBe('2025-01-15') // Same day in JST
    })
  })

  describe('getJSTBusinessDayRange', () => {
    it('should return correct business day boundaries', () => {
      const testDate = new Date('2025-01-15T10:00:00Z') // 10 AM UTC = 7 PM JST
      const result = getJSTBusinessDayRange(testDate)
      
      expect(result.dateString).toBe('2025-01-15')
      expect(result.startOfDay).toBe('2025-01-15T00:00:00+09:00')
      expect(result.endOfDay).toBe('2025-01-15T23:59:59+09:00')
    })

    it('should use current date when no date provided', () => {
      const result = getJSTBusinessDayRange()
      expect(result.dateString).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(result.startOfDay).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00\+09:00$/)
      expect(result.endOfDay).toMatch(/^\d{4}-\d{2}-\d{2}T23:59:59\+09:00$/)
    })
  })

  describe('getJSTDayQueryRange', () => {
    it('should return correct query range for database', () => {
      const result = getJSTDayQueryRange('2025-01-15')
      expect(result.gte).toBe('2025-01-15T00:00:00+09:00')
      expect(result.lt).toBe('2025-01-15T24:00:00+09:00')
    })

    it('should use today when no date provided', () => {
      const result = getJSTDayQueryRange()
      expect(result.gte).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00\+09:00$/)
      expect(result.lt).toMatch(/^\d{4}-\d{2}-\d{2}T24:00:00\+09:00$/)
    })
  })

  describe('formatJSTDateJapanese', () => {
    it('should format date in Japanese format', () => {
      const date = new Date('2025-01-15T10:00:00Z')
      const result = formatJSTDateJapanese(date)
      expect(result).toBe('2025年1月15日')
    })

    it('should handle timezone conversion in formatting', () => {
      const date = new Date('2025-01-15T16:00:00Z') // 4 PM UTC = 1 AM JST next day
      const result = formatJSTDateJapanese(date)
      expect(result).toBe('2025年1月16日') // Next day in JST
    })
  })

  describe('isSameJSTBusinessDay', () => {
    it('should return true for same JST business day', () => {
      const date1 = new Date('2025-01-15T10:00:00Z') // 7 PM JST
      const date2 = new Date('2025-01-15T14:00:00Z') // 11 PM JST (same day)
      
      expect(isSameJSTBusinessDay(date1, date2)).toBe(true)
    })

    it('should return false for different JST business days', () => {
      const date1 = new Date('2025-01-15T14:00:00Z') // 11 PM JST
      const date2 = new Date('2025-01-15T16:00:00Z') // 1 AM JST next day
      
      expect(isSameJSTBusinessDay(date1, date2)).toBe(false)
    })

    it('should handle UTC same day but JST different day', () => {
      const date1 = new Date('2025-01-15T14:00:00Z') // 2025-01-15 11 PM JST
      const date2 = new Date('2025-01-15T16:00:00Z') // 2025-01-16 1 AM JST
      
      expect(isSameJSTBusinessDay(date1, date2)).toBe(false)
    })
  })

  describe('getJSTHour', () => {
    it('should return correct JST hour', () => {
      const date = new Date('2025-01-15T12:00:00Z') // 12 PM UTC = 9 PM JST
      const result = getJSTHour(date)
      expect(result).toBe(21) // 9 PM in 24-hour format
    })

    it('should handle day boundary correctly', () => {
      const date = new Date('2025-01-15T16:00:00Z') // 4 PM UTC = 1 AM JST next day
      const result = getJSTHour(date)
      expect(result).toBe(1) // 1 AM
    })
  })

  describe('isJSTBusinessHours', () => {
    it('should return true for business hours (9 AM - 9 PM JST)', () => {
      const morningDate = new Date('2025-01-15T00:00:00Z') // 9 AM JST
      const eveningDate = new Date('2025-01-15T12:00:00Z') // 9 PM JST
      
      expect(isJSTBusinessHours(morningDate)).toBe(true)
      expect(isJSTBusinessHours(eveningDate)).toBe(true)
    })

    it('should return false for non-business hours', () => {
      const lateNightDate = new Date('2025-01-15T14:00:00Z') // 11 PM JST
      const earlyMorningDate = new Date('2025-01-15T22:00:00Z') // 7 AM JST
      
      expect(isJSTBusinessHours(lateNightDate)).toBe(false)
      expect(isJSTBusinessHours(earlyMorningDate)).toBe(false)
    })
  })

  describe('migrateUTCToJST', () => {
    it('should convert UTC date string to JST date string', () => {
      const utcString = '2025-01-15T15:30:00Z'
      const result = migrateUTCToJST(utcString)
      expect(result).toBe('2025-01-16') // Next day in JST
    })

    it('should handle ISO strings without Z suffix', () => {
      const utcString = '2025-01-15T15:30:00'
      const result = migrateUTCToJST(utcString)
      // Should still work with Date constructor
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })
  })

  describe('createJSTISOString', () => {
    it('should create JST ISO string with correct offset', () => {
      const date = new Date('2025-01-15T10:00:00Z')
      const result = createJSTISOString(date)
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+09:00$/)
      expect(result).toContain('+09:00')
    })

    it('should use current date when none provided', () => {
      const result = createJSTISOString()
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+09:00$/)
      expect(result).toContain('+09:00')
    })
  })

  describe('Critical business scenarios', () => {
    it('should handle critical 9 PM JST transaction timing', () => {
      // Transaction at exactly 9 PM JST (critical business boundary)
      const transactionTime = new Date('2025-01-15T12:00:00Z') // 9 PM JST
      
      const businessDay = toJSTDateString(transactionTime)
      const isBusinessHours = isJSTBusinessHours(transactionTime)
      const hour = getJSTHour(transactionTime)
      
      expect(businessDay).toBe('2025-01-15')
      expect(isBusinessHours).toBe(true) // 9 PM is still business hours
      expect(hour).toBe(21) // 9 PM
    })

    it('should handle post-9 PM JST transactions correctly', () => {
      // Transaction at 10 PM JST (after business hours but same day)
      const transactionTime = new Date('2025-01-15T13:00:00Z') // 10 PM JST
      
      const businessDay = toJSTDateString(transactionTime)
      const isBusinessHours = isJSTBusinessHours(transactionTime)
      
      expect(businessDay).toBe('2025-01-15') // Same business day
      expect(isBusinessHours).toBe(false) // After business hours
    })

    it('should ensure daily stats query covers full JST business day', () => {
      const queryRange = getJSTDayQueryRange('2025-01-15')
      
      // Should cover from midnight to midnight JST
      expect(queryRange.gte).toBe('2025-01-15T00:00:00+09:00')
      expect(queryRange.lt).toBe('2025-01-15T24:00:00+09:00')
      
      // Verify 9 PM JST transaction would be included
      const ninePM_JST = '2025-01-15T21:00:00+09:00'
      expect(ninePM_JST >= queryRange.gte).toBe(true)
      expect(ninePM_JST < queryRange.lt).toBe(true)
    })
  })
})