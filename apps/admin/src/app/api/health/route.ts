/**
 * Health Check API - SalonX Admin Portal
 * 
 * Critical monitoring endpoint that provides:
 * - Application health status
 * - Database connectivity checks
 * - Environment validation status
 * - Service dependencies health
 * - Japanese error messages
 * - Security-conscious information disclosure
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { validateEnvironmentVariables, getEnvironmentInfo } from '@/lib/environment-validation'
interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: string
  version: string
  environment: string
  checks: {
    database: {
      status: 'healthy' | 'unhealthy'
      responseTime?: number
      error?: string
    }
    environment: {
      status: 'healthy' | 'degraded' | 'unhealthy'
      missingVariables?: string[]
      warnings?: string[]
    }
    supabase: {
      status: 'healthy' | 'unhealthy'
      configured: boolean
      error?: string
    }
  }
  uptime: number
  culturalCompliance: {
    locale: string
    timezone: string
    terms: string
  }
}

// Track application start time for uptime calculation
const startTime = Date.now()

/**
 * Perform database health check
 */
async function _checkDatabaseHealth(): Promise<HealthCheckResponse['checks']['database']> {
  try {
    const supabase = createClient()
    const startTime = performance.now()
    
    // Simple health check query - just check if we can connect
    const { error: error } = await supabase
      .from('user_profiles')
      .select('id')
      .limit(1)
    
    const responseTime = Math.round(performance.now() - startTime)
    
    if (error) {
      // Don't expose sensitive database errors in production
      const isProduction = process.env.NODE_ENV === 'production'
      return {
        status: 'unhealthy',
        responseTime,
        error: isProduction ? 'データベース接続エラー' : error.message
      }
    }
    
    return {
      status: 'healthy',
      responseTime
    }
  } catch (error) {
    return {
      status: 'unhealthy',
      error: 'データベースヘルスチェックに失敗しました'
    }
  }
}

/**
 * Perform environment validation health check
 */
function _checkEnvironmentHealth(): HealthCheckResponse['checks']['environment'] {
  try {
    const validation = validateEnvironmentVariables()
    
    if (!validation.isValid) {
      return {
        status: 'unhealthy',
        missingVariables: validation.missingRequired,
        warnings: validation.warnings
      }
    }
    
    if (validation.warnings.length > 0) {
      return {
        status: 'degraded',
        warnings: validation.warnings
      }
    }
    
    return {
      status: 'healthy'
    }
  } catch (error) {
    return {
      status: 'unhealthy',
      missingVariables: ['環境変数の検証に失敗しました']
    }
  }
}

/**
 * Check Supabase configuration health
 */
function _checkSupabaseHealth(): HealthCheckResponse['checks']['supabase'] {
  try {
    const envInfo = getEnvironmentInfo()
    
    if (!envInfo.supabaseConfigured) {
      return {
        status: 'unhealthy',
        configured: false,
        error: 'Supabase設定が不完全です'
      }
    }
    
    return {
      status: 'healthy',
      configured: true
    }
  } catch (error) {
    return {
      status: 'unhealthy',
      configured: false,
      error: 'Supabase設定の確認に失敗しました'
    }
  }
}

/**
 * Main health check endpoint
 */
export async function _GET(request: NextRequest) {
  try {
    const startTime = performance.now()
    
    // Run all health checks in parallel for better performance
    const [databaseCheck, environmentCheck, supabaseCheck] = await Promise.all([
      checkDatabaseHealth(),
      Promise.resolve(checkEnvironmentHealth()),
      Promise.resolve(checkSupabaseHealth())
    ])
    
    // Determine overall health status
    let overallStatus: 'healthy' | 'degraded' | 'unhealthy' = 'healthy'
    if (
      databaseCheck.status === 'unhealthy' ||
      environmentCheck.status === 'unhealthy' ||
      supabaseCheck.status === 'unhealthy'
    ) {
      overallStatus = 'unhealthy'
    } else if (
      environmentCheck.status === 'degraded'
    ) {
      overallStatus = 'degraded'
    }
    
    const response: HealthCheckResponse = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'unknown',
      checks: {
        database: databaseCheck,
        environment: environmentCheck,
        supabase: supabaseCheck
      },
      uptime: Math.round((Date.now() - startTime) / 1000), // uptime in seconds
      culturalCompliance: {
        locale: process.env.NEXT_PUBLIC_JAPANESE_LOCALE || 'ja-JP',
        timezone: process.env.NEXT_PUBLIC_TIMEZONE || 'Asia/Tokyo',
        terms: 'お客様対応完全準拠'
      }
    }
    
    // Set appropriate HTTP status code based on health
    const httpStatus = overallStatus === 'healthy' ? 200 : 
                      overallStatus === 'degraded' ? 200 : 503
    // Set cache headers - short cache for health checks
    const headers = new Headers()
    headers.set('Content-Type', 'application/json')
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate')
    headers.set('X-Health-Status', overallStatus)
    headers.set('X-Response-Time', `${Math.round(performance.now() - startTime)}ms`)
    return NextResponse.json(response, { 
      status: httpStatus,
      headers 
    })
    
  } catch (error) {
    logger.error('[SalonX] Health check error:', _error)
    const errorResponse: HealthCheckResponse = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'unknown',
      checks: {
        database: {
          status: 'unhealthy',
          error: 'ヘルスチェック中にエラーが発生しました'
        },
        environment: {
          status: 'unhealthy',
          missingVariables: ['ヘルスチェックエラー']
        },
        supabase: {
          status: 'unhealthy',
          configured: false,
          error: 'ヘルスチェックエラー'
        }
      },
      uptime: Math.round((Date.now() - startTime) / 1000),
      culturalCompliance: {
        locale: 'ja-JP',
        timezone: 'Asia/Tokyo',
        terms: 'エラー状態'
      }
    }
    
    return NextResponse.json(errorResponse, { status: 503 })
  }
}

/**
 * HEAD request for simple alive check
 */
export async function _HEAD(request: NextRequest) {
  const headers = new Headers()
  headers.set('X-Health-Status', 'alive')
  headers.set('X-Timestamp', new Date().toISOString())
  headers.set('X-Uptime', Math.round((Date.now() - startTime) / 1000).toString())
  return new NextResponse(null, { status: 200, headers })
}

/**
 * Block other HTTP methods
 */
export async function _POST(request: NextRequest) {
  return NextResponse.json(
    { error: 'メソッドが許可されていません' },
    { status: 405 }
  )
}

export async function _PUT(request: NextRequest) {
  return NextResponse.json(
    { error: 'メソッドが許可されていません' },
    { status: 405 }
  )
}

export async function _DELETE(request: NextRequest) {
  return NextResponse.json(
    { error: 'メソッドが許可されていません' },
    { status: 405 }
  )
}