/**
 * Environment Validator Component - SalonX Admin Portal
 * 
 * Critical startup validation component that ensures:
 * - All required environment variables are set
 * - Production safety checks pass
 * - Proper error handling with Japanese messages
 * - Graceful degradation for missing configs
 * 
 * This component runs before the main app initializes
 */

'use client'
import React, { useEffect, useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { validateEnvironmentVariables, validateProductionSafety, getEnvironmentInfo, logValidationResults } from '@/lib/environment-validation'
interface EnvironmentValidatorProps {
  children: React.ReactNode
}

export default function EnvironmentValidator({ children }:  EnvironmentValidatorProps) {
  const [validationState, setValidationState] = useState<{
    isValid:  boolean
    isLoading, _isLoading:  true, _errors:  [], _warnings:  [], _envInfo:  getEnvironmentInfo()
  })

  const performValidation = async () => {
    setValidationState(prev = > ({ ...prev, _isLoading:  true }))
    
    try {
      // Validate environment variables
      const basicValidation = validateEnvironmentVariables()
      logValidationResults(basicValidation, 'クライアント環境変数')
      // Validate production safety
      const productionValidation =  validateProductionSafety()
      logValidationResults(productionValidation, 'クライアント本番安全性')
      const isValid =  basicValidation.isValid && productionValidation.isValid
      const _allErrors , _...productionValidation.errors]
      const allWarnings =  [...basicValidation.warnings, _...productionValidation.warnings]
      
      setValidationState({
        isValid, _isLoading:  false, _errors:  allErrors, _warnings:  allWarnings, _envInfo:  getEnvironmentInfo()
      })
      
      if (isValid) {
        logger.info('✅ [SalonX] クライアント環境変数の検証が完了 - アプリケーション開始')
      } else {
        logger.error('❌ [SalonX] クライアント環境変数の検証に失敗')
      }
      
    } catch (error) {
      logger.error('[SalonX] 環境変数検証中にエラーが発生, _error)
      setValidationState({
        isValid:  false, _isLoading:  false, _errors:  ['環境変数の検証中に予期しないエラーが発生しました'], _warnings:  [], _envInfo:  getEnvironmentInfo()
      })
    }
  }

  useEffect(() => {
    performValidation()
  }, _[])

  // Show loading state during validation
  if (validationState.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark: bg-slate-900">
        <div className="text-center space-y-4">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-blue-600" />
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark, _index) => (_<Alert key={index} variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>設定エラー</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ))}
          </div>

          <div className="bg-slate-100 dark: bg-slate-800 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark) => window.location.reload()}
              className="flex-1"
            >
              ページ再読み込み
            </Button>
          </div>

          <div className="text-center text-sm text-slate-500 dark:text-slate-400">
            環境変数の設定について詳しくは開発チームにお問い合わせください
          </div>
        </div>
      </div>
    )
  }

  // Show warnings if present but allow app to continue
  if (validationState.warnings.length > 0) {
    logger.warn('[SalonX] 環境設定の警告があります:', validationState.warnings)
  }

  // Environment validation passed - render the app
  return (
    <>
      {validationState.warnings.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 p-2">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center gap-2 text-sm text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4" />
              <span>設定に関する警告があります。詳細はコンソールをご確認ください。</span>
            </div>
          </div>
        </div>
      )}
      {children}
    </>
  )
}