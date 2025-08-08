/**
 * SalonX Cultural Compliance Test Suite - Error Messages Keigo
 * 
 * CRITICAL: All error messages MUST use polite keigo (申し訳ございません)
 * No casual language in customer-facing errors
 * 
 * Tests proper Japanese business etiquette in error scenarios
 */

import {
  getErrorMessage,
  getSuccessMessage,
  getLoadingMessage,
  getReceiptMessage,
  JAPANESE_TERMS,
  validateJapaneseCompliance,
  validateJapaneseComplianceDetailed
} from '../../../utils/culturalCompliance'

describe('Cultural Compliance - Error Messages Keigo', () => {
  
  describe('Error message politeness (Keigo) - MANDATORY', () => {
    
    it('should use 申し訳ございません in most error messages', () => {
      const errorTypesWithApology = [
        'network',
        'generic',
        'payment',
        'payment_failed',
        'receipt-generation',
        'receipt-email',
        'receipt-not-found',
        'pdf-generation',
        'email-delivery'
      ]
      
      errorTypesWithApology.forEach(errorType => {
        const message = getErrorMessage(errorType)
        expect(message).toContain('申し訳ございません')
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
      
      // Some messages use alternative polite forms
      expect(getErrorMessage('validation')).toBe('入力内容をご確認ください')
      expect(getErrorMessage('insufficient_payment')).toBe('お支払い金額が不足しております')
      expect(getErrorMessage('invalid-email')).toBe('メールアドレスの形式が正しくありません')
    })

    it('should NEVER use casual apology terms', () => {
      const errorMessages = Object.values({
        network: JAPANESE_TERMS.networkError,
        validation: JAPANESE_TERMS.validationError,
        generic: JAPANESE_TERMS.genericError,
        payment: JAPANESE_TERMS.paymentError,
        insufficientPayment: JAPANESE_TERMS.insufficientPaymentError
      })
      
      errorMessages.forEach(message => {
        // Must NOT contain casual apologies
        expect(message).not.toContain('すみません')
        expect(message).not.toContain('ごめん')
        expect(message).not.toContain('Sorry')
        
        // Should use proper keigo
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })

    it('should maintain keigo consistency across error types', () => {
      const apologeticErrorMessages = [
        JAPANESE_TERMS.genericError,
        JAPANESE_TERMS.networkError, 
        JAPANESE_TERMS.paymentError,
        JAPANESE_TERMS.receiptGenerationError,
        JAPANESE_TERMS.receiptEmailError,
        JAPANESE_TERMS.receiptNotFoundError,
        JAPANESE_TERMS.pdfGenerationError,
        JAPANESE_TERMS.emailDeliveryError
      ]
      
      apologeticErrorMessages.forEach(message => {
        expect(message).toContain('申し訳ございません')
        expect(validateJapaneseComplianceDetailed(message)).toEqual([])
      })
      
      // Alternative polite forms should also be compliant
      const alternativePoliteMessages = [
        JAPANESE_TERMS.validationError,
        JAPANESE_TERMS.insufficientPaymentError,
        JAPANESE_TERMS.invalidEmailError
      ]
      
      alternativePoliteMessages.forEach(message => {
        expect(validateJapaneseComplianceDetailed(message)).toEqual([])
      })
    })
  })

  describe('Specific error message validation', () => {
    
    it('should provide appropriate network error messages', () => {
      const networkError = getErrorMessage('network')
      
      expect(networkError).toBe('申し訳ございません、接続エラーが発生しました')
      expect(networkError).toContain('接続エラー')
      expect(validateJapaneseCompliance(networkError)).toBe(true)
    })

    it('should provide appropriate validation error messages', () => {
      const validationError = getErrorMessage('validation')
      
      expect(validationError).toBe('入力内容をご確認ください')
      expect(validationError).toContain('ご確認ください')
      expect(validateJapaneseCompliance(validationError)).toBe(true)
    })

    it('should provide appropriate payment error messages', () => {
      const paymentError = getErrorMessage('payment')
      const paymentFailedError = getErrorMessage('payment_failed')
      const insufficientPaymentError = getErrorMessage('insufficient_payment')
      
      expect(paymentError).toContain('申し訳ございません')
      expect(paymentError).toContain('お支払い')
      
      expect(paymentFailedError).toContain('申し訳ございません')
      
      expect(insufficientPaymentError).toBe('お支払い金額が不足しております')
      expect(insufficientPaymentError).toContain('お支払い')
    })

    it('should provide appropriate receipt error messages', () => {
      const receiptGenerationError = getErrorMessage('receipt-generation')
      const receiptEmailError = getErrorMessage('receipt-email') 
      const receiptNotFoundError = getErrorMessage('receipt-not-found')
      
      expect(receiptGenerationError).toBe(JAPANESE_TERMS.receiptGenerationError)
      expect(receiptEmailError).toBe(JAPANESE_TERMS.receiptEmailError)
      expect(receiptNotFoundError).toBe(JAPANESE_TERMS.receiptNotFoundError)
      
      const messages = [receiptGenerationError, receiptEmailError, receiptNotFoundError].filter(Boolean)
      messages.forEach(message => {
        expect(message).toContain('申し訳ございません')
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })

    it('should provide appropriate email and PDF error messages', () => {
      const invalidEmailError = getErrorMessage('invalid-email')
      const pdfGenerationError = getErrorMessage('pdf-generation')
      const emailDeliveryError = getErrorMessage('email-delivery')
      
      expect(invalidEmailError).toBe(JAPANESE_TERMS.invalidEmailError)
      expect(pdfGenerationError).toBe(JAPANESE_TERMS.pdfGenerationError)
      expect(emailDeliveryError).toBe(JAPANESE_TERMS.emailDeliveryError)
      
      const apologeticMessages = [pdfGenerationError, emailDeliveryError].filter(Boolean)
      apologeticMessages.forEach(message => {
        expect(message).toContain('申し訳ございません')
      })
    })

    it('should handle unknown error types gracefully', () => {
      const unknownError1 = getErrorMessage('unknown_error_type')
      const unknownError2 = getErrorMessage('')
      const unknownError3 = getErrorMessage()
      
      const messages = [unknownError1, unknownError2, unknownError3].filter(Boolean)
      messages.forEach(message => {
        expect(message).toBe(JAPANESE_TERMS.genericError)
        expect(message).toContain('申し訳ございません')
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })
  })

  describe('Success message politeness', () => {
    
    it('should use appropriate polite forms for success messages', () => {
      const successTypes = [
        'save',
        'update',
        'delete',
        'receipt-generated',
        'receipt-email-sent',
        'pdf-ready'
      ]
      
      successTypes.forEach(successType => {
        const message = getSuccessMessage(successType)
        expect(validateJapaneseCompliance(message)).toBe(true)
        
        // Success messages should be polite but not overly apologetic
        expect(message).not.toContain('申し訳ございません')
      })
    })

    it('should provide specific success messages', () => {
      expect(getSuccessMessage('save')).toBe('保存しました')
      expect(getSuccessMessage('update')).toBe('更新しました')
      expect(getSuccessMessage('delete')).toBe('削除しました')
      expect(getSuccessMessage('receipt-generated')).toBe('領収書を作成しました')
      expect(getSuccessMessage('receipt-email-sent')).toBe('領収書をメール送信しました')
      expect(getSuccessMessage('pdf-ready')).toBe('PDF領収書の準備ができました')
    })

    it('should handle unknown success types gracefully', () => {
      const unknownSuccess = getSuccessMessage('unknown_success_type')
      expect(unknownSuccess).toBe(JAPANESE_TERMS.saveSuccess)
      expect(validateJapaneseCompliance(unknownSuccess)).toBe(true)
    })
  })

  describe('Loading message politeness', () => {
    
    it('should provide polite loading messages', () => {
      const defaultLoading = getLoadingMessage()
      expect(defaultLoading).toBe('読み込み中...')
      expect(validateJapaneseCompliance(defaultLoading)).toBe(true)
    })

    it('should provide contextual polite loading messages', () => {
      const contextualMessages = [
        { context: 'appointments', expected: '予約情報を読み込み中...' },
        { context: 'customers', expected: 'お客様情報を読み込み中...' },
        { context: 'payments', expected: 'お支払い情報を読み込み中...' },
        { context: 'reports', expected: 'レポートを作成中...' }
      ]
      
      contextualMessages.forEach(({ context, expected }) => {
        const message = getLoadingMessage(context)
        expect(message).toBe(expected)
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })

    it('should handle unknown loading contexts gracefully', () => {
      const unknownContext = getLoadingMessage('unknown_context')
      expect(unknownContext).toBe(JAPANESE_TERMS.loading)
      expect(validateJapaneseCompliance(unknownContext)).toBe(true)
    })

    it('should ensure all loading messages use proper terminology', () => {
      const loadingMessage = getLoadingMessage('customers')
      expect(loadingMessage).toContain('お客様')
      expect(loadingMessage).not.toContain('customer')
      expect(loadingMessage).not.toContain('client')
      expect(loadingMessage).not.toContain('顧客')
    })
  })

  describe('Receipt message politeness', () => {
    
    it('should provide polite receipt success messages', () => {
      const successfulReceiptMessages = [
        { context: 'generation' as const, message: getReceiptMessage('generation', true) },
        { context: 'email' as const, message: getReceiptMessage('email', true) },
        { context: 'download' as const, message: getReceiptMessage('download', true) }
      ]
      
      successfulReceiptMessages.forEach(({ context, message }) => {
        expect(validateJapaneseCompliance(message)).toBe(true)
        expect(message).not.toContain('申し訳ございません') // Success shouldn't apologize
        
        switch (context) {
          case 'generation':
            expect(message).toBe('領収書を作成しました')
            break
          case 'email':
            expect(message).toBe('領収書をメール送信しました')
            break
          case 'download':
            expect(message).toBe('PDF領収書の準備ができました')
            break
        }
      })
    })

    it('should provide polite receipt error messages', () => {
      const errorReceiptMessages = [
        { context: 'generation' as const, message: getReceiptMessage('generation', false) },
        { context: 'email' as const, message: getReceiptMessage('email', false) },
        { context: 'download' as const, message: getReceiptMessage('download', false) }
      ]
      
      errorReceiptMessages.forEach(({ context, message }) => {
        expect(validateJapaneseCompliance(message)).toBe(true)
        expect(message).toContain('申し訳ございません') // Errors should apologize
        
        switch (context) {
          case 'generation':
            expect(message).toBe('申し訳ございません、領収書の作成に失敗しました')
            break
          case 'email':
            expect(message).toBe('申し訳ございません、メール送信に失敗しました')
            break
          case 'download':
            expect(message).toBe('申し訳ございません、PDF作成に失敗しました')
            break
        }
      })
    })

    it('should handle custom receipt error messages', () => {
      const customErrorMessage = 'カスタムエラーメッセージ'
      
      const generationError = getReceiptMessage('generation', false, customErrorMessage)
      const emailError = getReceiptMessage('email', false, customErrorMessage)
      const downloadError = getReceiptMessage('download', false, customErrorMessage)
      
      expect(generationError).toBe(customErrorMessage)
      expect(emailError).toBe(customErrorMessage)
      expect(downloadError).toBe(customErrorMessage)
    })
  })

  describe('UI state message consistency', () => {
    
    it('should maintain politeness across all UI states', () => {
      const uiStateMessages = [
        JAPANESE_TERMS.pleaseWait, // お待ちください
        JAPANESE_TERMS.loading, // 読み込み中...
        JAPANESE_TERMS.processing, // 処理中...
        JAPANESE_TERMS.saving, // 保存中...
        JAPANESE_TERMS.success, // 完了しました
        JAPANESE_TERMS.thankYou // ありがとうございます
      ]
      
      uiStateMessages.forEach(message => {
        expect(validateJapaneseCompliance(message)).toBe(true)
        expect(validateJapaneseComplianceDetailed(message)).toEqual([])
      })
    })

    it('should never use casual expressions in UI states', () => {
      const uiStateMessages = [
        JAPANESE_TERMS.pleaseWait,
        JAPANESE_TERMS.loading,
        JAPANESE_TERMS.processing,
        JAPANESE_TERMS.saving
      ]
      
      uiStateMessages.forEach(message => {
        // Should not contain casual expressions
        expect(message).not.toContain('ちょっと')
        expect(message).not.toContain('すみません')
        expect(message).not.toContain('ありがとう。') // Period indicates casual
      })
    })
  })

  describe('Customer greeting politeness', () => {
    
    it('should use appropriate customer greeting', () => {
      const welcome = JAPANESE_TERMS.welcome
      expect(welcome).toBe('いらっしゃいませ')
      expect(validateJapaneseCompliance(welcome)).toBe(true)
    })

    it('should use appropriate gratitude expression', () => {
      const thankYou = JAPANESE_TERMS.thankYou
      expect(thankYou).toBe('ありがとうございます')
      expect(validateJapaneseCompliance(thankYou)).toBe(true)
      
      // Should not be casual form
      expect(thankYou).not.toBe('ありがとう')
    })

    it('should use appropriate polite waiting request', () => {
      const pleaseWait = JAPANESE_TERMS.pleaseWait
      expect(pleaseWait).toBe('お待ちください')
      expect(validateJapaneseCompliance(pleaseWait)).toBe(true)
      
      // Should not be casual form
      expect(pleaseWait).not.toContain('ちょっと待って')
    })
  })

  describe('Error escalation politeness', () => {
    
    it('should maintain politeness even in severe errors', () => {
      const severeErrors = [
        'network',
        'payment', 
        'receipt-generation',
        'pdf-generation',
        'email-delivery'
      ]
      
      severeErrors.forEach(errorType => {
        const message = getErrorMessage(errorType)
        
        // Even severe errors should be polite
        expect(message).toContain('申し訳ございません')
        expect(validateJapaneseCompliance(message)).toBe(true)
        
        // Should not contain harsh English language
        expect(message).not.toContain('error')
        expect(message).not.toContain('ERROR')
        expect(message).not.toContain('FAIL')
      })
    })

    it('should provide helpful context while remaining polite', () => {
      const contextualErrors = [
        { type: 'validation', context: '入力内容' },
        { type: 'network', context: '接続' },
        { type: 'payment', context: 'お支払い' },
        { type: 'insufficient_payment', context: 'お支払い金額' }
      ]
      
      contextualErrors.forEach(({ type, context }) => {
        const message = getErrorMessage(type)
        expect(message).toContain(context)
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })
  })

  describe('Multi-scenario error handling', () => {
    
    it('should handle chained error scenarios with consistent politeness', () => {
      const chainedScenarios = [
        ['network', 'generic'],
        ['payment', 'receipt-generation'],
        ['validation', 'save'],
        ['receipt-email', 'pdf-generation']
      ]
      
      chainedScenarios.forEach(([firstError, secondError]) => {
        const firstMessage = getErrorMessage(firstError)
        const secondMessage = getErrorMessage(secondError)
        
        expect(validateJapaneseCompliance(firstMessage)).toBe(true)
        expect(validateJapaneseCompliance(secondMessage)).toBe(true)
        
        // Both should maintain politeness standards
        if (firstError !== 'validation') {
          expect(firstMessage).toContain('申し訳ございません')
        }
        if (secondError !== 'validation') {
          expect(secondMessage).toContain('申し訳ございません')
        }
      })
    })

    it('should handle rapid error succession gracefully', () => {
      const rapidErrors = ['network', 'payment', 'generic', 'receipt-generation']
      
      rapidErrors.forEach(errorType => {
        const message = getErrorMessage(errorType)
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })
  })

  describe('Customer-facing vs internal message consistency', () => {
    
    it('should maintain same politeness for customer-facing messages', () => {
      const customerFacingErrors = [
        'payment',
        'insufficient_payment',
        'receipt-generation',
        'receipt-email',
        'invalid-email'
      ]
      
      customerFacingErrors.forEach(errorType => {
        const message = getErrorMessage(errorType)
        
        // All customer-facing messages must be maximally polite
        expect(validateJapaneseCompliance(message)).toBe(true)
        
        // Should use keigo appropriate for customer interaction
        if (errorType !== 'insufficient_payment' && errorType !== 'invalid-email') {
          expect(message).toContain('申し訳ございません')
        }
      })
    })

    it('should ensure internal consistency across message types', () => {
      const messageTypes = [
        { type: 'error', getter: getErrorMessage, param: 'generic' },
        { type: 'success', getter: getSuccessMessage, param: 'save' },
        { type: 'loading', getter: getLoadingMessage, param: 'customers' }
      ]
      
      messageTypes.forEach(({ type, getter, param }) => {
        const message = getter(param)
        expect(validateJapaneseCompliance(message)).toBe(true)
        
        // All messages should maintain cultural compliance
        if (param === 'customers') {
          expect(message).toContain('お客様')
        }
      })
    })
  })

  describe('Performance under error conditions', () => {
    
    it('should generate error messages efficiently under load', () => {
      const startTime = Date.now()
      
      // Simulate high error rate scenario
      for (let i = 0; i < 1000; i++) {
        getErrorMessage('generic')
        getErrorMessage('network') 
        getErrorMessage('payment')
      }
      
      const endTime = Date.now()
      const duration = endTime - startTime
      
      // Should complete 3000 error message generations quickly
      expect(duration).toBeLessThan(500) // Less than 500ms
    })

    it('should validate compliance efficiently during error states', () => {
      const errorMessages = [
        'generic', 'network', 'payment', 'validation',
        'receipt-generation', 'receipt-email', 'pdf-generation'
      ].map(type => getErrorMessage(type))
      
      const startTime = Date.now()
      
      errorMessages.forEach(message => {
        validateJapaneseCompliance(message)
        validateJapaneseComplianceDetailed(message)
      })
      
      const endTime = Date.now()
      const duration = endTime - startTime
      
      // Should validate all error messages quickly
      expect(duration).toBeLessThan(100) // Less than 100ms
    })
  })
})