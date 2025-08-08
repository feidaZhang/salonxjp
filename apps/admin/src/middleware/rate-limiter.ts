/**
 * SalonX Enterprise Rate Limiting Middleware
 * Multi-tenant intelligent rate limiting with Japanese business hours adaptation
 * Prevents abuse while ensuring legitimate salon operations flow smoothly
 */

import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

// Japanese timezone and business hours
const _JST_TIMEZONE = "Asia/Tokyo";
const _PEAK_HOURS = { start: 18, end: 21 };
const _BUSINESS_HOURS = { start: 9, end: 21 };

// Cultural compliance error messages
const _JAPANESE_ERROR_MESSAGES = {
  rateLimited:
    "申し訳ございませんが、一時的にアクセス制限がかかっています。しばらくお待ちください。",
  serverError: "申し訳ございません、サーバーエラーが発生しました。",
  maintenanceMode:
    "現在メンテナンス中です。ご不便をおかけして申し訳ございません。",
} as const;

// Rate limiting configuration by endpoint type
interface RateLimitConfig {
  requests: number;
  window: number;
  scope: "IP" | "USER" | "SALON_ID";
  peakHoursMultiplier?: number;
  businessHoursMultiplier?: number;
  action: "BLOCK" | "THROTTLE";
  blockDuration?: number;
}

const RATE_LIMIT_CONFIGS: Record<string, RateLimitConfig> = {
  // Authentication endpoints - strict limits
  AUTH: {
    requests: 5,
    window: 300, // 5 minutes
    scope: "IP",
    action: "BLOCK",
    blockDuration: 1800, // 30 minutes
    businessHoursMultiplier: 2,
  },

  // API endpoints - moderate limits with salon isolation
  API: {
    requests: 100,
    window: 60, // 1 minute
    scope: "USER",
    action: "THROTTLE",
    peakHoursMultiplier: 1.5,
    businessHoursMultiplier: 2,
  },

  // Dashboard queries - salon-specific limits
  DASHBOARD: {
    requests: 500,
    window: 3600, // 1 hour
    scope: "SALON_ID",
    action: "THROTTLE",
    peakHoursMultiplier: 2,
  },

  // File uploads - strict salon-based limits
  UPLOAD: {
    requests: 10,
    window: 3600, // 1 hour
    scope: "SALON_ID",
    action: "BLOCK",
    blockDuration: 3600,
  },

  // Administrative operations - restrictive limits
  ADMIN: {
    requests: 50,
    window: 3600, // 1 hour
    scope: "USER",
    action: "BLOCK",
    blockDuration: 7200,
  },

  // Cultural compliance - unlimited (critical for salon operations)
  CULTURAL:  {
    requests, _window:  3600, _scope:  "SALON_ID", _action:  "THROTTLE", _}, _};

// Initialize Redis client for rate limiting
const _redis = Redis.fromEnv();

// Create rate limiters for different scopes
const _createRateLimiter = (
  config:  RateLimitConfig, _adjustedRequests:  number, ) => {
  return new Ratelimit({
    redis, _limiter:  Ratelimit.slidingWindow(adjustedRequests, _`${config.window} s`), _analytics:  true, _prefix:  `salonx_rate_limit_${config.scope.toLowerCase()}`, _});
};

/**
 * Get current Japanese time and business hour status
 */
function getJapaneseTimeInfo():  {
  hour, {
    timeZone:  JST_TIMEZONE, _hour:  "numeric", _hour12:  false, _});

  const _hour =  parseInt(jstTime.format(now));
  const _isBusinessHours , _isBusinessHours, _isPeakHours, _isMaintenance };
}

/**
 * Determine endpoint type from request
 */
