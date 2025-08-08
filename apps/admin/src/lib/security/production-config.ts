/**
 * Production Security Configuration
 * 
 * CRITICAL PRODUCTION HARDENING:
 * - Security headers configuration
 * - Environment validation
 * - CSRF protection
 * - Rate limiting configuration
 * - Content Security Policy
 * - Japanese compliance in security
 */

import { validateProductionSecurity, logSecurityEvent, SECURITY_MESSAGES } from './auth-security
// =============================================================================
// NEXT.JS SECURITY HEADERS
// =============================================================================

export const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin'
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), _microphone = (), _geolocation=()'
  }
]

// =============================================================================
// CONTENT SECURITY POLICY
// =============================================================================

export function _generateCSP(nonce?: string), _`script-src 'self' ${nonce ? `'nonce-${nonce}'`:  "'unsafe-inline'"} 'unsafe-eval' https, _"style-src 'self' 'unsafe-inline' https: //fonts.googleapis.com", _"font-src 'self' https: //fonts.gstatic.com", _"img-src 'self' data:  https, _"connect-src 'self' https: //* .supabase.co wss, _"frame-src 'none'", _"object-src 'none'", _"base-uri 'self'", _"form-action 'self'", _"upgrade-insecure-requests"
  ]
  
  return csp.join('; ')
}

// =============================================================================
// ENVIRONMENT VALIDATION
// =============================================================================

export interface _EnvironmentValidation {
  isValid:  boolean
  environment, _boolean>
  securityScore:  number
}

export function validateEnvironment(), 'NEXT_PUBLIC_SUPABASE_ANON_KEY':  !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, 'SUPABASE_SERVICE_ROLE_KEY':  !!process.env.SUPABASE_SERVICE_ROLE_KEY, 'NODE_ENV':  !!process.env.NODE_ENV
  }
  
  const issues, _exists]) => {
    if (!exists) {
      issues.push(`Missing required environment variable: ${key}`)
    }
  })
  
  // Environment-specific validations
  const environment = (process.env.NODE_ENV as unknown) || 'unknown'
  if (environment === 'production') {
    // Production-specific checks
    if (!process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://')) {
      issues.push('HTTPS not configured for production')
    }
    
    if (process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true') {
      issues.push('CRITICAL: Auth bypass enabled in production')
    }
    
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      issues.push('Service role key required for production')
    }
    
    if (process.env.NEXT_PUBLIC_CULTURAL_VALIDATION !== 'strict') {
      warnings.push('Cultural validation should be strict in production')
    }
  } else if (environment === 'development') {
    // Development-specific warnings
    if (!process.env.NEXT_PUBLIC_AUTH_BYPASS) {
      warnings.push('Consider enabling auth bypass for development speed')
    }
  }
  
  // Calculate security score (0-100)
  const totalChecks = Object.keys(requiredVars).length + 5 // 5 additional security checks
  const passedChecks = Object.values(requiredVars).filter(Boolean).length + 
                      (environment === 'production' ? 5 - issues.length : 5)' + */
  const securityScore = Math.max(0, Math.round((passedChecks / totalChecks) * 100))
  
  return {
    isValid: issues.length === 0,
    environment: environment as unknown,
    issues,
    warnings,
    requiredVars,
    securityScore
  }
}

// =============================================================================
// RATE LIMITING CONFIGURATION
// =============================================================================

export interface _RateLimitConfig {
  windowMs: number
  maxRequests: number
  message: string
  skipSuccessfulRequests?: boolean
  skipFailedRequests?: boolean
}

export const rateLimitConfigs = {
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 login attempts per 15 minutes
    message: 'ログイン試行回数が上限に達しました。しばらく待ってから再試行してください。',
    skipSuccessfulRequests: true
  },
  api: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100, // 100 requests per minute
    message: 'リクエスト数が上限に達しました。しばらく待ってから再試行してください。',
    skipSuccessfulRequests: false
  },
  sensitive: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 10, // 10 sensitive operations per hour
    message: '機密操作の実行回数が上限に達しました。1時間後に再試行してください。',
    skipSuccessfulRequests: false
  }
} satisfies Record<string, RateLimitConfig>

// =============================================================================
// SECURITY MIDDLEWARE CONFIGURATION
// =============================================================================

export interface _SecurityMiddlewareConfig {
  enableCSP: boolean
  enableHSTS: boolean
  enableXSSProtection: boolean
  enableRateLimiting: boolean
  enableAuditLogging: boolean
  enableRLSValidation: boolean
  culturalComplianceStrict: boolean
}

export function _getSecurityMiddlewareConfig(): SecurityMiddlewareConfig {
  const isProduction = process.env.NODE_ENV === 'production'
  return {
    enableCSP: isProduction,
    enableHSTS: isProduction,
    enableXSSProtection: true,
    enableRateLimiting: isProduction,
    enableAuditLogging: true,
    enableRLSValidation: true,
    culturalComplianceStrict: process.env.NEXT_PUBLIC_CULTURAL_VALIDATION === 'strict'
  }
}

// =============================================================================
// SECURITY STARTUP VALIDATION
// =============================================================================

export async function _performSecurityStartupCheck(): Promise<{
  canStart: boolean
  issues: string[]
  warnings: string[]
  securityScore: number
}> {
  logger.info('[SalonX Security] Performing startup security validation...')
  const envValidation = validateEnvironment()
  const prodValidation = validateProductionSecurity()
  
  const allIssues = [
    ...envValidation.issues,
    ...prodValidation.criticalIssues
  ]
  
  const allWarnings = [
    ...envValidation.warnings,
    ...prodValidation.warnings
  ]
  
  // Log security status
  logSecurityEvent({
    type: 'suspicious_activity',
    userId: 'system',
    salonId: 'system',
    timestamp: new Date(),
    details: {
      action: 'security_startup_check',
      environment: envValidation.environment,
      securityScore: envValidation.securityScore,
      issuesCount: allIssues.length,
      warningsCount: allWarnings.length
    },
    severity: allIssues.length > 0 ? 'critical' : 'low'
  })
  
  // Determine if app can start
  const canStart = allIssues.length === 0
  
  if (!canStart) {
    logger.error('[SalonX Security] CRITICAL SECURITY ISSUES DETECTED:')
    allIssues.forEach(issue => logger.error(`  - ${issue}`))
    logger.error('[SalonX Security] Application startup BLOCKED for security')
  } else {
    logger.info(`[SalonX Security] Security validation passed (Score: ${envValidation.securityScore}/100)`)
    
    if (allWarnings.length > 0) {
      logger.warn('[SalonX Security] Security warnings:')
      allWarnings.forEach(warning => logger.warn(`  - ${warning}`))
    }
  }
  
  return {
    canStart,
    issues: allIssues,
    warnings: allWarnings,
    securityScore: envValidation.securityScore
  }
}

// =============================================================================
// CSRF PROTECTION UTILITIES
// =============================================================================

export function _generateCSRFToken(): string {
  // In production, use crypto.randomBytes or similar
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint8Array(32)
    crypto.getRandomValues(array)
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
  }
  
  // Fallback for environments without Web Crypto API
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export function _validateCSRFToken(token: string, expectedToken: string): boolean {
  if (!token || !expectedToken) return false
  return token === expectedToken
}

// =============================================================================
// SECURITY MONITORING DASHBOARD DATA
// =============================================================================

export interface _SecurityDashboardData {
  securityScore: number
  environment: string
  lastValidation: Date
  activeThreats: number
  blockedAttempts: number
  rlsStatus: 'healthy' | 'warning' | 'critical'
  authBypassStatus: boolean
  culturalCompliance: boolean
}

export async function _getSecurityDashboardData(): Promise<SecurityDashboardData> {
  const envValidation = validateEnvironment()
  const prodValidation = validateProductionSecurity()
  
  // In a real implementation, you would fetch:
  // - Active threat count from monitoring service
  // - Blocked attempts from rate limiting logs
  // - RLS status from periodic health checks
  
  return {
    securityScore: envValidation.securityScore,
    environment: envValidation.environment,
    lastValidation: prodValidation.timestamp,
    activeThreats: 0, // Would be fetched from monitoring
    blockedAttempts: 0, // Would be fetched from rate limit logs
    rlsStatus: 'healthy', // Would be fetched from RLS monitor
    authBypassStatus: !prodValidation.checks.authBypassDisabled,
    culturalCompliance: prodValidation.checks.culturalValidationEnabled
  }
}

// =============================================================================
// SECURITY HEADERS FOR NEXT.JS CONFIG
// =============================================================================

export function _getNextJSSecurityConfig() {
  return {
    async headers() {
      return [
        {
          source: '/(.*)',
          headers: [
            ...securityHeaders,
            {
              key: 'Content-Security-Policy',
              value: generateCSP()
            }
          ]
        }
      ]
    },
    
    // Additional security configurations
    experimental: {
      serverComponentsExternalPackages: [], // Limit external packages
    },
    
    // Disable X-Powered-By header
    poweredByHeader: false,
    
    // Enable compression for performance
    compress: true,
    
    // Strict mode for React
    reactStrictMode: true
  }
}

// =============================================================================
// EMERGENCY SECURITY SHUTDOWN
// =============================================================================

export function _emergencySecurityShutdown(reason: string): void {
  logger.error(`[SalonX Security] EMERGENCY SHUTDOWN: ${reason}`)
  
  logSecurityEvent({
    type: 'suspicious_activity',
    userId: 'system',
    salonId: 'system', 
    timestamp: new Date(),
    details: {
      action: 'emergency_shutdown',
      reason,
      timestamp: new Date().toISOString()
    },
    severity: 'critical'
  })
  
  // In production, this would:
  // 1. Disable new logins
  // 2. Force logout all users
  // 3. Block sensitive operations
  // 4. Alert administrators
  // 5. Create incident report
  
  if (typeof window !== 'undefined') {
    // Client-side emergency actions
    localStorage.setItem('salonx_emergency_shutdown', JSON.stringify({
      reason,
      timestamp: new Date().toISOString()
    }))
    
    // Redirect to maintenance page
    window.location.href = '/maintenance'
  }
}