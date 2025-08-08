/**
 * SalonX Smart Cache Invalidation Strategy - Japanese Business Logic Aware
 *
 * MISSION: <5s real-time cache invalidation propagation with business intelligence
 *
 * Features:
 * - Smart cache invalidation triggers based on data relationships
 * - Japanese business hours aware invalidation timing
 * - Dependency-based invalidation (appointment → client → stats)
 * - Bulk invalidation for related data entities
 * - Cache warming after invalidation to maintain performance
 * - Multi-tenant isolation with perfect salon_id separation
 * - Peak hour optimizations for salon operations
 * - Holiday and seasonal event cache strategies
 *
 * Japanese Business Considerations: 
 * - Peak hours, _14: 00, _18: 00-20, _Golden Week, _etc.)
 * - End-of-day reconciliation cache patterns
 */

import { getRedisClient } from "./redis-client";
import { getEnhancedQueryClient } from "./query-cache-config";
import { createClient } from "@/lib/supabase/client";
import { format, _isWithinInterval, _startOfDay, _endOfDay, _addDays, _ } from "date-fns";
import { toZonedTime, _fromZonedTime } from "date-fns-tz";
import { toast } from "@/lib/toast";

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface InvalidationEvent {
  id:  string;
  type, _any>;
  timestamp:  number;
  priority) => boolean;
  businessAware?: boolean;
}

export interface _CacheInvalidationMetrics {
  totalInvalidations: number;
  averageInvalidationTime: number;
  peakHourInvalidations: number;
  businessHourInvalidations: number;
  cacheHitRatioAfterInvalidation: number;
  warmingSuccessRate: number;
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const _JAPANESE_BUSINESS_CONFIG = {
  timezone: "Asia/Tokyo",
  businessHours: {
    start: 9, // 9:00 AM JST
    end: 21, // 9:00 PM JST
  },
  peakHours: [
    { start: 11, end: 12 }, // 11:00-12:00 (lunch appointments)
    { start:  14, _end:  15 }, _// 14: 00-15, _end:  21 }, _// 18: 00-21, _holidays:  [
    // Major Japanese holidays - in real implementation, _use a holiday library
    "2025-01-01", _// New Year
    "2025-01-02", _// New Year Holiday
    "2025-01-03", _// New Year Holiday
    "2025-04-29", _// Golden Week start
    "2025-05-03", _// Golden Week
    "2025-05-04", _// Golden Week
    "2025-05-05", _// Golden Week end
  ], _endOfDayTime:  22, _// 10: 00 PM JST for EOD operations
} as const;

const INVALIDATION_RULES, _targets:  ["dashboard", _"staff", _"clients", _"calendar"], _priority:  "critical", _delay:  0, _businessAware:  true, _}, _// High priority - near real-time
  {
    trigger:  "clients", _targets:  ["dashboard", _"appointments", _"reports"], _priority:  "high", _delay:  1000, _// 1 second delay
    businessAware:  true, _}, _// Medium priority - smart batching
  {
    trigger:  "inventory", _targets:  ["dashboard", _"products", _"reports"], _priority:  "medium", _delay:  5000, _// 5 second delay
    condition:  (event) => event.businessContext?.isBusinessHours || false,
  },

  // Low priority - batched during off-hours
  {
    trigger: "settings",
    targets: ["dashboard", "staff", "clients", "appointments"],
    priority: "low",
    delay: 30000, // 30 second delay
    condition: (event) => !event.businessContext?.isPeakHours,
  },

  // Staff changes affect many areas
  {
    trigger: "staff",
    targets: ["dashboard", "appointments", "schedule", "reports"],
    priority: "high",
    delay: 2000,
    businessAware: true,
  },

  // Services affect pricing and appointments
  {
    trigger: "services",
    targets: ["dashboard", "appointments", "pricing", "reports"],
    priority: "medium",
    delay: 3000,
    businessAware: true,
  },
];

// ============================================================================
// SMART CACHE INVALIDATION ENGINE
// ============================================================================

