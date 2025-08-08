/**
 * Cultural Compliance Tests for Authentication System
 * Validates proper Japanese terminology usage in authentication components
 */

import { validateJapaneseCompliance, AUTH_JAPANESE_TERMS } from '../types/auth'

/**
 * BSM-AUTH-001: Authentication terminology compliance
 * All authentication UI must use proper Japanese business terminology
 */
describe('Authentication Cultural Compliance', () => {
  
  describe('Japanese Terminology Validation', () => {
    test('should use proper staff terms', () => {
      const validTerms = [
        'スタッフ',
        'オーナー', 
        'マネージャー',
        'スタイリスト',
        'アシスタント'
      ]
      
      validTerms.forEach(term => {
        const violations = validateJapaneseCompliance(term)
        expect(violations).toHaveLength(0)
      })
    })

    test('should reject forbidden customer terms in auth context', () => {
      const forbiddenTerms = [
        'customer login',
        'client authentication', 
        'user management',
        '顧客ログイン'
      ]
      
      forbiddenTerms.forEach(term => {
        const result = validateJapaneseCompliance(term)
        expect(result.issues.length).toBeGreaterThan(0)
        expect(result.valid).toBe(false)
      })
    })

    test('should use proper polite forms for errors', () => {
      const errorMessages = Object.values(AUTH_JAPANESE_TERMS.errors)
      
      errorMessages.forEach(message => {
        // All error messages should use polite keigo
        expect(message).toMatch(/ございません|してください|であります/)
      })
    })
  })

  describe('Role Terminology', () => {
    test('should use proper Japanese role names', () => {
      const roles = AUTH_JAPANESE_TERMS.roles
      
      expect(roles.owner).toBe('オーナー')
      expect(roles.manager).toBe('マネージャー')
      expect(roles.stylist).toBe('スタイリスト')
      expect(roles.assistant).toBe('アシスタント')
    })

    test('should not contain any English role names in Japanese UI', () => {
      const roleValues = Object.values(AUTH_JAPANESE_TERMS.roles)
      
      roleValues.forEach(role => {
        expect(role).not.toMatch(/[a-zA-Z]/)
      })
    })
  })

  describe('Authentication Flow Messages', () => {
    test('should use proper authentication terms', () => {
      expect(AUTH_JAPANESE_TERMS.login).toBe('ログイン')
      expect(AUTH_JAPANESE_TERMS.logout).toBe('ログアウト')
      expect(AUTH_JAPANESE_TERMS.staff).toBe('スタッフ')
      expect(AUTH_JAPANESE_TERMS.pin).toBe('PIN番号')
    })

    test('should use proper session terminology', () => {
      expect(AUTH_JAPANESE_TERMS.session).toBe('セッション')
      expect(AUTH_JAPANESE_TERMS.switchStaff).toBe('スタッフ切替')
      expect(AUTH_JAPANESE_TERMS.sessionExpired).toBe('セッション期限切れ')
    })
  })

  describe('Error Message Compliance', () => {
    test('should use apologetic keigo for all errors', () => {
      const errorKeys = ['invalid_credentials', 'network_error', 'salon_not_found']
      
      errorKeys.forEach(key => {
        const message = AUTH_JAPANESE_TERMS.errors[key as keyof typeof AUTH_JAPANESE_TERMS.errors]
        
        // Should start with apologetic expression
        const hasApology = message.includes('申し訳') || 
                          message.includes('すみません') ||
                          message.includes('恐れ入ります')
        
        expect(hasApology).toBe(true)
      })
    })

    test('should not contain casual language', () => {
      const errorMessages = Object.values(AUTH_JAPANESE_TERMS.errors)
      
      errorMessages.forEach(message => {
        // Should not contain casual forms
        expect(message).not.toMatch(/だ(?!っ)|である|じゃない/)
        
        // Should not contain casual apologetic forms
        expect(message).not.toMatch(/すまん|わるい|ごめん/)
      })
    })
  })

  describe('Business Context Compliance', () => {
    test('should distinguish between staff and customers', () => {
      // Authentication system should only reference staff, never customers
      const authTerms = [
        AUTH_JAPANESE_TERMS.staff,
        AUTH_JAPANESE_TERMS.switchStaff,
        ...Object.values(AUTH_JAPANESE_TERMS.roles)
      ]
      
      authTerms.forEach(term => {
        expect(term).not.toMatch(/お客様|顧客|客/)
      })
    })

    test('should use appropriate formality level', () => {
      // Authentication messages should be business formal but not overly ceremonial
      const businessTerms = [
        AUTH_JAPANESE_TERMS.login,
        AUTH_JAPANESE_TERMS.logout,
        AUTH_JAPANESE_TERMS.session
      ]
      
      businessTerms.forEach(term => {
        // Should be katakana for technical terms or proper Japanese
        expect(term).toMatch(/^[\u30A0-\u30FF\u3040-\u309F\u4E00-\u9FAF\u3000-\u303F]+$/)
      })
    })
  })

  describe('PIN and Security Terminology', () => {
    test('should use consistent PIN terminology', () => {
      expect(AUTH_JAPANESE_TERMS.pin).toBe('PIN番号')
      expect(AUTH_JAPANESE_TERMS.pinRequired).toBe('PIN番号が必要です')
    })

    test('should use appropriate security language', () => {
      const securityTerms = [
        AUTH_JAPANESE_TERMS.deviceLocked,
        AUTH_JAPANESE_TERMS.sessionExpired
      ]
      
      securityTerms.forEach(term => {
        // Should be clear and not overly technical
        expect(term.length).toBeLessThan(20)
        expect(term).not.toMatch(/[a-zA-Z]/)
      })
    })
  })
})

