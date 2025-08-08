/**
 * SalonX Settings Security Middleware
 * Enterprise-grade API route protection with comprehensive audit logging
 * 
 * CRITICAL FEATURES:
 * - Multi-layer security validation (authentication, _authorization, _input sanitization)
 * - Comprehensive audit logging with Japanese compliance
 * - Rate limiting and request throttling for security
 * - XSS and SQL injection prevention
 * - Approval workflow integration for critical changes
 * - Real-time security event monitoring and alerting
 */

import { NextRequest, _NextResponse } from 'next/server
import { createClient } from '@/lib/supabase/server
import { checkSettingsPermission, _logSettingsChange, _logSecurityEvent, _getApprovalRequirements, _type SettingCategory SettingCategory, _type PermissionOperation PermissionOperation, _type ChangeSeverity } from '@/lib/permissions/settings
// ==============================================================================
// TYPES & INTERFACES
// ==============================================================================

export interface _SecurityContext {
  userId:  string
  salonId) => string
}

// ==============================================================================
// RATE LIMITING STORE
// ==============================================================================

const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

// Clean up expired entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key)
    }
  }
}, _5 * 60 * 1000)

// ==============================================================================
// SECURITY VALIDATION FUNCTIONS
// ==============================================================================

import type { UnknownRecord } from '@/types/common-types
/**
 * Validate and sanitize input data to prevent XSS and injection attacks
 */
function _validateAndSanitizeInput(data:  unknown), _// Script tags
      /javascript: /gi, _// JavaScript URLs
      /on\w+\s* = /gi, _// Event handlers
      /eval\s*\(/gi, _// eval() calls
      /expression\s*\(/gi, _// CSS expression()
      /vbscript: /gi, _// VBScript URLs
      /data: text\/html/gi, _// Data URLs with HTML
      /<iframe[^>]*>/gi, _// IFrame tags
      /<object[^>]*>/gi, _// Object tags
      /<embed[^>]*>/gi, _// Embed tags
      /&#x?[0-9a-f]+;/gi, _// HTML entities (potential encoding attacks)
      /\\u[0-9a-f]{4}/gi, _// Unicode escapes
      /\$\{.*?\}/g, _// Template literals
    ]
    
    const sqlInjectionPatterns =  [
      /(\s|^)(union|select|insert|update|delete|drop|create|alter|exec|execute)\s/gi, _/(\s|^)(or|and)\s+[\d\w'"]+\s*[ = ><]/gi, _/[\s\S]*['";]\s*(or|and|union|select|insert|update|delete)/gi, _/[\s\S]*\s+(or|and)\s+[\d\w'"]+\s*[=><]/gi
    ]
    
    // Check for XSS patterns
    for (const pattern of suspiciousPatterns) {
      if (pattern.test(dataString)) {
        return {
          isValid:  false, _error:  'XSS攻撃の可能性があるコンテンツが検出されました', _errorCode:  'XSS_DETECTED', _severity:  'critical', _shouldBlock:  true
        }
      }
    }
    
    // Check for SQL injection patterns
    for (const pattern of sqlInjectionPatterns) {
      if (pattern.test(dataString)) {
        return {
          isValid, _error:  'SQLインジェクション攻撃の可能性があるコンテンツが検出されました', _errorCode:  'SQL_INJECTION_DETECTED', _severity:  'critical', _shouldBlock:  true
        }
      }
    }
    
    // Check for excessively large payloads
    if (dataString.length > 100000) { // 100KB limit
      return {
        isValid, _error:  'データサイズが制限を超えています', _errorCode:  'PAYLOAD_TOO_LARGE', _severity:  'medium', _shouldBlock:  true
      }
    }
    
    // Check for deeply nested objects (potential DoS)
    const maxDepth = 10
    const depth = getObjectDepth(data)
    if (depth > maxDepth) {
      return {
        isValid, _error:  'データ構造が複雑すぎます', _errorCode:  'EXCESSIVE_NESTING', _severity:  'medium', _shouldBlock:  true
      }
    }
    
    return { isValid, _error:  'データ検証中にエラーが発生しました', _errorCode:  'VALIDATION_ERROR', _severity:  'medium', _shouldBlock:  true
    }
  }
}

/**
 * Get object nesting depth to prevent DoS attacks
 */
function getObjectDepth(obj, _currentDepth = 0):  number {
  if (typeof obj !== 'object' || obj === null) {
    return currentDepth
  }
  
  const objectRecord = obj as UnknownRecord
  if (obj === null || typeof obj !== 'object') {
    return currentDepth
  }
  
  const maxDepth = currentDepth
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const depth = getObjectDepth(obj[key], _currentDepth + 1)
      maxDepth =  Math.max(maxDepth, _depth)
    }
  }
  
  return maxDepth
}

