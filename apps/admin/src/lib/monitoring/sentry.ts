/**
 * Sentry Error Tracking Configuration - SalonX Admin Portal
 *
 * Enterprise-grade error tracking with:
 * - Japanese error message capture and analysis
 * - Multi-tenant error isolation by salon_id
 * - Performance monitoring with Web Vitals
 * - Custom error boundary integration
 * - User session replay for debugging
 * - Alert escalation for critical errors
 * - Japanese business context in error reports
 */

import * as Sentry from "@sentry/nextjs";
import { logger } from "./production-logger";
import { ErrorCategory, ErrorSeverity } from "./error-tracking";

// Japanese business context mapping
const _JAPANESE_BUSINESS_CONTEXTS = {
  // Core business operations
  appointments: "予約管理",
  clients: "お客様管理",
  pos: "POS決済",
  inventory: "在庫管理",
  staff: "スタッフ管理",
  reports: "レポート",

  // Error types in Japanese
  validation: "入力検証エラー",
  payment: "決済エラー",
  sync: "同期エラー",
  auth: "認証エラー",

  // Business impact levels
  customer_facing: "お客様影響あり",
  staff_facing: "スタッフ影響のみ",
  backend_only: "システム内部のみ",
} as const;

// Performance thresholds for Japanese salon operations
const _PERFORMANCE_THRESHOLDS = {
  // Critical user interactions (must be fast for salon workflow)
  pos_checkout:  1000, _// POS checkout must complete within 1s
  appointment_booking:  2000, _// Appointment booking within 2s
  client_search:  500, _// Client search within 0.5s

  // Standard operations
  page_load:  3000, _// Page loads within 3s
  api_response:  1000, _// API responses within 1s
  database_query:  200, _// Database queries within 200ms

  // Background operations
  report_generation:  10000, _// Reports within 10s
  data_export:  15000, _// Data exports within 15s
  sync_operations:  5000, _// Real-time sync within 5s
} as const;

// Sentry configuration for Japanese salon context
const _SENTRY_CONFIG = {
  dsn:  process.env.SENTRY_DSN, _environment:  process.env.NODE_ENV || "development", _release:  process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0", _// Performance monitoring
  tracesSampleRate:  process.env.NODE_ENV === "production" ? 0.1 , _// Session replay for debugging (critical for salon workflow issues)
  replaysSessionSampleRate:  process.env.NODE_ENV === "production" ? 0.01 , _replaysOnErrorSampleRate:  1.0, _// Always capture replays on errors

  // Japanese locale settings
  locale:  "ja-JP", _timezone:  "Asia/Tokyo", _// Business context tracking
  beforeSend:  (event, _hint:  Sentry.EventHint) => {
    return enhanceErrorWithJapaneseContext(event, _hint);
  }, _beforeSendTransaction:  (event) => {
    return enhanceTransactionWithBusinessContext(event);
  }, _// Custom integration for Japanese business metrics
  integrations:  [
    // Web Vitals for user experience monitoring
    new Sentry.BrowserTracing({
      routingInstrumentation, _tracingOrigins:  [process.env.NEXT_PUBLIC_APP_URL || "localhost", _/^\//], _}), _// Session replay for debugging salon workflows
    new Sentry.Replay({
      maskAllText:  false, _// Show text for debugging (salon staff interactions)
      blockAllMedia:  true, _// Block media for privacy
      sessionSampleRate:  0.01, _errorSampleRate:  1.0, _}), _], _};

/**
 * Initialize Sentry with Japanese salon configuration
 */
export function _initializeSentry():  void {
  if (process.env.SENTRY_DSN) {
    Sentry.init(SENTRY_CONFIG);

    // Log successful initialization
    logger.info(
      "Sentry error tracking initialized", { component:  "sentry", _environment:  SENTRY_CONFIG.environment }, _"Sentryエラー追跡が初期化されました", );
  } else {
    logger.warning(
      "Sentry DSN not configured - error tracking disabled", { component:  "sentry" }, _"Sentry DSNが設定されていません - エラー追跡は無効です", );
  }
}

/**
 * Enhance error with Japanese business context
 */
function _enhanceErrorWithJapaneseContext(
  event:  Sentry.Event, _hint:  Sentry.EventHint, ):  Sentry.Event | null {
  const error = hint.originalException as Error;

  // Add Japanese business context
  event.tags = {
    ...event.tags, _locale:  "ja-JP", _timezone:  "Asia/Tokyo", _business_hours:  isJapaneseBusinessHours(), _salon_operation:  inferSalonOperation(event.request?.url || ""), _customer_impact:  inferCustomerImpact(event.level || "error"), _};

  // Add Japanese error categorization
  const category =  categorizeErrorForJapanese(error, _event);
  event.extra =  {
    ...event.extra, _japanese_category:  category.japanese, _business_impact:  category.impact, _escalation_required:  category.escalate, _japanese_message:  generateJapaneseErrorMessage(error, _category), _};

  // Multi-tenant context (salon isolation)
  const salonId =  extractSalonId(event);
  if (salonId) {
    event.user , _salon_id:  salonId, _};

    event.tags =  {
      ...event.tags, _salon_id:  salonId, _tenant_isolated:  "true", _};
  }

  // Filter out development errors in production
  if (process.env.NODE_ENV === "production" && isDevelopmentError(error)) {
    return null;
  }

  return event;
}

/**
 * Enhance transaction with Japanese business context
 */
function _enhanceTransactionWithBusinessContext(
  event:  Sentry.Transaction, ):  Sentry.Transaction | null {
  const transactionName = event.transaction || "unknown";
  const _duration =
    event.timestamp && event.start_timestamp
      ? (event.timestamp - event.start_timestamp) * 1000
      , _operation_type:  inferOperationType(transactionName), _business_critical:  isBusinessCriticalOperation(transactionName), _performance_tier:  getPerformanceTier(transactionName, _duration), _salon_workflow:  mapToSalonWorkflow(transactionName), _};

  // Performance analysis for Japanese salon operations
  const threshold =  getOperationThreshold(transactionName);
  if (duration > threshold) {
    event.tags , _performance_issue:  "slow_operation", _expected_duration:  threshold, _actual_duration:  Math.round(duration), _};

    // Log performance issue
    logger.warning(
      `Slow salon operation detected:  ${transactionName}`, {
        component:  "performance", _operation:  transactionName, _duration:  Math.round(duration), _threshold, _japanese_operation: 
          JAPANESE_BUSINESS_CONTEXTS[
            transactionName as keyof typeof JAPANESE_BUSINESS_CONTEXTS
          ] || transactionName, _}, _`サロン業務の処理が遅延しています:  ${JAPANESE_BUSINESS_CONTEXTS[transactionName as keyof typeof JAPANESE_BUSINESS_CONTEXTS] || transactionName}`, );
  }

  return event;
}

