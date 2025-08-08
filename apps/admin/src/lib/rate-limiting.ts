/**
 * Rate Limiting Utility - SalonX Admin Portal
 * 
 * Implements request rate limiting for API endpoints to prevent abuse
 * and ensure system stability under load.
 * 
 * Features:
 * - In-memory rate limiting with sliding window
 * - Per-endpoint and per-user rate limits
 * - Japanese error messages for cultural compliance
 * - Automatic cleanup of expired entries
 * - Performance monitoring integration
 */

interface _RateLimitEntry {
  count: number
  resetTime: number
  firstRequest: number
}

interface _RateLimitConfig {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Maximum requests per window
  skipSuccessfulRequests?: boolean
  skipFailedRequests?: boolean
}

/**
 * Rate limit configurations for different endpoint types
 */
export const _RATE_LIMIT_CONFIGS = {
  // Standard API endpoints
  api: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100
  },
  
  // Inventory operations (higher limit for bulk operations)
  inventory:  {
    windowMs, _// 1 minute
    maxRequests:  200
  }, _// Authentication endpoints (stricter limits)
  auth:  {
    windowMs, _// 15 minutes
    maxRequests:  5
  }, _// Search endpoints (moderate limits)
  search:  {
    windowMs, _// 1 minute
    maxRequests:  60
  }, _// File upload endpoints (strict limits)
  upload:  {
    windowMs, _// 1 minute
    maxRequests:  10
  }
} as const

/**
 * In-memory store for rate limit tracking
 * In production, _consider using Redis for distributed rate limiting
 */
const rateLimitStore =  new Map<string, _RateLimitEntry>()

/**
 * Rate limiter implementation
 */
export class RateLimiter {
  private config:  RateLimitConfig
  private cleanupInterval, {
        count:  1, _resetTime:  now + this.config.windowMs, _firstRequest:  now
      })

      return {
        allowed, _remaining:  this.config.maxRequests - 1, _resetTime:  now + this.config.windowMs, _totalRequests:  1
      }
    }

    // Check if window has expired
    if (now >= entry.resetTime) {
      // Reset the window
      rateLimitStore.set(key, {
        count:  1, _resetTime:  now + this.config.windowMs, _firstRequest:  now
      })

      return {
        allowed, _remaining:  this.config.maxRequests - 1, _resetTime:  now + this.config.windowMs, _totalRequests:  1
      }
    }

    // Window is still active, _check if limit exceeded
    if (entry.count >= this.config.maxRequests) {
      return {
        allowed:  false, _remaining:  0, _resetTime:  entry.resetTime, _totalRequests:  entry.count, error:  {
          code, _message:  'リクエスト制限に達しました。しばらくお待ちください。', _retryAfter:  Math.ceil((entry.resetTime - now) / 1000)
        }
      }
    }

    // Increment counter
    entry.count++
    rateLimitStore.set(key, _entry)

    return {
      allowed:  true, _remaining:  this.config.maxRequests - entry.count, _resetTime:  entry.resetTime, _totalRequests:  entry.count
    }
  }

  /**
   * Start periodic cleanup of expired entries
   */
  private startCleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
    }

    this.cleanupInterval = setInterval(() => {
      const now = Date.now()
      const keysToDelete: string[] = []

      for (const [key, entry] of Array.from(rateLimitStore.entries())) {
        if (now >= entry.resetTime) {
          keysToDelete.push(key)
        }
      }

      for (const key of keysToDelete) {
        rateLimitStore.delete(key)
      }
    }, this.config.windowMs)
  }

  /**
   * Get current statistics
   */
  getStats() {
    return {
      totalKeys: rateLimitStore.size,
      memoryUsage: process.memoryUsage().heapUsed,
      config: this.config
    }
  }

  /**
   * Clear all rate limit data
   */
  clear() {
    rateLimitStore.clear()
  }

  /**
   * Cleanup resources
   */
  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
  }
}

/**
 * Rate limit result interface
 */
export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetTime: number
  totalRequests: number
  error?: {
    code: string
    message: string
    retryAfter: number
  }
}

/**
 * Create rate limiter instances for different endpoint types
 */
export const rateLimiters = {
  api: new RateLimiter(RATE_LIMIT_CONFIGS.api),
  inventory: new RateLimiter(RATE_LIMIT_CONFIGS.inventory),
  auth: new RateLimiter(RATE_LIMIT_CONFIGS.auth),
  search: new RateLimiter(RATE_LIMIT_CONFIGS.search),
  upload: new RateLimiter(RATE_LIMIT_CONFIGS.upload)
}

/**
 * Generate rate limit key based on user and endpoint
 */
export function generateRateLimitKey(
  userId: string,
  endpoint: string,
  ip?: string
): string {
  // Use user ID as primary identifier, fallback to IP for anonymous requests
  const identifier = userId || ip || 'anonymous'
  return `${identifier}:${endpoint}`
}

/**
 * Rate limiting middleware for Next.js API routes
 */
export function _withRateLimit(
  limiterType: keyof typeof rateLimiters = 'api'
) {
  return function _rateLimitMiddleware(
    request: Request,
    userId?: string
  ): RateLimitResult {
    const url = new URL(request.url)
    const endpoint = url.pathname
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown'
    const key = generateRateLimitKey(userId || '', endpoint, ip)
    const limiter = rateLimiters[limiterType]
    
    return limiter.check(key)
  }
}

/**
 * Add rate limit headers to response
 */
export function _addRateLimitHeaders(
  response: Response,
  result: RateLimitResult
): Response {
  const headers = new Headers(response.headers)
  
  headers.set('X-RateLimit-Limit', String(result.totalRequests + result.remaining))
  headers.set('X-RateLimit-Remaining', String(result.remaining))
  headers.set('X-RateLimit-Reset', String(Math.ceil(result.resetTime / 1000)))
  if (!result.allowed && result.error) {
    headers.set('Retry-After', String(result.error.retryAfter))
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  })
}

/**
 * Japanese error messages for rate limiting
 */
export const _RATE_LIMIT_MESSAGES = {
  EXCEEDED: 'リクエスト制限に達しました。しばらくお待ちください。',
  TOO_MANY_ATTEMPTS: 'アクセス回数が上限に達しました。時間をおいて再度お試しください。',
  SERVER_BUSY: 'サーバーが混雑しています。しばらくお待ちください。'
} as const

/**
 * Utility to check if IP is from internal network (for bypass)
 */
export function _isInternalIP(ip: string): boolean {
  // Common internal IP ranges
  const internalRanges = [
    /^127\./, // localhost
    /^10\./, // private class A
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // private class B
    /^192\.168\./, // private class C
    /^::1$/, // IPv6 localhost
    /^fc00:/ // IPv6 private
  ]

  return internalRanges.some(range => range.test(ip))
}

const rateLimitingConfig = {
  RateLimiter,
  rateLimiters,
  withRateLimit,
  addRateLimitHeaders,
  generateRateLimitKey,
  isInternalIP,
  RATE_LIMIT_CONFIGS,
  RATE_LIMIT_MESSAGES
}

export default rateLimitingConfig