/**
 * SalonX Security Module
 * 
 * COMPREHENSIVE SECURITY HARDENING FOR PRODUCTION DEPLOYMENT
 * 
 * This module provides:
 * - Production-safe authentication with multi-layer bypass protection
 * - Role-based access control with strict hierarchy enforcement
 * - Session timeout management with Japanese messaging
 * - Multi-tenant RLS validation and monitoring
 * - Comprehensive security audit logging
 * - Production security configuration and headers
 * - Japanese cultural compliance in all security features
 */

// =============================================================================
// CORE SECURITY EXPORTS
// =============================================================================

// Authentication Security
export {
  isAuthBypassEnabled,
  validateProductionSecurity,
  SessionTimeoutManager,
  DEFAULT_SESSION_CONFIG,
  canAccessResource,
  validateAdminAccess,
  logSecurityEvent,
  getSecurityAuditLog,
  ROLE_HIERARCHY,
  SECURITY_MESSAGES,
  getSecurityMessage,
  type SecurityEvent,
  type SecurityCheckResult,
  type SessionConfig,
  type UserRole
} from './auth-security'
// Access Control Components
export {
  ProtectedComponent,
  AdminOnly,
  ProtectedRoute,
  usePermission,
  IfAdmin,
  IfRole,
  IfAnyRole,
  ConditionalRender,
  SecurityStatusIndicator,
  type ProtectedComponentProps,
  type AdminOnlyProps,
  type ProtectedRouteProps
} from './access-control'
// Session Timeout Management
export {
  SessionTimeoutProvider,
  useSessionTimeout,
  SessionStatusIndicator,
  ActivityTracker,
  SessionTimeoutAlert,
  type SessionTimeoutProviderProps
} from './session-timeout'
// RLS Validation and Monitoring
export {
  validateRLSPolicies,
  RLSMonitor,
  quickRLSHealthCheck,
  type RLSValidationResult,
  type ComprehensiveRLSReport
} from './rls-validation'
// Production Configuration
export {
  securityHeaders,
  generateCSP,
  validateEnvironment,
  rateLimitConfigs,
  getSecurityMiddlewareConfig,
  performSecurityStartupCheck,
  getSecurityDashboardData,
  getNextJSSecurityConfig,
  emergencySecurityShutdown,
  generateCSRFToken,
  validateCSRFToken,
  type EnvironmentValidation,
  type SecurityMiddlewareConfig,
  type SecurityDashboardData
} from './production-config'
// =============================================================================
// SECURITY INITIALIZATION
// =============================================================================

/**
 * Initialize security system with comprehensive validation
 * Call this at application startup
 */
export async function _initializeSecurity(options?:  {
  skipStartupCheck?, _securityScore:  startupCheck.securityScore, _issues:  startupCheck.issues, _warnings:  startupCheck.warnings
        }
      }
    }
    
    // Initialize RLS monitoring if enabled and salon ID provided
    if (options?.enableRLSMonitoring && options?.salonId) {
      const { RLSMonitor, _60) // Check every hour
      rlsMonitor.start()
      
      logger.info('[SalonX Security] RLS monitoring initialized')
    }
    
    // Log successful initialization
    const { logSecurityEvent: logSecurityEvent } = await import('./auth-security')
    logSecurityEvent({
      type, _userId:  'system', _salonId:  options?.salonId || 'system', _timestamp:  new Date(), details:  {
        action, _enableRLSMonitoring:  options?.enableRLSMonitoring || false
      }, _severity:  'low'
    })
    
    logger.info('[SalonX Security] Security system initialized successfully')
    return {
      success, _securityScore:  100, _issues:  [], _warnings:  []
    }
    
  } catch (error) {
    logger.error('[SalonX Security] Security initialization error, _error)
    const { logSecurityEvent: logSecurityEvent } = await import('./auth-security')
    logSecurityEvent({
      type, _userId:  'system', _salonId:  options?.salonId || 'system', _timestamp:  new Date(), details:  {
        action, _error:  error instanceof Error ? error.message , _severity:  'critical'
    })
    
    return {
      success, _securityScore:  0, _issues:  ['Security initialization failed'], _warnings:  []
    }
  }
}

// =============================================================================
// SECURITY UTILITIES
// =============================================================================

/**
 * Comprehensive security health check
 */
export async function _performSecurityHealthCheck(salonId, _unknown>
  recommendations:  string[]
}> {
  try {
    // Import required functions
    const { validateProductionSecurity, _validateEnvironment:  _validateEnvironment} = await import('./production-config')
    const { quickRLSHealthCheck, _authorization:  prodCheck.checks.authBypassDisabled ? 'healthy' as const , _rls:  rlsCheck.status, _environment:  envCheck.isValid ? 'healthy' as const , _checks, details:  {
        productionSecurity, _environment:  envCheck, _rls:  rlsCheck
      }, _recommendations
    }
    
  } catch (error) {
    return {
      overall:  'critical', checks:  {
        authentication, _authorization:  'critical', _rls:  'critical', _environment:  'critical'
      }, details:  {
        error, _recommendations:  ['Complete security system review required']
    }
  }
}

// =============================================================================
// REACT HOOKS FOR SECURITY
// =============================================================================

/**
 * Security status hook for components
 */
export function useSecurityStatus() {
  // Import functions dynamically to avoid module resolution issues
  const { validateProductionSecurity, _validateEnvironment:  _validateEnvironment} = require('./production-config') as { validateProductionSecurity) => any; validateEnvironment: () => any }
  const prodValidation = validateProductionSecurity()
  const envValidation = validateEnvironment()
  
  return {
    isSecure: prodValidation.passed && envValidation.isValid,
    securityScore: envValidation.securityScore,
    authBypassEnabled: !prodValidation.checks.authBypassDisabled,
    criticalIssues: prodValidation.criticalIssues,
    warnings: [...prodValidation.warnings, ...envValidation.warnings],
    environment: envValidation.environment
  }
}

// =============================================================================
// SECURITY CONSTANTS
// =============================================================================

export const SECURITY_CONSTANTS = {
  // Session timeout defaults (in milliseconds)
  DEFAULT_SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
  DEFAULT_WARNING_TIME: 5 * 60 * 1000,     // 5 minutes
  DEFAULT_MAX_SESSION: 2 * 60 * 60 * 1000, // 2 hours
  
  // Rate limiting defaults
  DEFAULT_AUTH_RATE_LIMIT: 5,    // 5 attempts per 15 minutes
  DEFAULT_API_RATE_LIMIT: 100,   // 100 requests per minute
  DEFAULT_SENSITIVE_RATE_LIMIT: 10, // 10 sensitive ops per hour
  
  // Security levels
  SECURITY_LEVELS: {
    LOW: 'low',
    MEDIUM: 'medium', 
    HIGH: 'high',
    CRITICAL: 'critical'
  } as const,
  
  // Required security score for production
  MIN_PRODUCTION_SECURITY_SCORE: 90
} as const

// Note: Default export removed to avoid circular dependency issues
// Import specific functions from their respective modules instead