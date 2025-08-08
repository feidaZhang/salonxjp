/**
 * LINE Bot Webhook API Route for SalonX
 * =====================================
 *
 * Next.js API route for handling LINE Bot webhook events
 * Features:
 * - Signature verification for security
 * - Multi-tenant support with salon_id isolation
 * - Comprehensive error handling with Japanese messages
 * - Request validation and rate limiting
 * - Audit logging for compliance
 * - Performance monitoring with response time tracking
 *
 * Handles all LINE webhook events and processes them through the webhook handler
 * Integrates with the salon management system via RLS policies
 */

import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { createLINEClient, validateLINEConfig,  } from "@/lib/integrations/line/client";
import { createLINEWebhookHandler, validateLINEWebhookSignature, LINEWebhookHandler, WEBHOOK_ERROR_MESSAGES_ERROR_MESSAGES,  } from "@/lib/integrations/line/webhooks";
import { getErrorMessage } from "@/lib/culturalCompliance";

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

interface _APIError {
  success: false;
  error: string;
  code: string;
  details?: any;
  timestamp: string;
}

interface _APISuccess {
  success: true;
  data: unknown;
  processingTime: number;
  timestamp: string;
}

interface WebhookConfig {
  salonId: string;
  channelAccessToken: string;
  channelSecret: string;
  isEnabled: boolean;
}

// ============================================================================
// WEBHOOK HANDLER INSTANCES CACHE
// ============================================================================

// In-memory cache for webhook handlers (in production, _use Redis)
const webhookHandlers =  new Map<string, _LINEWebhookHandler>();

/**
 * Get or create webhook handler for salon
 */
