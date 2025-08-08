/**
 * Production Telemetry System
 *
 * Comprehensive monitoring and observability for production environment
 * Integrates with error tracking, performance monitoring, and analytics
 */

import { logger } from "@/lib/logger";

/**
 * Telemetry configuration
 */
interface TelemetryConfig {
  enabled: boolean;
  environment: string;
  salonId?: string;
  userId?: string;
  sessionId: string;
}

/**
 * Performance metrics
 */
interface PerformanceMetrics {
  pageLoad: number;
  apiLatency: number;
  renderTime: number;
  memoryUsage: number;
  errorRate: number;
}

/**
 * Error tracking
 */
interface ErrorEvent {
  message: string;
  stack?: string;
  context: Record<string, unknown>;
  severity: "low" | "medium" | "high" | "critical";
  timestamp: Date;
  userId?: string;
  salonId?: string;
  url?: string;
  userAgent?: string;
}

/**
 * User interaction tracking
 */
interface InteractionEvent {
  action: string;
  category: string;
  label?: string;
  value?: number;
  metadata?: Record<string, unknown>;
}

/**
 * Business metrics
 */
interface BusinessMetrics {
  appointmentsCreated: number;
  clientsRegistered: number;
  transactionsProcessed: number;
  revenueGenerated: number;
  activeUsers: number;
  errorRate: number;
}

class TelemetryService {
  private config: TelemetryConfig;
  private performanceObserver?: PerformanceObserver;
  private errorQueue: ErrorEvent[] = [];
  private metricsBuffer: Map<string, unknown> = new Map();
  private flushInterval?: NodeJS.Timeout;

  constructor() {
    this.config = {
      enabled: process.env.NODE_ENV === "production",
      environment: process.env.NODE_ENV || "development",
      sessionId: this.generateSessionId(),
    };

    if (this.config.enabled) {
      this.initialize();
    }
  }

  /**
   * Initialize telemetry systems
   */
  private initialize(): void {
    // Setup performance monitoring
    this.setupPerformanceMonitoring();

    // Setup error tracking
    this.setupErrorTracking();

    // Setup periodic flush
    this.startMetricsFlush();

    // Log initialization
    logger.info("Telemetry service initialized", {
      environment: this.config.environment,
      sessionId: this.config.sessionId,
    });
  }

  /**
   * Setup performance monitoring
   */
  private setupPerformanceMonitoring(): void {
    if (typeof window !== "undefined" && "PerformanceObserver" in window) {
      try {
        this.performanceObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            this.trackPerformanceEntry(entry);
          }
        });