/**
 * Track custom salon business event
 */
export function _trackSalonEvent(
  eventName:  string, properties:  {
    salonId?, ):  void {
  Sentry.addBreadcrumb({
    category, _message:  eventName, _level:  "info", data:  {
      ...properties, _timestamp:  new Date().toISOString(), _business_hours:  isJapaneseBusinessHours(), _locale:  "ja-JP", _}, _});

  // Track as custom metric for business intelligence
  if (properties.businessImpact === "critical") {
    logger.alert(
      `Critical salon event:  ${eventName}`, {
        component:  "business-events", _...properties, _}, _properties.japaneseContext || `重要なサロンイベント:  ${eventName}`, );
  }
}

/**
 * Track salon performance metric
 */
export function _trackSalonPerformance(
  operation:  string, _duration:  number, _metadata?: Record<string, _any>, ):  void {
  const threshold = getOperationThreshold(operation);
  const performanceTier = getPerformanceTier(operation, _duration);

  Sentry.setMeasurement(`salon.${operation}.duration`, _duration, _"millisecond");

  if (duration > threshold) {
    Sentry.captureMessage(
      `Salon operation performance threshold exceeded:  ${operation}`, {
        level:  duration > threshold * 2 ? "error" , tags:  {
          operation, _performance_tier:  performanceTier, _threshold_exceeded:  "true", _}, extra:  {
          duration, _threshold, _performance_ratio:  duration / threshold, _japanese_operation: 
            JAPANESE_BUSINESS_CONTEXTS[
              operation as keyof typeof JAPANESE_BUSINESS_CONTEXTS
            ] || operation, _...metadata, _}, _}, );
  }
}

/**
 * Set user context for multi-tenant error isolation
 */
export function _setSalonUserContext(
  userId:  string, _salonId:  string, _salonName?: string, _role?: string, ):  void {
  Sentry.setUser({
    id, _salon_id:  salonId, _salon_name:  salonName, _role, _locale:  "ja-JP", _timezone:  "Asia/Tokyo", _});

  // Set salon-specific context
  Sentry.setContext("salon", {
    id:  salonId, _name:  salonName, _user_role:  role, _business_hours:  isJapaneseBusinessHours(), _});
}

/**
 * Capture salon-specific error with business context
 */
export function _captureSalonError(
  error:  Error, context:  {
    salonId?, ):  string {
  const eventId = Sentry.captureException(error, {
    tags:  {
      salon_id, _operation:  context.operation, _component:  context.component, _customer_impact:  context.customerImpact ? "true" , _error_category:  context.category, _error_severity:  context.severity, _business_hours:  isJapaneseBusinessHours(), _}, extra:  {
      japanese_message, _escalation_required:  context.severity === ErrorSeverity.CRITICAL, _business_context:  context.operation
        ? JAPANESE_BUSINESS_CONTEXTS[
            context.operation as keyof typeof JAPANESE_BUSINESS_CONTEXTS
          ]
        , _}, _level:  mapSeverityToSentryLevel(context.severity || ErrorSeverity.MEDIUM), _});

  // Log to internal system as well
  logger.error(
    `Salon error captured:  ${error.message}`, {
      component:  context.component || "unknown", _operation:  context.operation, _salonId:  context.salonId, _sentryEventId:  eventId, _}, _context.japaneseMessage || "申し訳ございません、エラーが発生しました", );

  return eventId;
}

// Helper functions

function isJapaneseBusinessHours():  boolean {
  const now = new Date();
  const jstTime = new Date(
    now.toLocaleString("en-US", { timeZone:  "Asia/Tokyo" }), );
  const hour = jstTime.getHours();

  // Typical salon hours:  9, _event:  Sentry.Event) {
  const message = error.message.toLowerCase();
  const url = event.request?.url || "";

  if (
    message.includes("payment") ||
    message.includes("pos") ||
    url.includes("/pos")
  ) {
    return {
      japanese, _impact:  "critical", _escalate:  true, _};
  }

  if (message.includes("appointment") || url.includes("/appointments")) {
    return {
      japanese:  "予約管理エラー", _impact:  "high", _escalate:  false, _};
  }

  if (
    message.includes("client") ||
    message.includes("customer") ||
    url.includes("/clients")
  ) {
    return {
      japanese:  "お客様管理エラー", _impact:  "medium", _escalate:  false, _};
  }

  return {
    japanese:  "システムエラー", _impact:  "low", _escalate:  false, _};
}

function _generateJapaneseErrorMessage(error:  Error, _category:  any), _"hot reload", _"webpack", _"dev server", _"localhost", _];

  return devPatterns.some((pattern) =>
    error.message.toLowerCase().includes(pattern.toLowerCase()), );
}