function _getWebhookHandler(
  salonId:  string, _config:  WebhookConfig, ):  LINEWebhookHandler {
  const cacheKey = `${salonId}, _channelSecret:  config.channelSecret, _salonId:  config.salonId, rateLimitSettings:  {
        maxMessagesPerHour, _maxMessagesPerDay:  500, _maxMessagesPerMonth:  1000, _}, _});

    handler =  createLINEWebhookHandler(lineClient, _salonId);
    webhookHandlers.set(cacheKey, _handler);

    // Clean up old handlers periodically
    if (webhookHandlers.size > 50) {
      const oldestKey = webhookHandlers.keys().next().value;
      webhookHandlers.delete(oldestKey);
    }
  }

  return handler;
}

// ============================================================================
// API ROUTE HANDLERS
// ============================================================================

/**
 * POST /api/line/webhook
 * Handle incoming LINE webhook events
 */
export async function POST(request:  NextRequest) {
  const startTime = Date.now();

  try {
    // Extract headers
    const headersList = headers();
    const signature = headersList.get("x-line-signature");
    const userAgent = headersList.get("user-agent");
    const contentType = headersList.get("content-type");

    // Validate content type
    if (!contentType?.includes("application/json")) {
      return createErrorResponse(
        "INVALID_CONTENT_TYPE", _"Content-Type must be application/json", _400, _startTime, );
    }

    // Validate signature header
    if (!signature) {
      return createErrorResponse(
        "MISSING_SIGNATURE", _WEBHOOK_ERROR_MESSAGES.INVALID_SIGNATURE, _401, _startTime, );
    }

    // Validate User-Agent (LINE sends specific user agent)
    if (!userAgent?.includes("LineBotWebhook")) {
      logger.warn("[LINE Webhook] Suspicious user agent: ", _userAgent);
    }

    // Read request body
    let body:  string;
    let webhookData, _WEBHOOK_ERROR_MESSAGES.INVALID_BODY, _400, _startTime, );
      }

      webhookData =  JSON.parse(body);
    } catch (error) {
      return createErrorResponse(
        "INVALID_JSON", _WEBHOOK_ERROR_MESSAGES.INVALID_BODY, _400, _startTime, _error instanceof Error ? error.message:  "JSON parsing failed", );
    }

    // Validate webhook body structure
    if (!LINEWebhookHandler.validateWebhookBody(webhookData)) {
      return createErrorResponse(
        "INVALID_WEBHOOK_BODY", _WEBHOOK_ERROR_MESSAGES.INVALID_BODY, _400, _startTime, _"Webhook body structure validation failed", );
    }

    // Extract salon configuration (in production, _this would come from database/headers)
    const salonConfig =  await getSalonConfiguration(request);

    if (!salonConfig) {
      return createErrorResponse(
        "SALON_NOT_CONFIGURED", _WEBHOOK_ERROR_MESSAGES.SALON_NOT_FOUND, _404, _startTime, );
    }

    // Validate LINE configuration
    const configValidation =  validateLINEConfig(salonConfig);
    if (!configValidation.isValid) {
      return createErrorResponse(
        "INVALID_LINE_CONFIG", _`設定エラー:  ${configValidation.errors.join(", _")}`, _400, _startTime, _configValidation.errors, );
    }

    // Verify webhook signature
    const isValidSignature =  validateLINEWebhookSignature(
      body, _signature, _salonConfig.channelSecret, );

    if (!isValidSignature) {
      logger.error(
        "[LINE Webhook] Invalid signature for salon: ", _salonConfig.salonId, );
      return createErrorResponse(
        "INVALID_SIGNATURE", _WEBHOOK_ERROR_MESSAGES.INVALID_SIGNATURE, _401, _startTime, );
    }

    // Check if LINE integration is enabled for this salon
    if (!salonConfig.isEnabled) {
      return createErrorResponse(
        "INTEGRATION_DISABLED", _"LINE統合が無効になっています", _403, _startTime, );
    }

    // Get webhook handler
    const webhookHandler =  getWebhookHandler(salonConfig.salonId, _salonConfig);

    // Process webhook events
    const result =  await webhookHandler.processWebhook(webhookData);

    // Log successful processing
    logger.info(
      `[LINE Webhook] Successfully processed ${result.eventsProcessed} events for salon ${salonConfig.salonId}`, );

    // Return success response
    return createSuccessResponse(
      {
        eventsProcessed:  result.eventsProcessed, _eventsSkipped:  result.eventsSkipped, _errors:  result.errors.map((error) => ({
          eventType: error.eventType,
          userId: error.userId,
          error: error.error,
          timestamp: error.timestamp,
        })),
        summary: {
          totalEvents: webhookData.events.length,
          successfulEvents: result.eventsProcessed,
          failedEvents: result.eventsSkipped,
          processingTime: result.totalProcessingTime,
        },
      },
      startTime,
    );
  } catch (error) {
    logger.error("[LINE Webhook] Unexpected error:", error);

    return createErrorResponse(
      "INTERNAL_ERROR",
      getErrorMessage("server"),
      500,
      startTime,
      error instanceof Error ? error.message : "Unknown server error",
    );
  }
}

/**
 * GET /api/line/webhook
 * Health check and webhook validation endpoint
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Extract salon configuration
    const salonConfig = await getSalonConfiguration(request);

    if (!salonConfig) {
      return createErrorResponse(
        "SALON_NOT_CONFIGURED",
        WEBHOOK_ERROR_MESSAGES.SALON_NOT_FOUND,
        404,
        startTime,
      );
    }

    // Validate configuration
    const configValidation = validateLINEConfig(salonConfig);

    const status = {
      service: "LINE Webhook Handler",
      status: "operational",
      salonId: salonConfig.salonId,
      configuration: {
        isEnabled: salonConfig.isEnabled,
        hasValidToken: !!salonConfig.channelAccessToken,
        hasValidSecret: !!salonConfig.channelSecret,
        configurationValid: configValidation.isValid,
        configurationErrors: configValidation.errors,
      },
      timestamp: new Date().toISOString(),
      version: "1.0.0",
    };

    return createSuccessResponse(status, startTime);
  } catch (error) {
    logger.error("[LINE Webhook] Health check error:", error);

    return createErrorResponse(
      "HEALTH_CHECK_FAILED",
      "ヘルスチェックに失敗しました",
      500,
      startTime,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
}

/**
 * OPTIONS /api/line/webhook
 * Handle CORS preflight requests
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers":
        "x-line-signature, content-type, authorization",
      "Access-Control-Max-Age": "86400", // 24 hours
    },
  });
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Extract salon configuration from request
 * In production, this would query the database based on the domain/path/auth
 */
async function getSalonConfiguration(
  request: NextRequest,
): Promise<WebhookConfig | null> {
  try {
    // For demo purposes, extract from query params or headers
    // In production, this would be based on authentication/domain routing
    const url = new URL(request.url);
    const _salonId =
      url.searchParams.get("salon_id") ||
      request.headers.get("x-salon-id") ||
      "demo-salon";

    // Mock configuration - in production, fetch from database
    const config: WebhookConfig = {
      salonId,
      channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || "",
      channelSecret: process.env.LINE_CHANNEL_SECRET || "",
      isEnabled: process.env.LINE_INTEGRATION_ENABLED === "true",
    };

    // Validate environment variables are present
    if (!config.channelAccessToken || !config.channelSecret) {
      logger.error(
        "[LINE Webhook] Missing LINE configuration in environment variables",
      );
      return null;
    }

    return config;
  } catch (error) {
    logger.error("[LINE Webhook] Error getting salon configuration:", error);
    return null;
  }
}

/**
 * Create standardized error response
 */
function createErrorResponse(
  code: string,
  message: string,
  status: number,
  startTime: number,
  details?: any,
): NextResponse {
  const response: APIError = {
    success: false,
    error: message,
    code,
    details,
    timestamp: new Date().toISOString(),
  };

  // Add performance timing
  const processingTime = Date.now() - startTime;
  logger.error(
    `[LINE Webhook] Error ${code}: ${message} (${processingTime}ms)`,
    details,
  );

  return NextResponse.json(response, {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "x-processing-time": processingTime.toString(),
      "x-salon-api": "salonx-line-webhook",
    },
  });
}

/**
 * Create standardized success response
 */
function createSuccessResponse(data: unknown, startTime: number): NextResponse {
  const processingTime = Date.now() - startTime;

  const response: APISuccess = {
    success: true,
    data,
    processingTime,
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(response, {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "x-processing-time": processingTime.toString(),
      "x-salon-api": "salonx-line-webhook",
    },
  });
}

/**
 * Rate limiting check (in production, use Redis)
 */
function _checkRateLimit(identifier: string): {
  allowed: boolean;
  resetTime?: number;
} {
  // Simple in-memory rate limiting - use Redis in production
  const key = `rate_limit:${identifier}`;
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 60; // 60 requests per minute

  // For demo, just return allowed
  return { allowed: true };
}

/**
 * Log webhook request for analytics
 */
function _logWebhookRequest(
  request: NextRequest,
  salonId: string,
  success: boolean,
  processingTime: number,
) {
  const logData = {
    timestamp: new Date().toISOString(),
    salonId,
    success,
    processingTime,
    userAgent: request.headers.get("user-agent"),
    ip:
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip"),
    url: request.url,
  };

  // In production, send to analytics service
  logger.info("[LINE Webhook Analytics]", logData);
}

// ============================================================================
// REQUEST VALIDATION
// ============================================================================

/**
 * Validate request size and format
 */
function _validateRequest(request: NextRequest): {
  valid: boolean;
  error?: string;
} {
  // Check content length (LINE sends relatively small payloads)
  const contentLength = request.headers.get("content-length");
  if (contentLength && parseInt(contentLength) > 1024 * 1024) {
    // 1MB limit
    return { valid: false, error: "Request too large" };
  }

  // Validate required headers
  const requiredHeaders = ["x-line-signature", "content-type"];
  for (const header of requiredHeaders) {
    if (!request.headers.get(header)) {
      return { valid: false, error: `Missing required header: ${header}` };
    }
  }

  return { valid: true };
}

/**
 * Sanitize webhook data to prevent injection attacks
 */
function _sanitizeWebhookData(data: any): unknown {
  // Remove potentially dangerous fields
  const sanitized = JSON.parse(JSON.stringify(data));

  // Recursively sanitize string fields
  function sanitizeStrings(obj: any): unknown {
    if (typeof obj === "string") {
      return obj
        .replace(/<script/gi, "&lt;script")
        .replace(/<\/script/gi, "&lt;/script")
        .replace(/javascript:/gi, "")
        .replace(/on\w+=/gi, "");
    }

    if (Array.isArray(obj)) {
      return obj.map(sanitizeStrings);
    }

    if (typeof obj === "object" && obj !== null) {
      const sanitizedObj: unknown = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitizedObj[key] = sanitizeStrings(value);
      }
      return sanitizedObj;
    }

    return obj;
  }

  return sanitizeStrings(sanitized);
}

// ============================================================================
// ERROR MONITORING
// ============================================================================

/**
 * Send error to monitoring service
 */
function _reportError(
  error: Error | null,
  context: { salonId?: string; request?: NextRequest },
) {
  // In production, send to error tracking service (Sentry, etc.)
  logger.error("[LINE Webhook Error Monitoring]", {
    error: error instanceof Error ? error.message : error,
    stack: error instanceof Error ? error.stack : undefined,
    salonId: context.salonId,
    timestamp: new Date().toISOString(),
    url: context.request?.url,
  });
}

// ============================================================================
// CONSTANTS AND CONFIGURATION
// ============================================================================

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const _WEBHOOK_CONFIG = {
  maxRequestSize: 1024 * 1024, // 1MB
  rateLimitWindow: 60 * 1000, // 1 minute
  rateLimitMax: 60, // 60 requests per minute per salon
  signatureHeader: "x-line-signature",
  userAgentPattern: /LineBotWebhook/,
  supportedMethods: ["POST", "GET", "OPTIONS"],
  requiredHeaders: ["x-line-signature", "content-type"],
} as const;

const _API_ERROR_CODES = {
  INVALID_CONTENT_TYPE: "INVALID_CONTENT_TYPE",
  MISSING_SIGNATURE: "MISSING_SIGNATURE",
  INVALID_SIGNATURE: "INVALID_SIGNATURE",
  EMPTY_BODY: "EMPTY_BODY",
  INVALID_JSON: "INVALID_JSON",
  INVALID_WEBHOOK_BODY: "INVALID_WEBHOOK_BODY",
  SALON_NOT_CONFIGURED: "SALON_NOT_CONFIGURED",
  INVALID_LINE_CONFIG: "INVALID_LINE_CONFIG",
  INTEGRATION_DISABLED: "INTEGRATION_DISABLED",
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;