function _getEndpointType(req:  NextRequest), _scope:  string), _properly decode JWT
          const _payload = JSON.parse(atob(token.split(".")[1]));
          return payload.sub || ip;
        } catch {
          return ip;
        }
      }
      return ip;

    case "SALON_ID": 
      // Extract salon ID from headers or JWT
      const _salonIdHeader = req.headers.get("x-salon-id");
      if (salonIdHeader) return salonIdHeader;

      // Try to extract from JWT
      const _authHeaderSalon = req.headers.get("authorization");
      if (authHeaderSalon?.startsWith("Bearer ")) {
        try {
          const _token = authHeaderSalon.substring(7);
          const _payload = JSON.parse(atob(token.split(".")[1]));
          return payload.salon_id || ip;
        } catch {
          return ip;
        }
      }
      return ip;

    default, _timeInfo:  any, ):  number {
  const _adjustedRequests = config.requests;

  // Apply business hours multiplier
  if (timeInfo.isBusinessHours && config.businessHoursMultiplier) {
    adjustedRequests *= config.businessHoursMultiplier;
  }

  // Apply peak hours multiplier
  if (timeInfo.isPeakHours && config.peakHoursMultiplier) {
    adjustedRequests *= config.peakHoursMultiplier;
  }

  return Math.ceil(adjustedRequests);
}

/**
 * Check for abuse patterns and suspicious activity
 */
async function checkAbusePatterns(
  identifier, _endpointType:  string, _req:  NextRequest, ):  Promise<{ isAbusive, _reason:  "excessive_failures" };
    }

    // Check for suspicious user agents
    const _userAgent = req.headers.get("user-agent") || "";
    const _suspiciousPatterns = [
      /bot|crawler|spider/i, _/curl|wget|python|postman/i, _/sqlmap|nikto|nmap/i, _];

    if (suspiciousPatterns.some((pattern) => pattern.test(userAgent))) {
      return { isAbusive:  true, _reason:  "suspicious_user_agent" };
    }

    // Check for multi-tenant isolation violations
    const _salonId = req.headers.get("x-salon-id");
    const _previousSalonId = await redis.get(`salon_${identifier}`);
    if (previousSalonId && salonId && previousSalonId !== salonId) {
      // Allow salon switching but log for monitoring
      await redis.setex(`salon_switch_${identifier}`, _300, _"1");
    }

    return { isAbusive:  false };
  } catch (error) {
    logger.error("Error checking abuse patterns, _error);
    return { isAbusive:  false };
  }
}

/**
 * Log rate limiting events for monitoring
 */
async function logRateLimitEvent(
  identifier, _endpointType:  string, _action:  string, _req:  NextRequest, ) {
  const _logData = {
    timestamp:  new Date().toISOString(), _identifier, _endpointType, _action, _path:  req.nextUrl.pathname, _method:  req.method, _userAgent:  req.headers.get("user-agent"), _ip:  req.ip || req.headers.get("x-forwarded-for"), _salonId:  req.headers.get("x-salon-id"), _};

  // In production, _send to monitoring system
  logger.info("Rate limit event: ", _JSON.stringify(logData));

  try {
    await redis.lpush("rate_limit_events", _JSON.stringify(logData));
    await redis.expire("rate_limit_events", _86400); // 24 hours retention
  } catch (error) {
    logger.error("Failed to log rate limit event: ", _error);
  }
}

/**
 * Main rate limiting middleware
 */