        // Observe different performance entry types
        this.performanceObserver.observe({
          entryTypes: ["navigation", "resource", "measure", "paint"],
        });
      } catch (error) {
        logger.error("Failed to setup performance monitoring", error);
      }
    }
  }

  /**
   * Setup global error tracking
   */
  private setupErrorTracking(): void {
    if (typeof window !== "undefined") {
      // Track unhandled errors
      window.addEventListener("error", (event) => {
        this.trackError({
          message: event.message,
          stack: event.error?.stack,
          context: {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
          },
          severity: "high",
          timestamp: new Date(),
          url: window.location.href,
          userAgent: navigator.userAgent,
        });
      });

      // Track unhandled promise rejections
      window.addEventListener("unhandledrejection", (event) => {
        this.trackError({
          message: `Unhandled Promise Rejection: ${event.reason}`,
          context: {
            reason: event.reason,
            promise: String(event.promise),
          },
          severity: "high",
          timestamp: new Date(),
          url: window.location.href,
          userAgent: navigator.userAgent,
        });
      });
    }
  }

  /**
   * Track performance entry
   */
  private trackPerformanceEntry(entry: PerformanceEntry): void {
    const metrics: Record<string, unknown> = {
      name: entry.name,
      type: entry.entryType,
      duration: entry.duration,
      startTime: entry.startTime,
    };

    // Add specific metrics based on entry type
    if (entry.entryType === "navigation" && "loadEventEnd" in entry) {
      const navEntry = entry as PerformanceNavigationTiming;
      metrics.pageLoadTime = navEntry.loadEventEnd - navEntry.fetchStart;
      metrics.domContentLoadedTime =
        navEntry.domContentLoadedEventEnd - navEntry.fetchStart;
      metrics.ttfb = navEntry.responseStart - navEntry.fetchStart;
    }

    this.metricsBuffer.set(`perf_${entry.entryType}_${Date.now()}`, metrics);
  }

  /**
   * Start periodic metrics flush
   */
  private startMetricsFlush(): void {
    // Flush metrics every 30 seconds
    this.flushInterval = setInterval(() => {
      this.flushMetrics();
    }, 30000);
  }

  /**
   * Flush accumulated metrics
   */
  private async flushMetrics(): Promise<void> {
    if (this.metricsBuffer.size === 0 && this.errorQueue.length === 0) {
      return;
    }

    try {
      const payload = {
        sessionId: this.config.sessionId,
        environment: this.config.environment,
        timestamp: new Date().toISOString(),
        metrics: Array.from(this.metricsBuffer.entries()).map(
          ([key, value]) => ({
            key,
            value,
          }),
        ),
        errors: [...this.errorQueue],
        metadata: {
          salonId: this.config.salonId,
          userId: this.config.userId,
          userAgent:
            typeof navigator !== "undefined" ? navigator.userAgent : undefined,
          url: typeof window !== "undefined" ? window.location.href : undefined,
        },
      };

      // Send to monitoring endpoint
      await this.sendTelemetry(payload);

      // Clear buffers after successful send
      this.metricsBuffer.clear();
      this.errorQueue = [];
    } catch (error) {
      logger.error("Failed to flush telemetry", error);
    }
  }

  /**
   * Send telemetry data
   */
  private async sendTelemetry(payload: unknown): Promise<void> {
    // In production, this would send to your monitoring service
    // For now, just log it
    logger.info("Telemetry data", payload);

    // Example: Send to monitoring endpoint
    // await fetch('/api/telemetry', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(payload)
    // })
  }

  /**
   * Generate session ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Track custom metric
   */
  public trackMetric(
    name: string,
    value: number,
    metadata?: Record<string, unknown>,
  ): void {
    if (!this.config.enabled) return;

    this.metricsBuffer.set(`custom_${name}_${Date.now()}`, {
      name,
      value,
      metadata,
      timestamp: new Date().toISOString(),
    });

    logger.info(`Metric tracked: ${name}`, { value, metadata });
  }

  /**
   * Track error
   */
  public trackError(error: ErrorEvent): void {
    if (!this.config.enabled) return;

    // Add context
    error.userId = error.userId || this.config.userId;
    error.salonId = error.salonId || this.config.salonId;

    this.errorQueue.push(error);

    // Log critical errors immediately
    if (error.severity === "critical") {
      this.flushMetrics();
    }

    logger.error("Error tracked", error);
  }

  /**
   * Track user interaction
   */
  public trackInteraction(event: InteractionEvent): void {
    if (!this.config.enabled) return;

    this.metricsBuffer.set(`interaction_${event.action}_${Date.now()}`, {
      ...event,
      timestamp: new Date().toISOString(),
      sessionId: this.config.sessionId,
    });

    logger.info("Interaction tracked", event);
  }

  /**
   * Track business metric
   */
  public trackBusinessMetric(
    metric: keyof BusinessMetrics,
    value: number,
  ): void {
    if (!this.config.enabled) return;

    this.trackMetric(`business.${metric}`, value, {
      salonId: this.config.salonId,
      userId: this.config.userId,
    });
  }

  /**
   * Track page view
   */
  public trackPageView(
    pageName: string,
    metadata?: Record<string, unknown>,
  ): void {
    if (!this.config.enabled) return;

    this.trackInteraction({
      action: "page_view",
      category: "navigation",
      label: pageName,
      metadata,
    });
  }

  /**
   * Track API call
   */
  public trackApiCall(
    endpoint: string,
    method: string,
    duration: number,
    success: boolean,
  ): void {
    if (!this.config.enabled) return;

    this.trackMetric("api.latency", duration, {
      endpoint,
      method,
      success,
    });

    if (!success) {
      this.trackMetric("api.error_rate", 1, { endpoint, method });
    }
  }

  /**
   * Set user context
   */
  public setUserContext(userId: string, salonId: string): void {
    this.config.userId = userId;
    this.config.salonId = salonId;

    logger.info("User context set", { userId, salonId });
  }

  /**
   * Clear user context
   */
  public clearUserContext(): void {
    this.config.userId = undefined;
    this.config.salonId = undefined;

    logger.info("User context cleared");
  }

  /**
   * Measure performance
   */
  public measurePerformance<T>(name: string, fn: () => T): T {
    if (!this.config.enabled) return fn();

    const startTime = performance.now();

    try {
      const result = fn();
      const duration = performance.now() - startTime;

      this.trackMetric(`performance.${name}`, duration);

      return result;
    } catch (error) {
      const duration = performance.now() - startTime;

      this.trackError({
        message: `Performance measurement failed: ${name}`,
        context: { duration, error },
        severity: "medium",
        timestamp: new Date(),
      });

      throw error;
    }
  }

  /**
   * Cleanup
   */
  public destroy(): void {
    if (this.performanceObserver) {
      this.performanceObserver.disconnect();
    }

    if (this.flushInterval) {
      clearInterval(this.flushInterval);
    }

    // Final flush
    this.flushMetrics();

    logger.info("Telemetry service destroyed");
  }
}

// Export singleton instance
export const telemetry = new TelemetryService();

// Export types
export type {
  TelemetryConfig,
  PerformanceMetrics,
  ErrorEvent,
  InteractionEvent,
  BusinessMetrics,
};