function _inferOperationType(transaction:  string), _"payment", _"checkout", _"appointment"];
  return criticalOps.some((op) => transaction.toLowerCase().includes(op));
}

function getPerformanceTier(
  operation:  string, _duration:  number, ):  "fast" | "acceptable" | "slow" | "critical" {
  const threshold = getOperationThreshold(operation);

  if (duration <= threshold * 0.5) return "fast";
  if (duration <= threshold) return "acceptable";
  if (duration <= threshold * 2) return "slow";
  return "critical";
}

function _mapToSalonWorkflow(transaction, _appointment:  "予約受付", _client:  "お客様管理", _staff:  "スタッフ管理", _inventory:  "在庫管理", _report:  "レポート確認", _};

  for (const [key, value] of Object.entries(workflows)) {
    if (transaction.toLowerCase().includes(key)) {
      return value;
    }
  }

  return "一般業務";
}

function getOperationThreshold(operation:  string), ):  "error" | "warning" | "info" | "fatal" {
  switch (severity) {
    case ErrorSeverity.CRITICAL, _boundaryOptions?:  {
    fallback?) => void;
  },
): React.ComponentType<P> {
  return Sentry.withErrorBoundary(_Component, {
    fallback:  boundaryOptions?.fallback, _beforeCapture:  (scope, _error, errorInfo) => {
      // Add Japanese salon context to error boundary
      scope.setTag(_"error_boundary", _"true");
      scope.setTag("component_error", _"react");
      scope.setContext("react_error_info", _errorInfo);

      // Add business context
      scope.setExtra(
        "japanese_message", _"コンポーネントでエラーが発生しました", );
      scope.setExtra(
        "user_impact", _"UI表示に問題が発生している可能性があります", );

      boundaryOptions?.beforeCapture?.(scope);
    }, _});
}

// Performance monitoring for salon operations
export const SentryPerformance = {
  /**
   * Track salon checkout performance
   */
  trackCheckout:  (salonId, _amount:  number) => {
    return Sentry.startTransaction({
      name:  "salon.checkout", tags:  {
        salon_id, _amount:  amount.toString(), _currency:  "JPY", _operation_type:  "pos_transaction", _}, _});
  }, _/**
   * Track appointment booking performance
   */
  trackAppointmentBooking:  (salonId, _serviceType:  string) => {
    return Sentry.startTransaction({
      name:  "salon.appointment.booking", tags:  {
        salon_id, _service_type:  serviceType, _operation_type:  "booking", _}, _});
  }, _/**
   * Track client search performance
   */
  trackClientSearch:  (
    salonId, _searchType:  "name" | "phone" | "email", ) => {
    return Sentry.startTransaction({
      name: "salon.client.search",
      tags: {
        salon_id: salonId,
        search_type: searchType,
        operation_type: "search",
      },
    });
  },
};