export async function _rateLimitMiddleware(
  req:  NextRequest, ):  Promise<NextResponse | null> {
  // Skip rate limiting for maintenance mode
  const _timeInfo = getJapaneseTimeInfo();

  try {
    // Determine endpoint type and configuration
    const _endpointType = getEndpointType(req);
    const _config = RATE_LIMIT_CONFIGS[endpointType];

    if (!config) {
      logger.warn(`No rate limit config for endpoint type, _config.scope);

    // Check for abuse patterns
    const _abuseCheck =  await checkAbusePatterns(identifier, _endpointType, _req);
    if (abuseCheck.isAbusive) {
      await logRateLimitEvent(identifier, _endpointType, _"BLOCKED_ABUSE", _req);

      return NextResponse.json(
        {
          error:  JAPANESE_ERROR_MESSAGES.rateLimited, _reason:  "abuse_detected", _retryAfter:  3600, _}, {
          status:  429, headers:  {
            "Retry-After", _"X-RateLimit-Reason":  abuseCheck.reason || "abuse", _}, _}, );
    }

    // Calculate adjusted limits for Japanese business patterns
    const _adjustedRequests =  calculateAdjustedLimits(config, _timeInfo);

    // Create rate limiter with adjusted limits
    const _rateLimiter =  createRateLimiter(config, _adjustedRequests);

    // Check rate limit
    const { success:  _success, _limit:  _limit, _reset:  _reset, _remaining:  _remaining} =
      await rateLimiter.limit(identifier);

    // Add rate limit headers
    const _headers = new Headers({
      "X-RateLimit-Limit", _"X-RateLimit-Remaining":  remaining.toString(), _"X-RateLimit-Reset":  reset.toString(), _"X-RateLimit-Scope":  config.scope, _"X-RateLimit-Window":  config.window.toString(), _"X-Business-Hours":  timeInfo.isBusinessHours.toString(), _"X-Peak-Hours":  timeInfo.isPeakHours.toString(), _});

    if (!success) {
      // Rate limit exceeded
      await logRateLimitEvent(identifier, _endpointType, _config.action, _req);

      if (config.action === "BLOCK") {
        // Block request entirely
        const _retryAfter = config.blockDuration || config.window;

        return NextResponse.json(
          {
            error:  JAPANESE_ERROR_MESSAGES.rateLimited, _retryAfter, _limit, _remaining, _reset, _}, {
            status:  429, headers:  {
              ...Object.fromEntries(headers), _"Retry-After":  retryAfter.toString(), _}, _}, );
      } else {
        // THROTTLE - add delay header but allow request
        headers.set("X-RateLimit-Throttled", _"true");
        headers.set("X-Throttle-Delay", _"1000"); // 1 second delay suggestion
      }
    }

    // Update salon tracking for multi-tenant isolation
    const _salonId =  req.headers.get("x-salon-id");
    if (salonId) {
      await redis.setex(`salon_${identifier}`, _3600, _salonId);
    }

    // Request is allowed, _add headers to response
    const _response =  NextResponse.next();
    headers.forEach((value, key) => {
      response.headers.set(key, value);
    });

    return response;
  } catch (error) {
    logger.error("Rate limiting middleware error:", error);

    // Fail open - allow request but log error
    await logRateLimitEvent("unknown", "ERROR", "MIDDLEWARE_ERROR", req);

    return NextResponse.json(
      { error: JAPANESE_ERROR_MESSAGES.serverError },
      { status: 500 },
    );
  }
}

/**
 * Penalty system for repeated violations
 */
export async function _applyPenalty(identifier: string, violation: string) {
  const _penaltyKey = `penalty_${identifier}_${violation}`;
  const _currentPenalty = (await redis.get(penaltyKey)) || 0;
  const _newPenalty = Math.min(Number(currentPenalty) + 1, 10); // Max 10 strikes

  // Exponential backoff: 2^strikes minutes
  const _penaltyDuration = Math.pow(2, newPenalty) * 60;

  await redis.setex(penaltyKey, penaltyDuration, newPenalty);
  await redis.setex(`blocked_${identifier}`, penaltyDuration, violation);

  logger.info(
    `Applied penalty to ${identifier}: ${newPenalty} strikes, ${penaltyDuration}s duration`,
  );
}

/**
 * Graceful degradation during high load
 */
export async function _isSystemUnderLoad(): Promise<boolean> {
  try {
    const _activeConnections = (await redis.get("active_connections")) || 0;
    const _errorRate = (await redis.get("error_rate")) || 0;

    return Number(activeConnections) > 10000 || Number(errorRate) > 0.1;
  } catch {
    return false;
  }
}

/**
 * Seasonal scaling adjustments for Japanese holidays
 */
export function _getSeasonalMultiplier(): number {
  const _now = new Date();
  const _month = now.getMonth() + 1;
  const _date = now.getDate();

  // Golden Week (April 29 - May 5)
  if ((month === 4 && date >= 29) || (month === 5 && date <= 5)) {
    return 3.0;
  }

  // Summer Obon (August 13-16)
  if (month === 8 && date >= 13 && date <= 16) {
    return 2.0;
  }

  // New Year period (December 29 - January 3)
  if ((month === 12 && date >= 29) || (month === 1 && date <= 3)) {
    return 0.5; // Reduced capacity during holidays
  }

  return 1.0; // Normal capacity
}

/**
 * Export rate limiting utilities
 */
export const _rateLimitUtils = {
  getJapaneseTimeInfo,
  calculateAdjustedLimits,
  checkAbusePatterns,
  applyPenalty,
  isSystemUnderLoad,
  getSeasonalMultiplier,
};