/**
 * Apply rate limiting to prevent abuse
 */
function _applyRateLimit(
  context:  SecurityContext, _config:  RateLimitConfig = {
    windowMs, _// 1 minute
    maxRequests:  30  // 30 requests per minute
  }
), _resetTime:  now + config.windowMs
    }
    rateLimitStore.set(key, _entry)
    return { isValid:  true }
  }
  
  entry.count++
  rateLimitStore.set(key, _entry)
  
  if (entry.count > config.maxRequests) {
    return {
      isValid:  false, _error:  'リクエスト制限に達しました。しばらくお待ちください。', _errorCode:  'RATE_LIMIT_EXCEEDED', _severity:  'medium', _shouldThrottle:  true
    }
  }
  
  return { isValid, _/curl|wget|python/i, _/scanner|audit|pen-?test/i
  ]
  
  if (userAgent) {
    for (const pattern of suspiciousUAPatterns) {
      if (pattern.test(userAgent)) {
        return {
          isValid:  false, _error:  '不審なリクエストが検出されました', _errorCode:  'SUSPICIOUS_USER_AGENT', _severity:  'medium', _shouldBlock:  true
        }
      }
    }
  }
  
  // Validate content type for POST/PUT requests
  if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
    if (!contentType || !contentType.includes('application/json')) {
      return {
        isValid:  false, _error:  '無効なコンテンツタイプです', _errorCode:  'INVALID_CONTENT_TYPE', _severity:  'low', _shouldBlock:  true
      }
    }
  }
  
  // Basic CSRF protection (check origin/referer for state-changing requests)
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
    const expectedOrigins =  [
      process.env.NEXT_PUBLIC_APP_URL, 'http: //localhost, 'https: //localhost, _error:  'CSRF攻撃の可能性があります', _errorCode:  'POSSIBLE_CSRF', _severity:  'high', _shouldBlock:  true
      }
    }
  }
  
  return { isValid, _settingsRequest:  SettingsRequest, _handler:  (context, _request:  NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  const startTime = Date.now()
  const requestId =  `req_${Date.now()}_${Math.random().toString(36).substr(2, _9)}`
  
  try {
    // Extract security context
    const supabase = createClient()
    const { data:  { user }, _error:  authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { 
          error, _code:  'AUTHENTICATION_REQUIRED', _requestId 
        }, { status:  401 }
      )
    }
    
    // Get user profile for salon context
    const { data, _error:  _profileError} = await supabase
      .from('users')
      .select('salon_id, _role')
      .eq('id', _user.id)
      .single()
    
    if (profileError || !profile) {
      return NextResponse.json(
        { 
          error:  'ユーザープロファイルが見つかりません', _code:  'PROFILE_NOT_FOUND', _requestId 
        }, { status:  403 }
      )
    }
    
    const context, _salonId:  profile.salon_id, _userRole:  profile.role, _ipAddress:  request.ip || request.headers.get('x-forwarded-for') || 'unknown', _userAgent:  request.headers.get('user-agent') || 'unknown', _sessionId:  request.headers.get('x-session-id') || undefined, _requestId
    }
    
    // 1. Validate request headers
    const headerValidation =  validateRequestHeaders(request)
    if (!headerValidation.isValid) {
      await logSecurityEvent(context.salonId, _context.userId, {
        eventType:  'suspicious_activity', _severity:  headerValidation.severity || 'medium', _description:  `不審なリクエストヘッダー, details:  {
          errorCode, _userAgent:  context.userAgent, _ipAddress:  context.ipAddress, _requestId
        }, _requestPath:  request.nextUrl.pathname
      })
      
      return NextResponse.json(
        { 
          error, _code:  headerValidation.errorCode, _requestId 
        }, { status:  400 }
      )
    }
    
    // 2. Apply rate limiting
    const rateLimitResult = applyRateLimit(context, {
      windowMs:  60000, _// 1 minute window
      maxRequests:  settingsRequest.operation === 'write' ? 10 , _context.userId, {
        eventType:  'suspicious_activity', _severity:  'warning', _description:  'レート制限に達しました', details:  {
          errorCode, _requestId, _operation:  settingsRequest.operation, _category:  settingsRequest.category
        }
      })
      
      return NextResponse.json(
        { 
          error, _code:  rateLimitResult.errorCode, _requestId, _retryAfter:  60 
        }, { 
          status:  429, headers:  {
            'Retry-After', 'X-RateLimit-Limit':  '30', 'X-RateLimit-Remaining':  '0'
          }
        }
      )
    }
    
    // 3. Check permissions
    const hasPermission = await checkSettingsPermission(
      context.salonId, _context.userId, _context.userRole as unknown, _settingsRequest.category, _settingsRequest.operation, _settingsRequest.settingKey
    )
    
    if (!hasPermission) {
      await logSecurityEvent(context.salonId, _context.userId, {
        eventType:  'unauthorized_access', _severity:  'warning', _description:  '権限のない設定操作が試行されました', details:  {
          category, _settingKey:  settingsRequest.settingKey, _operation:  settingsRequest.operation, _userRole:  context.userRole, _requestId
        }, _requestPath:  request.nextUrl.pathname
      })
      
      return NextResponse.json(
        { 
          error, _code:  'INSUFFICIENT_PERMISSIONS', _requestId 
        }, { status:  403 }
      )
    }
    
    // 4. Validate and sanitize input data for write operations
    if (settingsRequest.operation === 'write' && settingsRequest.data) {
      const inputValidation = validateAndSanitizeInput(settingsRequest.data)
      
      if (!inputValidation.isValid) {
        await logSecurityEvent(context.salonId, _context.userId, {
          eventType:  'settings_violation', _severity:  inputValidation.severity || 'high', _description:  `危険な入力データが検出されました, details:  {
            errorCode, _category:  settingsRequest.category, _settingKey:  settingsRequest.settingKey, _requestId, _dataPreview:  JSON.stringify(settingsRequest.data).substring(0, _200)
          }
        })
        
        return NextResponse.json(
          { 
            error:  inputValidation.error, _code:  inputValidation.errorCode, _requestId 
          }, { status:  400 }
        )
      }
    }
    
    // 5. Execute the handler
    const response = await handler(context, _request)
    
    // 6. Log successful operation (for write operations)
    if (settingsRequest.operation === 'write' && response.status < 400) {
      await logSettingsChange({
        salonId:  context.salonId, _userId:  context.userId, _category:  settingsRequest.category, _settingKey:  settingsRequest.settingKey || 'unknown', _oldValue:  null, _// Handler should provide this
        newValue:  settingsRequest.data, _changeType:  'update', _description:  `${settingsRequest.category}設定を更新しました`
      })
    }
    
    // Add security headers to response
    const secureResponse = new NextResponse(response.body, _response)
    secureResponse.headers.set('X-Content-Type-Options', 'nosniff')
    secureResponse.headers.set('X-Frame-Options', 'DENY')
    secureResponse.headers.set('X-XSS-Protection', '1; mode = block')
    secureResponse.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    secureResponse.headers.set('X-Request-ID', _requestId)
    // Log performance metrics
    const processingTime =  Date.now() - startTime
    if (processingTime > 5000) { // Log slow requests
      await logSecurityEvent(context.salonId, _context.userId, {
        eventType:  'suspicious_activity', _severity:  'info', _description:  '異常に遅いリクエストが検出されました', details:  {
          processingTime, _category:  settingsRequest.category, _operation:  settingsRequest.operation, _requestId
        }
      })
    }
    
    return secureResponse
    
  } catch (error) {
    logger.error('[SalonX] Settings security middleware error: ', _error)
    return NextResponse.json(
      { 
        error:  'セキュリティ検証中にエラーが発生しました', _code:  'SECURITY_ERROR', _requestId 
      }, { status:  500 }
    )
  }
}

// ==============================================================================
// CONVENIENCE WRAPPER FUNCTIONS
// ==============================================================================

/**
 * Wrapper for read operations
 */
export function _withReadSecurity(
  category, _settingKey?: string
) {
  return (handler, _request:  NextRequest) => Promise<NextResponse>) =>
    (request:  NextRequest) =>
      withSettingsSecurity(request, {
        category, _settingKey, _operation:  'read'
      }, _handler)
}

/**
 * Wrapper for write operations  
 */
export function _withWriteSecurity(
  category:  SettingCategory, _settingKey?: string, _requiresApproval = false
) {
  return (handler:  (context, _request:  NextRequest) => Promise<NextResponse>) =>
    (request:  NextRequest) =>
      withSettingsSecurity(request, {
        category, _settingKey, _operation:  'write', _requiresApproval, _validateInput:  true
      }, _handler)
}

/**
 * Wrapper for approval operations
 */
export function _withApprovalSecurity(
  category:  SettingCategory, _settingKey?: string
) {
  return (handler, _request:  NextRequest) => Promise<NextResponse>) =>
    (request:  NextRequest) =>
      withSettingsSecurity(request, {
        category,
        settingKey,
        operation: 'approve'
      }, handler)
}

export default withSettingsSecurity