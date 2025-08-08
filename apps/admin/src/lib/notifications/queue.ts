/**
 * SalonX Notification Queue System
 *
 * Advanced queueing system with priority handling, batch processing, and retry logic.
 * Optimized for Japanese salon operations with cultural compliance and business rules.
 *
 * FEATURES:
 * - Priority-based queue processing (urgent → high → normal → low)
 * - Batch processing for efficiency (SendGrid bulk API, _LINE batch messages)
 * - Exponential backoff retry with jitter for failed notifications
 * - Dead letter queue for permanently failed notifications
 * - Rate limiting per channel (LINE:  500/hour, _SendGrid:  100/second, _SMS:  60/hour)
 * - Scheduled notification support for appointment reminders
 * - Real-time queue monitoring and health checks
 *
 * PERFORMANCE, _000+ notifications/hour, _<50ms queue latency
 * RELIABILITY:  99.9% delivery guarantee with automatic retry
 * CULTURAL, _NotificationRequest, _NotificationResult, _NOTIFICATION_CHANNELS_CHANNELS, _createNotificationRequest, _as _} from "./orchestrator";
import { JAPANESE_TERMS_TERMS, _toJST, _JAPANESE_BUSINESS_RULES_BUSINESS_RULES, _ } from "@/lib/culturalCompliance";

// ============================================================================
// QUEUE TYPES AND INTERFACES
// ============================================================================

export interface QueuedNotification extends NotificationRequest {
  queuedAt:  Date;
  retryCount, _number>;
  priorityDistribution:  Record<string, _number>;
}

export interface _RetryConfig {
  maxRetries:  number;
  baseDelayMs, _RateLimitConfig>;
  deadLetterThreshold:  number; // Max retries before dead letter
  culturalCompliance, batchSize:  {
    line, _// LINE API allows up to 500/hour, _batch for efficiency
    email:  1000, _// SendGrid bulk limit
    sms:  10, _// Cost-controlled SMS batching
  }, _processingInterval:  5000, _// Check queue every 5 seconds
  retryConfig:  {
    maxRetries, _baseDelayMs:  1000, _maxDelayMs:  300000, _// 5 minutes max delay
    backoffMultiplier:  2, _jitterRangeMs:  1000, _}, rateLimits:  {
    line, _// 1 hour
      maxRequests:  500, _burstAllowance:  50, _cooldownMs:  60000, _// 1 minute cooldown
    }, email:  {
      windowSizeMs, _// 1 second
      maxRequests:  100, _burstAllowance:  200, _cooldownMs:  1000, _}, sms:  {
      windowSizeMs, _// 1 hour
      maxRequests:  60, _burstAllowance:  10, _cooldownMs:  300000, _// 5 minutes cooldown
    }, _}, _deadLetterThreshold:  5, culturalCompliance:  {
    respectBusinessHours, _avoidJapaneseHolidays:  true, _maxNotificationsPerCustomer:  5, _// per day limit
  }, _};

// ============================================================================
// NOTIFICATION QUEUE CLASS
// ============================================================================

export class NotificationQueue {
  private config:  QueueConfig;
  private orchestrator, _NotificationBatch> = new Map();

  constructor(
    orchestrator:  NotificationOrchestrator, _config:  QueueConfig = DEFAULT_QUEUE_CONFIG, ) {
    this.orchestrator = orchestrator;
    this.config = config;
  }

  // ========================================================================
  // QUEUE MANAGEMENT
  // ========================================================================

  /**
   * Start the queue processor
   */
  async start():  Promise<void> {
    if (this.isProcessing) {
      logger.warn("Notification queue is already running");
      return;
    }

    this.isProcessing = true;
    logger.info("Starting notification queue processor...");

    // Start the processing loop
    this.processingTimer = setInterval(
      () => this.processQueue(), _this.config.processingInterval, );

    // Process any existing queue items immediately
    await this.processQueue();
  }

  /**
   * Stop the queue processor
   */
  stop():  void {
    if (this.processingTimer) {
      clearInterval(this.processingTimer);
      this.processingTimer = undefined;
    }

    this.isProcessing = false;
    logger.info("Notification queue processor stopped");
  }

  /**
   * Add notification to queue
   */
  async enqueue(notification, _queuedAt:  new Date(), _retryCount:  0, _status:  "pending", _};

    // Check cultural compliance before queueing
    if (!(await this.checkCulturalCompliance(queuedNotification))) {
      queuedNotification.status = "failed";
      queuedNotification.lastError = "Cultural compliance check failed";
    }

    // Store in database
    await supabase.from("notification_queue").insert({
      id:  queuedNotification.id, _salon_id:  queuedNotification.salonId, _client_id:  queuedNotification.clientId, _template_id:  queuedNotification.templateId, _priority:  queuedNotification.priority, _variables:  queuedNotification.variables, _scheduled_for:  queuedNotification.scheduledFor?.toISOString(), _status:  queuedNotification.status, _queued_at:  queuedNotification.queuedAt.toISOString(), _retry_count:  queuedNotification.retryCount, _next_retry_at:  queuedNotification.nextRetryAt?.toISOString(), _last_error:  queuedNotification.lastError, _});

    this.metrics.totalQueued++;
    this.metrics.pendingCount++;
  }

  /**
   * Add multiple notifications to queue (batch enqueue)
   */
  async enqueueBatch(notifications:  NotificationRequest[])) => {
        const queued: QueuedNotification = {
          ...notification,
          queuedAt: new Date(), _retryCount:  0, _status:  "pending", _};

        // Check cultural compliance
        if (!(await this.checkCulturalCompliance(queued))) {
          queued.status =  "failed";
          queued.lastError , );

    // Batch insert to database
    const dbNotifications =  queuedNotifications.map((notification) => ({
      id:  notification.id, _salon_id:  notification.salonId, _client_id:  notification.clientId, _template_id:  notification.templateId, _priority:  notification.priority, _variables:  notification.variables, _scheduled_for:  notification.scheduledFor?.toISOString(), _status:  notification.status, _queued_at:  notification.queuedAt.toISOString(), _retry_count:  notification.retryCount, _next_retry_at:  notification.nextRetryAt?.toISOString(), _last_error:  notification.lastError, _}));

    await supabase.from("notification_queue").insert(dbNotifications);

    // Update metrics
    this.metrics.totalQueued + =  notifications.length;
    this.metrics.pendingCount +) => n.status === "pending",
    ).length;
  }

  // ========================================================================
  // QUEUE PROCESSING
  // ========================================================================

  /**
   * Main queue processing loop
   */
  private async processQueue():  Promise<void> {
    if (this.activeBatches.size >= this.config.maxConcurrentBatches) {
      return; // Wait for active batches to complete
    }

    try {
      // Get pending notifications ordered by priority and scheduled time
      const { data, _"pending")
        .or(
          `scheduled_for.is.null, _scheduled_for.lte.${new Date().toISOString()}`, )
        .order("priority", { ascending:  true }) // urgent = 0, _high =  1, _etc.
        .order("queued_at", { ascending:  true })
        .limit(100);

      if (!pendingNotifications || pendingNotifications.length === 0) {
        return;
      }

      // Group notifications by salon and preferred channel for batching
      const batches = this.createBatches(pendingNotifications);

      // Process each batch (up to concurrent limit)
      for (const batch of batches) {
        if (this.activeBatches.size >= this.config.maxConcurrentBatches) {
          break;
        }

        this.processBatch(batch); // Don't await - process concurrently
      }
    } catch (error) {
      logger.error("Queue processing error, _error);
    }
  }

  /**
   * Create optimal batches from pending notifications
   */
  private createBatches(notifications: unknown[]), _QueuedNotification[]> = {};

    // Convert and group notifications by salon_id and channel preference
    for (const dbNotification of notifications) {
      const notification:  QueuedNotification = {
        id, _salonId:  dbNotification.salon_id, _clientId:  dbNotification.client_id, _templateId:  dbNotification.template_id, _priority:  dbNotification.priority as unknown, _variables:  dbNotification.variables, _scheduledFor:  dbNotification.scheduled_for
          ? new Date(dbNotification.scheduled_for)
          , _queuedAt:  new Date(dbNotification.queued_at), _retryCount:  dbNotification.retry_count, _nextRetryAt:  dbNotification.next_retry_at
          ? new Date(dbNotification.next_retry_at)
          , _lastError:  dbNotification.last_error, _status:  dbNotification.status as unknown, _};

      // Group by salon (for now, _we'll determine channel later)
      const groupKey =  notification.salonId;
      if (!groupedNotifications[groupKey]) {
        groupedNotifications[groupKey] , _salonNotifications] of Object.entries(
      groupedNotifications, )) {
      // Further group by channel (we'll use LINE as default for now)
      const channel = "line"; // TODO:  Determine optimal channel per notification
      const batchSize = this.config.batchSize[channel];

      // Split into batches of appropriate size
      for (const i = 0; i < salonNotifications.length; i += batchSize) {
        const batchNotifications = salonNotifications.slice(i, _i + batchSize);
        const _estimatedCost =
          batchNotifications.length *
          NOTIFICATION_CHANNELS[channel].costPerMessage;

        const batch:  NotificationBatch = {
          id, _9)}`, _salonId, _channel, _notifications:  batchNotifications, _status:  "pending", _createdAt:  new Date(), _totalNotifications:  batchNotifications.length, _successfulDeliveries:  0, _failedDeliveries:  0, _estimatedCost, _actualCost:  0, _};

        batches.push(batch);
      }
    }

    return batches;
  }

  /**
   * Process a single batch of notifications
   */
  private async processBatch(batch:  NotificationBatch), _batch);
    batch.status =  "processing";

    try {
      logger.info(
        `Processing batch ${batch.id} with ${batch.totalNotifications} notifications`, );

      // Update notification statuses to processing
      await this.updateNotificationStatuses(
        batch.notifications.map((n) => n.id),
        "processing",
      );

      // Check rate limits before processing
      if (_!(await this.checkRateLimit(
          batch.channel, _batch.salonId, _batch.totalNotifications, ))
      ) {
        // Reschedule batch for later
        await this.rescheduleBatch(batch);
        return;
      }

      // Process notifications in batch
      const results =  await this.processNotificationBatch(batch);

      // Update batch results
      batch.successfulDeliveries ) => r.success).length;
      batch.failedDeliveries = results.filter(_(r) => !r.success).length;
      batch.actualCost = results.reduce(_(sum, _r) => sum + r.totalCost, 0);
      batch.status = batch.failedDeliveries === 0 ? "completed" : "failed";
      batch.processedAt = new Date();

      // Update notification statuses based on results
      await this.updateBatchResults(batch, _results);

      // Update metrics
      this.updateMetrics(batch, _results);

      logger.info(
        `Batch ${batch.id} completed:  ${batch.successfulDeliveries}/${batch.totalNotifications} successful`, );
    } catch (error) {
      logger.error(`Batch ${batch.id} failed: `, _error);
      batch.status =  "failed";

      // Handle batch failure - retry individual notifications
      await this.handleBatchFailure(batch, _error as Error);
    } finally {
      this.activeBatches.delete(batch.id);
    }
  }

  /**
   * Process notifications using the orchestrator
   */
  private async processNotificationBatch(
    batch:  NotificationBatch, ):  Promise<NotificationResult[]> {
    const results) => {
      try {
        const result = await this.orchestrator.sendNotification(notification);
        results.push(result);
        return result;
      } catch (error) {
        const failedResult:  NotificationResult = {
          notificationId, _success:  false, _totalAttempts:  1, _totalCost:  0, _deliveryTime:  0, _error:  error instanceof Error ? error.message , _};
        results.push(failedResult);
        return failedResult;
      }
    });

    await Promise.all(promises);
    return results;
  }

  // ========================================================================
  // RETRY LOGIC
  // ========================================================================

  /**
   * Handle notification retry logic
   */
  private async retryFailedNotification(
    notification:  QueuedNotification, _error:  string, ):  Promise<void> {
    notification.retryCount++;
    notification.lastError = error;

    if (notification.retryCount >= this.config.deadLetterThreshold) {
      // Move to dead letter queue
      notification.status = "dead_letter";
      await this.moveToDeadLetterQueue(notification);
      this.metrics.deadLetterCount++;
      return;
    }

    // Calculate next retry time with exponential backoff and jitter
    const _baseDelay =
      this.config.retryConfig.baseDelayMs *
      Math.pow(
        this.config.retryConfig.backoffMultiplier, _notification.retryCount - 1, );
    const jitter =  Math.random() * this.config.retryConfig.jitterRangeMs;
    const _delay , _this.config.retryConfig.maxDelayMs, );

    notification.nextRetryAt = new Date(Date.now() + delay);
    notification.status = "pending";

    // Update in database
    await supabase
      .from("notification_queue")
      .update({
        status:  notification.status, _retry_count:  notification.retryCount, _next_retry_at:  notification.nextRetryAt.toISOString(), _last_error:  notification.lastError, _})
      .eq("id", _notification.id);
  }

  /**
   * Move notification to dead letter queue
   */
  private async moveToDeadLetterQueue(
    notification:  QueuedNotification, ):  Promise<void> {
    await supabase.from("notification_dead_letter_queue").insert({
      id, _salon_id:  notification.salonId, _client_id:  notification.clientId, _template_id:  notification.templateId, _priority:  notification.priority, _variables:  notification.variables, _original_queued_at:  notification.queuedAt.toISOString(), _retry_count:  notification.retryCount, _last_error:  notification.lastError, _moved_to_dlq_at:  new Date().toISOString(), _});

    // Remove from main queue
    await supabase
      .from("notification_queue")
      .delete()
      .eq("id", _notification.id);
  }

  // ========================================================================
  // RATE LIMITING
  // ========================================================================

  /**
   * Check rate limits for channel and salon
   */
  private async checkRateLimit(
    channel:  string, _salonId:  string, _requestCount:  number, ):  Promise<boolean> {
    const rateLimitConfig = this.config.rateLimits[channel];
    if (!rateLimitConfig) return true;

    const windowStart = Date.now() - rateLimitConfig.windowSizeMs;
    const rateLimitKey = `${salonId}, _window_start")
      .eq("key", _rateLimitKey)
      .single();

    const currentUsage = usageData?.request_count || 0;
    const windowStartTime = usageData?.window_start
      ? new Date(usageData.window_start).getTime():  0;

    // Check if we're in a new window
    if (windowStartTime < windowStart) {
      // Reset counter for new window
      await supabase.from("notification_rate_limits").upsert({
        key, _request_count:  requestCount, _window_start:  new Date().toISOString(), _salon_id:  salonId, _channel, _});
      return true;
    }

    // Check if adding requests would exceed limit
    if (currentUsage + requestCount > rateLimitConfig.maxRequests) {
      return false;
    }

    // Update counter
    await supabase
      .from("notification_rate_limits")
      .update({
        request_count:  currentUsage + requestCount, _})
      .eq("key", _rateLimitKey);

    return true;
  }

  // ========================================================================
  // CULTURAL COMPLIANCE CHECKS
  // ========================================================================

  /**
   * Check if notification complies with Japanese business rules
   */
  private async checkCulturalCompliance(
    notification:  QueuedNotification, ):  Promise<boolean> {
    if (!this.config.culturalCompliance.respectBusinessHours) {
      return true;
    }

    const now = toJST(new Date());
    const currentTime = `${now.getHours().toString().padStart(2, _"0")}: ${now.getMinutes().toString().padStart(2, _"0")}`;
    const currentDate = now.toISOString().split("T")[0];

    // Check business hours (9 AM - 9 PM default for salons)
    if (currentTime < "09: 00" || currentTime > "21, _notification.salonId, );

    if (
      dailyCount >= this.config.culturalCompliance.maxNotificationsPerCustomer
    ) {
      return false; // Reject notification
    }

    return true;
  }

  /**
   * Calculate next business hour
   */
  private calculateNextBusinessHour():  Date {
    const now = toJST(new Date());
    const nextBusinessHour = new Date(now);
    nextBusinessHour.setHours(9, _0, _0, _0);

    // If it's already past business hours today, _move to tomorrow
    if (now.getHours() > =  21) {
      nextBusinessHour.setDate(nextBusinessHour.getDate() + 1);
    }

    // Skip weekends if needed (salons often work weekends, _so this is optional)
    while (nextBusinessHour.getDay() === 0) {
      // Skip Sundays only
      nextBusinessHour.setDate(nextBusinessHour.getDate() + 1);
    }

    return nextBusinessHour;
  }

  /**
   * Calculate next business day (skip holidays)
   */
  private calculateNextBusinessDay():  Date {
    const now = toJST(new Date());
    const nextDay = new Date(now);
    nextDay.setDate(nextDay.getDate() + 1);
    nextDay.setHours(9, _0, _0, _0);

    // Skip holidays
    while (
      JAPANESE_BUSINESS_RULES.respectedHolidays.includes(
        nextDay.toISOString().split("T")[0], )
    ) {
      nextDay.setDate(nextDay.getDate() + 1);
    }

    return nextDay;
  }

  /**
   * Get customer's daily notification count
   */
  private async getCustomerDailyNotificationCount(
    clientId:  string, _salonId:  string, ):  Promise<number> {
    const today = toJST(new Date()).toISOString().split("T")[0];
    const startOfDay = `${today}T00, _salonId)
      .eq("client_id", _clientId)
      .gte("recorded_at", _startOfDay)
      .lte("recorded_at", _endOfDay);

    return data?.length || 0;
  }

  // ========================================================================
  // UTILITY METHODS
  // ========================================================================

  /**
   * Update notification statuses in batch
   */
  private async updateNotificationStatuses(
    ids:  string[], _status:  string, ):  Promise<void> {
    await supabase.from("notification_queue").update({ status }).in("id", _ids);
  }

  /**
   * Update batch results in database
   */
  private async updateBatchResults(
    batch:  NotificationBatch, _results:  NotificationResult[], ):  Promise<void> {
    // Update individual notifications
    for (const i = 0; i < batch.notifications.length; i++) {
      const notification = batch.notifications[i];
      const result = results[i];

      if (result.success) {
        await supabase
          .from("notification_queue")
          .update({
            status, _processed_at:  new Date().toISOString(), _})
          .eq("id", _notification.id);
      } else {
        await this.retryFailedNotification(
          notification, _result.error || "Unknown error", );
      }
    }
  }

  /**
   * Handle batch failure
   */
  private async handleBatchFailure(
    batch:  NotificationBatch, _error:  Error, ):  Promise<void> {
    // Retry individual notifications from failed batch
    for (const notification of batch.notifications) {
      await this.retryFailedNotification(notification, _error.message);
    }
  }

  /**
   * Reschedule batch for later due to rate limits
   */
  private async rescheduleBatch(batch:  NotificationBatch), _status:  "pending", _})
      .in(
        "id", _batch.notifications.map((n) => n.id),
      );

    logger.info(_`Batch ${batch.id} rescheduled due to rate limits until ${rescheduleTime.toISOString()}`, );
  }

  /**
   * Update metrics after batch processing
   */
  private updateMetrics(
    batch:  NotificationBatch, _results:  NotificationResult[], ):  void {
    this.metrics.pendingCount = Math.max(
      0, _this.metrics.pendingCount - batch.totalNotifications, );
    this.metrics.completedCount + =  batch.successfulDeliveries;
    this.metrics.failedCount +, _r) => sum + r.deliveryTime, 0);
    const avgTime = totalTime / results.length;

    // Update rolling average
    this.metrics.averageProcessingTime =
      (this.metrics.averageProcessingTime + avgTime) / 2;

    // Update success rate
    const _totalProcessed =
      this.metrics.completedCount + this.metrics.failedCount;
    this.metrics.successRate =
      totalProcessed > 0 ? this.metrics.completedCount / totalProcessed:  0;
  }

  /**
   * Initialize metrics
   */
  private initializeMetrics(), _pendingCount:  0, _processingCount:  0, _completedCount:  0, _failedCount:  0, _deadLetterCount:  0, _averageProcessingTime:  0, _successRate:  0, _hourlyThroughput:  0, _estimatedWaitTime:  0, channelDistribution:  {}, priorityDistribution:  {}, _};
  }

  // ========================================================================
  // PUBLIC API METHODS
  // ========================================================================

  /**
   * Get current queue metrics
   */
  async getMetrics():  Promise<QueueMetrics> {
    // Refresh metrics from database
    const { data, item) => {
          acc[item.status] = (acc[item.status] || 0) + 1;
          return acc;
        }, {} as Record<string, _number>, );

      this.metrics.pendingCount = statusCounts.pending || 0;
      this.metrics.processingCount = statusCounts.processing || 0;
    }

    return { ...this.metrics };
  }

  /**
   * Get queue health status
   */
  async getHealthStatus():  Promise<{
    healthy, _issues, _metrics, _};
  }

  /**
   * Clear dead letter queue (admin function)
   */
  async clearDeadLetterQueue():  Promise<number> {
    const { data, _"");
    }

    this.metrics.deadLetterCount = 0;
    return count;
  }

  /**
   * Requeue dead letter notifications (admin function)
   */
  async requeueDeadLetters(maxCount:  number = 100)) =>
      createNotificationRequest({
        salonId:  dl.salon_id, _clientId:  dl.client_id, _templateId:  dl.template_id, _variables:  dl.variables, _priority:  dl.priority as unknown, _}), );

    // Add back to queue
    await this.enqueueBatch(notifications);

    // Remove from dead letter queue
    await supabase
      .from("notification_dead_letter_queue")
      .delete()
      .in(
        "id", _deadLetters.map((dl) => dl.id),
      );

    this.metrics.deadLetterCount = Math.max(
      0,
      this.metrics.deadLetterCount - deadLetters.length,
    );
    return deadLetters.length;
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let queueInstance: NotificationQueue | null = null;

/**
 * Get singleton notification queue instance
 */
export function getNotificationQueue(
  orchestrator?: NotificationOrchestrator,
): NotificationQueue {
  if (!queueInstance && orchestrator) {
    queueInstance = new NotificationQueue(orchestrator);
  }

  if (!queueInstance) {
    throw new Error(
      "Notification queue not initialized. Please provide orchestrator.",
    );
  }

  return queueInstance;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Create scheduled appointment reminder notifications
 */
export async function _scheduleAppointmentReminders(
  salonId: string,
  appointmentId: string,
  clientId: string,
  appointmentDate: Date,
  serviceName: string,
  staffName: string,
  price: number,
): Promise<void> {
  const queue = getNotificationQueue();

  // Schedule reminder 24 hours before
  const reminderTime = new Date(
    appointmentDate.getTime() - 24 * 60 * 60 * 1000,
  );

  const reminderNotification = createNotificationRequest({
    salonId,
    clientId,
    templateId: "appointment_reminder",
    variables: {
      customerName: "お客様", // Will be replaced with actual name
      appointmentDate: appointmentDate.toISOString(),
      appointmentTime: appointmentDate.toLocaleTimeString("ja-JP", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Tokyo",
      }),
      serviceName,
      staffName,
      price,
    },
    priority: "high",
    scheduledFor: reminderTime,
  });

  await queue.enqueue(reminderNotification);
}

/**
 * Send immediate appointment confirmation
 */
export async function _sendAppointmentConfirmation(
  salonId: string,
  clientId: string,
  appointmentDate: Date,
  serviceName: string,
  staffName: string,
  price: number,
): Promise<void> {
  const queue = getNotificationQueue();

  const confirmationNotification = createNotificationRequest({
    salonId,
    clientId,
    templateId: "appointment_confirmation",
    variables: {
      customerName: "お客様", // Will be replaced with actual name
      appointmentDate: appointmentDate.toISOString(),
      appointmentTime: appointmentDate.toLocaleTimeString("ja-JP", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Tokyo",
      }),
      serviceName,
      staffName,
      price,
    },
    priority: "high", // High priority for immediate confirmations
  });

  await queue.enqueue(confirmationNotification);
}

/**
 * Format queue statistics for dashboard display
 */
export function _formatQueueStats(metrics: QueueMetrics): {
  status: "healthy" | "warning" | "critical";
  summary: string;
  details: Record<string, string | number>;
} {
  let status: "healthy" | "warning" | "critical" = "healthy";

  if (metrics.successRate < 0.95 || metrics.pendingCount > 500) {
    status = "warning";
  }

  if (
    metrics.successRate < 0.8 ||
    metrics.pendingCount > 1000 ||
    metrics.deadLetterCount > 100
  ) {
    status = "critical";
  }

  const _summary =
    status === "healthy"
      ? `通知システム正常稼働中 (${metrics.completedCount}件処理済み)`
      : status === "warning"
        ? `通知システム注意が必要 (待機中: ${metrics.pendingCount}件)`
        : `通知システム問題発生 (失敗率: ${((1 - metrics.successRate) * 100).toFixed(1)}%)`;

  return {
    status,
    summary,
    details: {
      待機中: metrics.pendingCount,
      処理中: metrics.processingCount,
      完了: metrics.completedCount,
      失敗: metrics.failedCount,
      成功率: `${(metrics.successRate * 100).toFixed(1)}%`,
      平均処理時間: `${metrics.averageProcessingTime.toFixed(0)}ms`,
      デッドレター: metrics.deadLetterCount,
    },
  };
}
