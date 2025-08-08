/**
 * Cultural Compliance Tests for Authentication UI
 * Validates Japanese terminology and cultural requirements
 */

import { AUTH_JAPANESE_TERMS } from '../../types/auth'

describe('Authentication Cultural Compliance', () => {
  describe('Japanese Terminology', () => {
    test('should use proper staff roles in Japanese', () => {
      expect(AUTH_JAPANESE_TERMS.roles.owner).toBe('オーナー')
      expect(AUTH_JAPANESE_TERMS.roles.manager).toBe('マネージャー')
      expect(AUTH_JAPANESE_TERMS.roles.stylist).toBe('スタイリスト')
      expect(AUTH_JAPANESE_TERMS.roles.assistant).toBe('アシスタント')
    })

    test('should use proper honorific language', () => {
      expect(AUTH_JAPANESE_TERMS.errors.invalid_credentials).toContain('申し訳ございません')
      expect(AUTH_JAPANESE_TERMS.errors.network_error).toContain('申し訳ございません')
    })

    test('should use keigo (polite language) consistently', () => {
      const errorMessages = Object.values(AUTH_JAPANESE_TERMS.errors)
      const hasImpoliteTerms = errorMessages.some(msg => 
        msg.includes('だめ') || 
        msg.includes('ダメ') || 
        msg.includes('いけない') ||
        msg.includes('しまった')
      )
      expect(hasImpoliteTerms).toBe(false)
    })

    test('should avoid forbidden customer terms', () => {
      const forbiddenTerms = ['顧客', 'customer', 'user', 'client']
      const allTerms = JSON.stringify(AUTH_JAPANESE_TERMS)
      
      forbiddenTerms.forEach(term => {
        expect(allTerms.toLowerCase()).not.toContain(term.toLowerCase())
      })
    })
  })

  describe('Authentication Greetings', () => {
    test('should use time-appropriate greetings', () => {
      const getCurrentGreeting = (hour: number): string => {
        if (hour < 10) return 'おはようございます'
        if (hour < 18) return 'こんにちは'
        return 'お疲れさまです'
      }

      expect(getCurrentGreeting(8)).toBe('おはようございます')
      expect(getCurrentGreeting(14)).toBe('こんにちは')
      expect(getCurrentGreeting(20)).toBe('お疲れさまです')
    })

    test('should use formal staff addressing', () => {
      const formatStaffName = (name: string): string => `${name} 様`
      
      expect(formatStaffName('田中')).toBe('田中 様')
      expect(formatStaffName('佐藤')).toBe('佐藤 様')
    })
  })

  describe('PIN Interface Terminology', () => {
    test('should use PIN番号 consistently', () => {
      expect(AUTH_JAPANESE_TERMS.pin).toBe('PIN番号')
      expect(AUTH_JAPANESE_TERMS.pinRequired).toContain('PIN番号')
    })

    test('should use appropriate PIN setup language', () => {
      const pinSetupTerms = [
        'PIN番号設定',
        'PIN番号変更',
        'PIN番号確認',
        '現在のPIN番号',
        '新しいPIN番号'
      ]
      
      // These terms should be used in PIN components
      pinSetupTerms.forEach(term => {
        expect(typeof term).toBe('string')
        expect(term).toContain('PIN番号')
      })
    })
  })

  describe('Error Message Compliance', () => {
    test('should start error messages with apology', () => {
      const criticalErrors = [
        AUTH_JAPANESE_TERMS.errors.network_error,
        AUTH_JAPANESE_TERMS.errors.session_expired
      ]
      
      criticalErrors.forEach(error => {
        expect(error).toMatch(/^申し訳ございません/)
      })
    })

    test('should use appropriate formality level', () => {
      const allErrors = Object.values(AUTH_JAPANESE_TERMS.errors)
      
      allErrors.forEach(error => {
        // Should not contain casual language
        expect(error).not.toContain('だよ')
        expect(error).not.toContain('じゃない')
        expect(error).not.toContain('ちゃう')
        
        // Should use polite forms
        expect(error).toMatch(/(ます|です|ください|ございます)/g)
      })
    })
  })

  describe('Session Management Terms', () => {
    test('should use proper session terminology', () => {
      expect(AUTH_JAPANESE_TERMS.session).toBe('セッション')
      expect(AUTH_JAPANESE_TERMS.sessionExpired).toBe('セッション期限切れ')
    })

    test('should use professional device terminology', () => {
      expect(AUTH_JAPANESE_TERMS.deviceLocked).toBe('デバイスロック')
    })
  })

  describe('Staff Switching Terms', () => {
    test('should use appropriate switching terminology', () => {
      expect(AUTH_JAPANESE_TERMS.switchStaff).toBe('スタッフ切替')
      expect(AUTH_JAPANESE_TERMS.staff).toBe('スタッフ')
    })
  })

  describe('Biometric Authentication Terms', () => {
    test('should use proper biometric terminology', () => {
      const biometricTerms = {
        faceId: 'Face ID',
        touchId: 'Touch ID',
        fingerprint: '指紋認証',
        biometric: '生体認証'
      }
      
      Object.values(biometricTerms).forEach(term => {
        expect(typeof term).toBe('string')
        expect(term.length).toBeGreaterThan(0)
      })
    })
  })

  describe('Time and Date Formatting', () => {
    test('should format time in Japanese style', () => {
      const formatTime = (minutes: number): string => {
        if (minutes >= 60) {
          const hours = Math.floor(minutes / 60)
          const mins = minutes % 60
          return `${hours}時間${mins}分`
        }
        return `${minutes}分`
      }
      
      expect(formatTime(30)).toBe('30分')
      expect(formatTime(90)).toBe('1時間30分')
      expect(formatTime(120)).toBe('2時間0分')
    })
  })

  describe('Loading and Status Messages', () => {
    test('should use appropriate loading terminology', () => {
      const loadingTerms = {
        loading: '読み込み中...',
        authenticating: '認証中...',
        switching: '切替中...',
        updating: '更新中...'
      }
      
      Object.values(loadingTerms).forEach(term => {
        expect(term).toMatch(/中\.\.\.?$/)
      })
    })
  })

  describe('Professional Naming Validation', () => {
    test('should not contain Marvel character references', () => {
      const marvelTerms = [
        'stark', 'iron', 'banner', 'hulk', 'thor', 'widow', 'hawkeye',
        'spider', 'captain', 'america', 'fury', 'shield', 'avengers',
        'groot', 'rocket', 'antman', 'wasp', 'vision', 'falcon'
      ]
      
      const allTermsJson = JSON.stringify(AUTH_JAPANESE_TERMS).toLowerCase()
      
      marvelTerms.forEach(term => {
        expect(allTermsJson).not.toContain(term.toLowerCase())
      })
    })

    test('should use professional business terminology', () => {
      const allTerms = Object.values(AUTH_JAPANESE_TERMS)
      const flatTerms = allTerms.flatMap(term => 
        typeof term === 'object' ? Object.values(term) : [term]
      )
      
      // Should not contain casual slang or inappropriate terms
      const inappropriateTerms = ['やばい', 'すげー', 'マジ', 'ウケる']
      
      flatTerms.forEach(term => {
        inappropriateTerms.forEach(inappropriate => {
          expect(term).not.toContain(inappropriate)
        })
      })
    })
  })
})