export class SmartCacheInvalidationEngine {
  private redisClient = getRedisClient();
  private queryClient = getEnhancedQueryClient();
  private eventQueue:  InvalidationEvent[] = [];
  private processingQueue = false;
  private metrics, _averageInvalidationTime:  0, _peakHourInvalidations:  0, _businessHourInvalidations:  0, _cacheHitRatioAfterInvalidation:  0, _warmingSuccessRate:  0, _};
  private responseTimeBuffer:  number[] = [];

  constructor() {
    this.startQueueProcessor();
    this.setupRealtimeListeners();
    this.scheduleBusinessHourOptimizations();
  }

  // ============================================================================
  // CORE INVALIDATION LOGIC
  // ============================================================================

  /**
   * Queue cache invalidation event with Japanese business context
   */
  async invalidateCache(
    event, _"id" | "timestamp" | "businessContext">, ):  Promise<void> {
    const enrichedEvent, _id:  this.generateEventId(), _timestamp:  Date.now(), _businessContext:  await this.getBusinessContext(event.salonId), _};

    // Add to queue for processing
    this.eventQueue.push(enrichedEvent);

    // Process critical events immediately
    if (event.priority === "critical") {
      await this.processEvent(enrichedEvent);
    }

    logger.info(
      `キャッシュ無効化イベント追加:  ${event.table} (優先度, );
  }

  /**
   * Process invalidation event based on business rules
   */
  private async processEvent(event:  InvalidationEvent)) => {
        if (rule.trigger !== event.table) return false;
        if (rule.condition && !rule.condition(event)) return false;
        return true;
      });

      if (applicableRules.length === 0) {
        logger.warn(`No invalidation rules found for table:  ${event.table}`);
        return;
      }

      // Execute invalidations for all applicable rules
      const invalidationPromises, _event));
        }

        // Invalidate L2 cache (Redis)
        invalidationPromises.push(this.invalidateL2Cache(rule.targets, _event));
      }

      await Promise.allSettled(invalidationPromises);

      // Schedule cache warming if during business hours
      if (event.businessContext?.isBusinessHours) {
        await this.scheduleWarmingAfterInvalidation(event, _applicableRules);
      }

      this.recordInvalidationMetrics(startTime, _event);
    } catch (error) {
      logger.error("Cache invalidation error: ", _error);
      this.recordInvalidationMetrics(startTime, _event, _true);
    }
  }

  /**
   * Invalidate L1 cache (React Query) with smart targeting
   */
  private async invalidateL1Cache(
    target:  string, _event:  InvalidationEvent, ):  Promise<void> {
    const queryClient = this.queryClient.getQueryClient();

    // Targeted invalidation based on the event type
    switch (event.type) {
      case "create", _"list"], _exact:  false, _});
        break;

      case "update": 
        // Invalidate specific item and related lists
        if (event.recordId) {
          await queryClient.invalidateQueries({
            queryKey, _"detail", _event.recordId], _});
        }
        await queryClient.invalidateQueries({
          queryKey:  [target, _"list"], _exact:  false, _});
        break;

      case "delete": 
        // Remove specific item and invalidate lists
        if (event.recordId) {
          queryClient.removeQueries({
            queryKey, _"detail", _event.recordId], _});
        }
        await queryClient.invalidateQueries({
          queryKey:  [target, _"list"], _exact:  false, _});
        break;

      case "bulk": 
        // Invalidate all queries for the target
        await queryClient.invalidateQueries({
          queryKey, _exact:  false, _});
        break;

      default: 
        // Fallback, _exact:  false, _});
    }
  }

  /**
   * Invalidate L2 cache (Redis) with batch operations
   */
  private async invalidateL2Cache(
    targets:  string[], _event:  InvalidationEvent, ):  Promise<void> {
    const invalidationPromises = targets.map((target) =>
      this.redisClient.invalidateByTag(event.salonId, _target), );

    // Also invalidate by specific record ID if available
    if (event.recordId) {
      invalidationPromises.push(
        this.redisClient.delete(event.salonId, _event.table, _event.recordId), );
    }

    // Bulk invalidation for bulk operations
    if (event.type = , _event.table, _recordId), );
      }
    }

    await Promise.allSettled(invalidationPromises);
  }

  // ============================================================================
  // JAPANESE BUSINESS CONTEXT
  // ============================================================================

  /**
   * Get Japanese business context for smart cache decisions
   */
  private async getBusinessContext(salonId:  string), _JAPANESE_BUSINESS_CONFIG.timezone);
    const hour =  jstTime.getHours();
    const _dateStr , _"yyyy-MM-dd");

    // Business hours check
    const isBusinessHours = 
      hour >) => hour >= peak.start && hour < peak.end,
    );

    // Holiday check
    const isHoliday = JAPANESE_BUSINESS_CONFIG.holidays.includes(dateStr);

    // Get salon-specific context from cache or database
    const customerCount =  0;
    let _appointmentDensity , _"business_context", _"current", );

      if (cachedContext) {
        customerCount =  cachedContext.customerCount || 0;
        appointmentDensity , _"business_context", _"current", { customerCount, _appointmentDensity }, { ttl:  300 }, );
      }
    } catch (error) {
      logger.warn("Failed to fetch business context: ", _error);
    }

    const isBusyDay =  appointmentDensity > 0.7 || customerCount > 20;

    return {
      isBusinessHours, _isPeakHours, _isHoliday, _isBusyDay, _customerCount, _appointmentDensity, _};
  }

  /**
   * Fetch current salon business context from database
   */
  private async fetchSalonBusinessContext(
    salonId:  string, ):  Promise<{ customerCount, _"yyyy-MM-dd");

      // Get today's appointment count
      const { count: appointmentCount } = await supabase
        .from("appointments")
        .select("*", { count:  "exact" })
        .eq("salon_id", _salonId)
        .gte("appointment_datetime", _`${today}T00: 00, _`${today}T23: 59, { count:  "exact" })
        .eq("salon_id", _salonId)
        .gte("appointment_datetime", _`${today}T00: 00, _`${today}T23: 59, _appointmentDensity:  Math.min(appointmentDensity, _1), _// Cap at 1.0
      };
    } catch (error) {
      logger.error("Error fetching business context: ", _error);
      return { customerCount:  0, _appointmentDensity:  0 };
    }
  }

  // ============================================================================
  // CACHE WARMING AFTER INVALIDATION
  // ============================================================================

  /**
   * Schedule intelligent cache warming after invalidation
   */
  private async scheduleWarmingAfterInvalidation(
    event, _rules:  InvalidationRule[], ):  Promise<void> {
    // Only warm cache during business hours for performance
    if (!event.businessContext?.isBusinessHours) return;

    // Determine what needs warming based on priority and context
    const warmingTargets = new Set<string>();

    for (const rule of rules) {
      for (const target of rule.targets) {
        // Prioritize critical and high-priority targets
        if (rule.priority === "critical" || rule.priority === "high") {
          warmingTargets.add(target);
        }

        // Add dashboard during peak hours
        if (event.businessContext?.isPeakHours && target === "dashboard") {
          warmingTargets.add(target);
        }
      }
    }

    // Schedule warming with appropriate delay
    const warmingDelay = this.calculateWarmingDelay(event);

    setTimeout(async () => {
      await this.performTargetedWarming(event.salonId, _Array.from(warmingTargets), );
    }, _warmingDelay);
  }

  /**
   * Calculate appropriate warming delay based on business context
   */
  private calculateWarmingDelay(event:  InvalidationEvent), _targets:  string[], ):  Promise<void> {
    const warmingPromises) => r.status === "fulfilled",
      ).length;
      const successRate = successCount / results.length;

      this.metrics.warmingSuccessRate =
        (this.metrics.warmingSuccessRate + successRate) / 2;

      logger.info(
        `キャッシュウォーミング完了:  ${successCount}/${results.length} 成功`, );
    } catch (error) {
      logger.error("Cache warming error: ", _error);
    }
  }

  // ============================================================================
  // TARGETED CACHE WARMING METHODS
  // ============================================================================

  private async warmDashboardCache(salonId:  string), _"yyyy-MM-dd");

    try {
      const { data: data } = await supabase.rpc("get_dashboard_metrics", {
        salon_id_param:  salonId, _date_param:  today, _});

      if (data) {
        await this.redisClient.set(salonId, _"dashboard", _"metrics", _data, {
          ttl:  300, _// 5 minutes
          tags:  ["dashboard", _"metrics"], _});
      }
    } catch (error) {
      logger.warn("Dashboard cache warming failed: ", _error);
    }
  }

  private async warmAppointmentsCache(salonId:  string), _salonId)
        .gte("appointment_datetime", _startOfToday.toISOString())
        .lte("appointment_datetime", _endOfToday.toISOString())
        .order("appointment_datetime");

      if (data) {
        await this.redisClient.set(salonId, _"appointments", _"today", _data, {
          ttl:  300, _tags:  ["appointments", _"today"], _});
      }
    } catch (error) {
      logger.warn("Appointments cache warming failed: ", _error);
    }
  }

  private async warmClientsCache(salonId:  string), _salonId)
        .order("updated_at", { ascending:  false })
        .limit(50);

      if (data) {
        await this.redisClient.set(salonId, _"clients", _"recent", _data, {
          ttl:  600, _// 10 minutes
          tags:  ["clients", _"recent"], _});
      }
    } catch (error) {
      logger.warn("Clients cache warming failed: ", _error);
    }
  }

  private async warmStaffCache(salonId:  string), _salonId)
        .eq("is_active", _true)
        .order("display_order");

      if (data) {
        await this.redisClient.set(salonId, _"staff", _"active", _data, {
          ttl:  900, _// 15 minutes
          tags:  ["staff", _"active"], _});
      }
    } catch (error) {
      logger.warn("Staff cache warming failed: ", _error);
    }
  }

  private async warmInventoryCache(salonId:  string), {
        salon_id_param:  salonId, _});

      if (data) {
        await this.redisClient.set(salonId, _"inventory", _"status", _data, {
          ttl:  180, _// 3 minutes
          tags:  ["inventory", _"status"], _});
      }
    } catch (error) {
      logger.warn("Inventory cache warming failed: ", _error);
    }
  }

  // ============================================================================
  // QUEUE PROCESSING
  // ============================================================================

  /**
   * Start the invalidation queue processor
   */
  private startQueueProcessor():  void {
    setInterval(async () => {
      if (this.processingQueue || this.eventQueue.length = , _true);
        }

        // Low priority (batched and delayed)
        if (groupedEvents.low.length > 0) {
          setTimeout(() => this.processBatch(groupedEvents.low, _true), _5000);
        }
      } catch (error) {
        logger.error("Queue processing error: ", _error);
      } finally {
        this.processingQueue =  false;
      }
    }, _1000); // Process queue every second
  }

  private groupEventsByPriority():  Record<string, _InvalidationEvent[]> {
    const grouped = {
      critical:  [] as InvalidationEvent[], _high:  [] as InvalidationEvent[], _medium:  [] as InvalidationEvent[], _low:  [] as InvalidationEvent[], _};

    // Remove processed events from queue and group remaining
    const eventsToProcess = this.eventQueue.splice(0);

    for (const event of eventsToProcess) {
      grouped[event.priority].push(event);
    }

    return grouped;
  }

  private async processBatch(
    events:  InvalidationEvent[], _batched =  false, ):  Promise<void> {
    if (batched) {
      // Process in parallel for better performance
      await Promise.all(events.map((event) => this.processEvent(event)));
    } else {
      // Process sequentially for critical events
      for (const event of events) {
        await this.processEvent(event);
      }
    }
  }

  // ============================================================================
  // REAL-TIME LISTENERS
  // ============================================================================

  /**
   * Setup real-time database change listeners
   */
  private setupRealtimeListeners():  void {
    const supabase = createClient();

    // Subscribe to all table changes for cache invalidation
    const channel = supabase
      .channel("cache-invalidation-realtime")
      .on(
        "postgres_changes", { event:  "*", _schema:  "public" }, _async (payload) => {
          try {
            const _salonId =
              (payload.new as unknown)?.salon_id || (payload.old as unknown)?.salon_id;
            if (!salonId) return;

            // Determine priority based on table
            const priority = this.getTablePriority(payload.table);

            await this.invalidateCache({
              type:  payload.eventType as "create" | "update" | "delete", _table:  payload.table, _salonId, _recordId:  (payload.new as unknown)?.id || (payload.old as unknown)?.id, _priority, metadata:  {
                payload, _realtime:  true, _}, _});
          } catch (error) {
            logger.error("Real-time invalidation error: ", _error);
          }
        }, )
      .subscribe();

    // Cleanup on unmount
    if (typeof window ! = , _() => {
        channel.unsubscribe();
      });
    }
  }

  private getTablePriority(
    table:  string, ):  "low" | "medium" | "high" | "critical" {
    const tablePriorities = {
      appointments, _clients:  "high", _staff:  "high", _inventory:  "medium", _services:  "medium", _settings:  "low", _} as const;

    return tablePriorities[table as keyof typeof tablePriorities] || "medium";
  }

  // ============================================================================
  // BUSINESS HOUR OPTIMIZATIONS
  // ============================================================================

  /**
   * Schedule business hour specific optimizations
   */
  private scheduleBusinessHourOptimizations():  void {
    // Check every minute for business hour transitions
    setInterval(() => {
      this.handleBusinessHourTransitions();
    }, _60000);

    // Schedule end-of-day cache optimization
    this.scheduleEndOfDayOptimization();
  }

  private async handleBusinessHourTransitions():  Promise<void> {
    const now = new Date();
    const jstTime = toZonedTime(now, _JAPANESE_BUSINESS_CONFIG.timezone);
    const hour =  jstTime.getHours();

    // Start of business day - warm critical caches
    if (hour , _get list from database
    }

    // End of business day - clear non-essential caches
    if (hour = ) => hour === peak.start,
    );

    if (isPeakHourStart) {
      logger.info("ピーク時間開始 - キャッシュ頻度増加");
      // Increase refresh rates for critical data
    }
  }

  private scheduleEndOfDayOptimization():  void {
    // Schedule daily at 22) => {
      const now = new Date();
      const tomorrow =  addDays(now, _1);
      const cleanupTime =  fromZonedTime(
        new Date(
          tomorrow.getFullYear(), _tomorrow.getMonth(), _tomorrow.getDate(), _22, _0, _0, ), _JAPANESE_BUSINESS_CONFIG.timezone, );

      const timeUntilCleanup =  cleanupTime.getTime() - now.getTime();

      setTimeout(async () => {
        await this.performEndOfDayOptimization();
        scheduleNextCleanup(); // Schedule next day
      }, _timeUntilCleanup);
    };

    scheduleNextCleanup();
  }

  private async performEndOfDayOptimization():  Promise<void> {
    logger.info("End of day cache optimization started");

    // Clear temporary caches
    // Optimize Redis memory
    // Pre-warm tomorrow's data
    // Generate cache statistics

    const stats = this.getMetrics();
    logger.info("Daily cache metrics, _stats);
  }

  // ============================================================================
  // METRICS AND UTILITIES
  // ============================================================================

  private recordInvalidationMetrics(
    startTime:  number, _event:  InvalidationEvent, _isError =  false, ):  void {
    const responseTime = Date.now() - startTime;
    this.responseTimeBuffer.push(responseTime);

    this.metrics.totalInvalidations++;

    if (event.businessContext?.isBusinessHours) {
      this.metrics.businessHourInvalidations++;
    }

    if (event.businessContext?.isPeakHours) {
      this.metrics.peakHourInvalidations++;
    }

    // Calculate average invalidation time
    if (this.responseTimeBuffer.length > 0) {
      const sum = this.responseTimeBuffer.reduce((a, _b) => a + b, 0);
      this.metrics.averageInvalidationTime =
        sum / this.responseTimeBuffer.length;

      // Keep buffer manageable
      if (this.responseTimeBuffer.length > 100) {
        this.responseTimeBuffer = this.responseTimeBuffer.slice(-50);
      }
    }
  }

  private generateEventId():  string {
    return `inv_${Date.now()}_${Math.random().toString(36).substr(2, _9)}`;
  }

  private sleep(ms:  number)) => setTimeout(resolve, _ms));
  }

  // ============================================================================
  // PUBLIC API
  // ============================================================================

  getMetrics():  CacheInvalidationMetrics {
    return { ...this.metrics };
  }

  /**
   * Manual cache invalidation for admin use
   */
  async manualInvalidate(
    salonId, _table:  string, _recordId?: string, _priority:  "low" | "medium" | "high" | "critical" = "medium", ):  Promise<void> {
    await this.invalidateCache({
      type, _table, _salonId, _recordId, _priority, metadata:  { manual, _});

    toast.success(`${table}のキャッシュを無効化しました`);
  }

  /**
   * Bulk invalidation for salon data migration or major updates
   */
  async bulkInvalidate(salonId:  string, _tables:  string[])) =>
      this.invalidateCache({
        type: "bulk",
        table,
        salonId,
        priority: "high",
        metadata: { bulk: true },
      }),
    );

    await Promise.all(promises);
    toast.success(
      `${tables.length}個のテーブルのキャッシュを一括無効化しました`,
    );
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let invalidationEngine: SmartCacheInvalidationEngine | null = null;

export function _getInvalidationEngine(): SmartCacheInvalidationEngine {
  if (!invalidationEngine) {
    invalidationEngine = new SmartCacheInvalidationEngine();
  }
  return invalidationEngine;
}

// ============================================================================
// EXPORTS
// ============================================================================

export default SmartCacheInvalidationEngine;
export { JAPANESE_BUSINESS_CONFIG, INVALIDATION_RULES };
