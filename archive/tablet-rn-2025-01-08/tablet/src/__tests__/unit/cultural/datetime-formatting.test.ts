/**
 * SalonX Cultural Compliance Test Suite - Date/Time Formatting
 * 
 * CRITICAL: All dates MUST be YYYY年MM月DD日 format
 * All times MUST be 24-hour format
 * 
 * Tests Japanese standard date/time display across all UI components
 */

import {
  formatJapaneseDate,
  formatJapaneseTime,
  JAPANESE_TERMS,
  validateJapaneseCompliance
} from '../../../utils/culturalCompliance'

describe('Cultural Compliance - Date/Time Formatting', () => {
  
  describe('Japanese date formatting - YYYY年MM月DD日', () => {
    
    it('should format dates in standard Japanese format', () => {
      const testCases = [
        { date: new Date(2024, 0, 1), expected: '2024年1月1日' }, // January 1st
        { date: new Date(2024, 5, 15), expected: '2024年6月15日' }, // June 15th
        { date: new Date(2024, 11, 31), expected: '2024年12月31日' }, // December 31st
        { date: new Date(2025, 2, 8), expected: '2025年3月8日' }, // March 8th
        { date: new Date(2023, 9, 20), expected: '2023年10月20日' } // October 20th
      ]
      
      testCases.forEach(({ date, expected }) => {
        expect(formatJapaneseDate(date)).toBe(expected)
      })
    })

    it('should handle single-digit months and days correctly', () => {
      const singleDigitCases = [
        { date: new Date(2024, 0, 5), expected: '2024年1月5日' }, // January 5th
        { date: new Date(2024, 1, 3), expected: '2024年2月3日' }, // February 3rd  
        { date: new Date(2024, 8, 7), expected: '2024年9月7日' }, // September 7th
        { date: new Date(2024, 0, 9), expected: '2024年1月9日' } // January 9th
      ]
      
      singleDigitCases.forEach(({ date, expected }) => {
        expect(formatJapaneseDate(date)).toBe(expected)
      })
    })

    it('should handle leap year dates correctly', () => {
      const leapYearCases = [
        { date: new Date(2024, 1, 29), expected: '2024年2月29日' }, // Leap day 2024
        { date: new Date(2020, 1, 29), expected: '2020年2月29日' }, // Leap day 2020
        { date: new Date(2024, 1, 28), expected: '2024年2月28日' } // Day before leap day
      ]
      
      leapYearCases.forEach(({ date, expected }) => {
        expect(formatJapaneseDate(date)).toBe(expected)
      })
    })

    it('should handle year boundaries correctly', () => {
      const yearBoundaryCases = [
        { date: new Date(2024, 0, 1), expected: '2024年1月1日' }, // New Year
        { date: new Date(2023, 11, 31), expected: '2023年12月31日' }, // Year end
        { date: new Date(2025, 0, 1), expected: '2025年1月1日' }, // Future New Year
        { date: new Date(1999, 11, 31), expected: '1999年12月31日' } // Y2K boundary
      ]
      
      yearBoundaryCases.forEach(({ date, expected }) => {
        expect(formatJapaneseDate(date)).toBe(expected)
      })
    })

    it('should never use Western date formats', () => {
      const testDates = [
        new Date(2024, 5, 15), // June 15, 2024
        new Date(2025, 0, 1),  // January 1, 2025
        new Date(2023, 11, 25) // December 25, 2023
      ]
      
      testDates.forEach(date => {
        const formatted = formatJapaneseDate(date)
        
        // Should not contain Western separators
        expect(formatted).not.toContain('/')
        expect(formatted).not.toContain('-')
        expect(formatted).not.toContain('.')
        
        // Should contain Japanese characters
        expect(formatted).toContain('年')
        expect(formatted).toContain('月')
        expect(formatted).toContain('日')
        
        // Should match exact pattern
        expect(formatted).toMatch(/^\d{4}年\d{1,2}月\d{1,2}日$/)
      })
    })
  })

  describe('Japanese time formatting - 24-hour format', () => {
    
    it('should format time in 24-hour format', () => {
      const testCases = [
        { date: new Date(2024, 5, 15, 9, 0), expected: '9:00' }, // 9:00 AM
        { date: new Date(2024, 5, 15, 13, 30), expected: '13:30' }, // 1:30 PM
        { date: new Date(2024, 5, 15, 0, 0), expected: '0:00' }, // Midnight
        { date: new Date(2024, 5, 15, 23, 59), expected: '23:59' }, // 11:59 PM
        { date: new Date(2024, 5, 15, 12, 0), expected: '12:00' }, // Noon
        { date: new Date(2024, 5, 15, 15, 45), expected: '15:45' } // 3:45 PM
      ]
      
      testCases.forEach(({ date, expected }) => {
        expect(formatJapaneseTime(date)).toBe(expected)
      })
    })

    it('should handle single-digit hours correctly', () => {
      const singleDigitHours = [
        { date: new Date(2024, 5, 15, 1, 0), expected: '1:00' },
        { date: new Date(2024, 5, 15, 5, 30), expected: '5:30' },
        { date: new Date(2024, 5, 15, 9, 45), expected: '9:45' }
      ]
      
      singleDigitHours.forEach(({ date, expected }) => {
        expect(formatJapaneseTime(date)).toBe(expected)
      })
    })

    it('should handle single-digit minutes with zero padding', () => {
      const singleDigitMinutes = [
        { date: new Date(2024, 5, 15, 14, 5), expected: '14:05' },
        { date: new Date(2024, 5, 15, 9, 3), expected: '9:03' },
        { date: new Date(2024, 5, 15, 20, 7), expected: '20:07' },
        { date: new Date(2024, 5, 15, 0, 9), expected: '0:09' }
      ]
      
      singleDigitMinutes.forEach(({ date, expected }) => {
        expect(formatJapaneseTime(date)).toBe(expected)
      })
    })

    it('should never use 12-hour format or AM/PM', () => {
      const testTimes = [
        new Date(2024, 5, 15, 13, 0), // 1:00 PM
        new Date(2024, 5, 15, 14, 30), // 2:30 PM  
        new Date(2024, 5, 15, 20, 45), // 8:45 PM
        new Date(2024, 5, 15, 0, 30) // 12:30 AM
      ]
      
      testTimes.forEach(date => {
        const formatted = formatJapaneseTime(date)
        
        // Should not contain AM/PM indicators
        expect(formatted).not.toContain('AM')
        expect(formatted).not.toContain('PM')
        expect(formatted).not.toContain('午前')
        expect(formatted).not.toContain('午後')
        
        // Should be in H:MM format
        expect(formatted).toMatch(/^\d{1,2}:\d{2}$/)
      })
    })
  })

  describe('Business hours and appointment time formatting', () => {
    
    it('should format business hours correctly', () => {
      const businessHours = [
        { open: new Date(2024, 5, 15, 9, 0), close: new Date(2024, 5, 15, 18, 0) },
        { open: new Date(2024, 5, 15, 10, 30), close: new Date(2024, 5, 15, 20, 30) },
        { open: new Date(2024, 5, 15, 8, 0), close: new Date(2024, 5, 15, 17, 0) }
      ]
      
      businessHours.forEach(({ open, close }) => {
        const openTime = formatJapaneseTime(open)
        const closeTime = formatJapaneseTime(close)
        
        expect(openTime).toMatch(/^\d{1,2}:\d{2}$/)
        expect(closeTime).toMatch(/^\d{1,2}:\d{2}$/)
        
        // Verify no AM/PM formatting
        expect(openTime).not.toContain('AM')
        expect(closeTime).not.toContain('PM')
      })
    })

    it('should format appointment times for customer display', () => {
      const appointmentTimes = [
        new Date(2024, 5, 15, 10, 0), // 10:00
        new Date(2024, 5, 15, 14, 30), // 14:30  
        new Date(2024, 5, 15, 16, 15), // 16:15
        new Date(2024, 5, 15, 11, 45) // 11:45
      ]
      
      appointmentTimes.forEach(time => {
        const formatted = formatJapaneseTime(time)
        
        // Should be suitable for customer-facing display
        expect(formatted).toMatch(/^\d{1,2}:\d{2}$/)
        
        // Should be culturally appropriate (24-hour)
        expect(validateJapaneseCompliance(formatted)).toBe(true)
      })
    })
  })

  describe('Date range formatting', () => {
    
    it('should format date ranges consistently', () => {
      const dateRanges = [
        {
          start: new Date(2024, 5, 1),
          end: new Date(2024, 5, 15),
          expectedStart: '2024年6月1日',
          expectedEnd: '2024年6月15日'
        },
        {
          start: new Date(2024, 0, 1),
          end: new Date(2024, 11, 31),
          expectedStart: '2024年1月1日',
          expectedEnd: '2024年12月31日'
        }
      ]
      
      dateRanges.forEach(({ start, end, expectedStart, expectedEnd }) => {
        expect(formatJapaneseDate(start)).toBe(expectedStart)
        expect(formatJapaneseDate(end)).toBe(expectedEnd)
      })
    })

    it('should handle cross-year date ranges', () => {
      const crossYearRange = [
        {
          start: new Date(2023, 11, 25), // December 25, 2023
          end: new Date(2024, 0, 5),     // January 5, 2024
          expectedStart: '2023年12月25日',
          expectedEnd: '2024年1月5日'
        }
      ]
      
      crossYearRange.forEach(({ start, end, expectedStart, expectedEnd }) => {
        expect(formatJapaneseDate(start)).toBe(expectedStart)
        expect(formatJapaneseDate(end)).toBe(expectedEnd)
      })
    })
  })

  describe('Special Japanese calendar considerations', () => {
    
    it('should handle Japanese national holidays correctly', () => {
      const holidays2024 = [
        { date: new Date(2024, 0, 1), name: '元日', expected: '2024年1月1日' }, // New Year's Day
        { date: new Date(2024, 4, 3), name: '憲法記念日', expected: '2024年5月3日' }, // Constitution Day
        { date: new Date(2024, 11, 23), name: '天皇誕生日', expected: '2024年12月23日' } // Emperor's Birthday
      ]
      
      holidays2024.forEach(({ date, expected }) => {
        expect(formatJapaneseDate(date)).toBe(expected)
      })
    })

    it('should handle end-of-month edge cases', () => {
      const monthEndCases = [
        { date: new Date(2024, 1, 29), expected: '2024年2月29日' }, // Feb 29 (leap year)
        { date: new Date(2024, 3, 30), expected: '2024年4月30日' }, // Apr 30
        { date: new Date(2024, 6, 31), expected: '2024年7月31日' }, // Jul 31
        { date: new Date(2024, 8, 30), expected: '2024年9月30日' }  // Sep 30
      ]
      
      monthEndCases.forEach(({ date, expected }) => {
        expect(formatJapaneseDate(date)).toBe(expected)
      })
    })
  })

  describe('Receipt and transaction timestamp formatting', () => {
    
    it('should format receipt timestamps correctly', () => {
      const receiptTimestamp = new Date(2024, 5, 15, 14, 30, 45) // June 15, 2024, 2:30:45 PM
      
      const datePart = formatJapaneseDate(receiptTimestamp)
      const timePart = formatJapaneseTime(receiptTimestamp)
      
      expect(datePart).toBe('2024年6月15日')
      expect(timePart).toBe('14:30')
      
      // Combined timestamp should be culturally compliant
      const fullTimestamp = `${datePart} ${timePart}`
      expect(validateJapaneseCompliance(fullTimestamp)).toBe(true)
    })

    it('should format transaction logs consistently', () => {
      const transactionTimes = [
        new Date(2024, 5, 15, 9, 15),  // Morning transaction
        new Date(2024, 5, 15, 13, 45), // Afternoon transaction  
        new Date(2024, 5, 15, 18, 30), // Evening transaction
        new Date(2024, 5, 15, 21, 0)   // Late evening transaction
      ]
      
      transactionTimes.forEach(time => {
        const date = formatJapaneseDate(time)
        const timeFormatted = formatJapaneseTime(time)
        
        expect(date).toMatch(/^\d{4}年\d{1,2}月\d{1,2}日$/)
        expect(timeFormatted).toMatch(/^\d{1,2}:\d{2}$/)
      })
    })
  })

  describe('UI display consistency', () => {
    
    it('should maintain consistent formatting across UI components', () => {
      const testDateTime = new Date(2024, 8, 15, 16, 45) // September 15, 2024, 4:45 PM
      
      const components = [
        'calendar',
        'appointment-list',
        'receipt-preview',
        'transaction-history',
        'customer-profile'
      ]
      
      components.forEach(component => {
        // All components should use same formatting functions
        const date = formatJapaneseDate(testDateTime)
        const time = formatJapaneseTime(testDateTime)
        
        expect(date).toBe('2024年9月15日')
        expect(time).toBe('16:45')
        
        // Should be consistent regardless of component context
        expect(validateJapaneseCompliance(date)).toBe(true)
      })
    })

    it('should format loading states for date/time operations', () => {
      const loadingMessages = [
        '予約時間を確認中...',
        '日程を読み込み中...',
        'カレンダーを更新中...'
      ]
      
      loadingMessages.forEach(message => {
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })
  })

  describe('Performance with date/time formatting', () => {
    
    it('should format dates efficiently for calendar views', () => {
      const startTime = Date.now()
      
      // Simulate monthly calendar with 31 days
      const monthDates = Array.from({ length: 31 }, (_, i) => 
        new Date(2024, 5, i + 1)
      )
      
      monthDates.forEach(date => {
        formatJapaneseDate(date)
        formatJapaneseTime(date)
      })
      
      const endTime = Date.now()
      const duration = endTime - startTime
      
      // Should format 31 days quickly
      expect(duration).toBeLessThan(50) // Less than 50ms
    })

    it('should handle batch time formatting for appointment lists', () => {
      const startTime = Date.now()
      
      // Simulate daily appointment schedule (24 hours)
      const hourlyAppointments = Array.from({ length: 24 }, (_, hour) =>
        new Date(2024, 5, 15, hour, 0)
      )
      
      hourlyAppointments.forEach(time => {
        formatJapaneseTime(time)
      })
      
      const endTime = Date.now()
      const duration = endTime - startTime
      
      // Should format 24 times quickly
      expect(duration).toBeLessThan(25) // Less than 25ms
    })
  })

  describe('Edge cases and error handling', () => {
    
    it('should handle invalid dates gracefully', () => {
      const invalidDates = [
        new Date('invalid'),
        new Date(NaN),
        new Date(''),
      ]
      
      invalidDates.forEach(date => {
        const formattedDate = formatJapaneseDate(date)
        const formattedTime = formatJapaneseTime(date)
        
        // Should handle invalid dates without crashing
        // The exact output for invalid dates may vary, but should not crash
        expect(typeof formattedDate).toBe('string')
        expect(typeof formattedTime).toBe('string')
      })
    })

    it('should handle extreme date values', () => {
      const extremeDates = [
        new Date(1900, 0, 1),  // Very old date
        new Date(2100, 11, 31), // Far future date
        new Date(0), // Unix epoch
      ]
      
      extremeDates.forEach(date => {
        const formattedDate = formatJapaneseDate(date)
        const formattedTime = formatJapaneseTime(date)
        
        if (!isNaN(date.getTime())) {
          // Valid extreme dates should still format correctly
          expect(formattedDate).toMatch(/^\d{4}年\d{1,2}月\d{1,2}日$/)
          expect(formattedTime).toMatch(/^\d{1,2}:\d{2}$/)
        }
      })
    })

    it('should handle timezone considerations', () => {
      // All formatting should be in local timezone
      const testDate = new Date(2024, 5, 15, 14, 30)
      
      const formatted = formatJapaneseDate(testDate)
      const timeFormatted = formatJapaneseTime(testDate)
      
      // Should reflect local timezone interpretation
      expect(formatted).toBe('2024年6月15日')
      expect(timeFormatted).toBe('14:30')
    })
  })

  describe('Integration with Japanese business practices', () => {
    
    it('should align with Japanese business hour conventions', () => {
      const businessScenarios = [
        { time: new Date(2024, 5, 15, 9, 0), context: '開店時間' },
        { time: new Date(2024, 5, 15, 12, 0), context: '昼休み' },
        { time: new Date(2024, 5, 15, 18, 0), context: '閉店時間' },
        { time: new Date(2024, 5, 15, 20, 0), context: '最終受付' }
      ]
      
      businessScenarios.forEach(({ time, context }) => {
        const formatted = formatJapaneseTime(time)
        
        // All business times should be in 24-hour format
        expect(formatted).toMatch(/^\d{1,2}:\d{2}$/)
        expect(formatted).not.toContain('AM')
        expect(formatted).not.toContain('PM')
      })
    })

    it('should support Japanese reporting periods', () => {
      const reportingPeriods = [
        { start: new Date(2024, 3, 1), end: new Date(2025, 2, 31), context: '年度' }, // Japanese fiscal year
        { start: new Date(2024, 5, 1), end: new Date(2024, 5, 30), context: '月次' }   // Monthly
      ]
      
      reportingPeriods.forEach(({ start, end }) => {
        const startFormatted = formatJapaneseDate(start)
        const endFormatted = formatJapaneseDate(end)
        
        expect(startFormatted).toMatch(/^\d{4}年\d{1,2}月\d{1,2}日$/)
        expect(endFormatted).toMatch(/^\d{4}年\d{1,2}月\d{1,2}日$/)
      })
    })
  })
})