/**
 * BSM-AUTH-002: Staff switching terminology
 * Staff switching UI must use appropriate business Japanese
 */
describe('Staff Switching Cultural Compliance', () => {
  
  test('should use proper staff switching terminology', () => {
    expect(AUTH_JAPANESE_TERMS.switchStaff).toBe('スタッフ切替')
  })

  test('should maintain professional tone in staff operations', () => {
    const staffOperations = [
      'スタッフ切替',
      'ログイン',
      'ログアウト',
      'PIN番号設定'
    ]
    
    staffOperations.forEach(operation => {
      const violations = validateJapaneseCompliance(operation)
      expect(violations).toHaveLength(0)
    })
  })
})

/**
 * BSM-AUTH-003: Session management terminology
 * Session-related messages must use proper keigo
 */
describe('Session Management Cultural Compliance', () => {
  
  test('should use proper session terminology', () => {
    const sessionTerms = {
      session: 'セッション',
      expired: '期限切れ',
      renewal: '更新',
      timeout: 'タイムアウト'
    }
    
    Object.values(sessionTerms).forEach(term => {
      expect(term).not.toMatch(/[a-zA-Z]/)
    })
  })

  test('should use polite language for session notifications', () => {
    const notifications = [
      'セッションの有効期限が近づいています',
      'セッションが期限切れになりました',
      'セッションを更新しました'
    ]
    
    notifications.forEach(notification => {
      const violations = validateJapaneseCompliance(notification)
      expect(violations).toHaveLength(0)
    })
  })
})

/**
 * BSM-AUTH-004: Error handling cultural compliance
 * All authentication errors must follow Japanese business etiquette
 */
describe('Authentication Error Cultural Compliance', () => {
  
  test('should start errors with appropriate apology', () => {
    const criticalErrors = [
      AUTH_JAPANESE_TERMS.errors.network_error,
      AUTH_JAPANESE_TERMS.errors.salon_not_found
    ]
    
    criticalErrors.forEach(error => {
      expect(error).toMatch(/^申し訳/)
    })
  })

  test('should provide helpful guidance without blame', () => {
    const userErrors = [
      AUTH_JAPANESE_TERMS.errors.invalid_credentials,
      AUTH_JAPANESE_TERMS.errors.pin_required
    ]
    
    userErrors.forEach(error => {
      // Should not blame user directly
      expect(error).not.toMatch(/間違い|失敗|エラー/)
      
      // Should be constructive
      expect(error.length).toBeGreaterThan(5)
    })
  })

  test('should maintain consistency in error tone', () => {
    const allErrors = Object.values(AUTH_JAPANESE_TERMS.errors)
    
    allErrors.forEach(error => {
      // All should end appropriately
      expect(error).toMatch(/です$|ます$|ません$|ください$/)
    })
  })
})

/**
 * Performance and integration test
 */
describe('Authentication Cultural Performance', () => {
  
  test('should validate compliance within performance budget', () => {
    const start = Date.now()
    
    const testTexts = [
      'スタッフログイン',
      'PIN番号設定', 
      'セッション管理',
      'スタッフ切替'
    ]
    
    testTexts.forEach(text => {
      validateJapaneseCompliance(text)
    })
    
    const duration = Date.now() - start
    expect(duration).toBeLessThan(100) // Should validate within 100ms
  })

  test('should handle edge cases gracefully', () => {
    const edgeCases = ['', null, undefined, 123, {}]
    
    edgeCases.forEach(testCase => {
      expect(() => {
        validateJapaneseCompliance(testCase as any)
      }).not.toThrow()
    })
  })
})