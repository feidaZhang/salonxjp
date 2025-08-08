/**
 * SalonX Integration Hub - Main Export Module
 * ===========================================
 *
 * Centralized exports for all SalonX system integrations
 * This module provides a single entry point for accessing all integration functionality
 *
 * Integration Systems:
 * - POS Integration: Service/product selection, inventory deduction, transaction processing
 * - Appointments Integration: Service-based scheduling, staff assignments, duration calculation
 * - Staff Integration: Service specializations, commission tracking, performance metrics
 * - Settings Integration: Tax configuration, pricing rules, business rule management
 * - Real-time Sync: Cross-system synchronization and monitoring
 * - Orchestration: Complex workflow coordination across all systems
 * - SendGrid Email: Professional email communications with Japanese templates
 * - LINE Integration: Messaging API for customer communication with Japanese templates
 *
 * Features:
 * - Multi-tenant isolation via RLS
 * - Japanese cultural compliance
 * - Performance optimization <200ms average response time
 * - Comprehensive error handling with Japanese messages
 * - Real-time synchronization across all systems
 * - Professional naming conventions (no Marvel references)
 */

// = , _getAvailableProducts, _validateTransactionItems, _calculateTransactionPreview, _processInventoryDeduction, _// Utility functions
  formatPOSPrice, _formatDuration, _getStockStatusText, _getStockStatusColor, _// Types
  type POSServiceSelection, _type POSProductSelection, _type TransactionItemValidation, _type POSTransactionPreview, _// Constants
  POS_INTEGRATION_TERMS, _POS_ERROR_MESSAGES, _} from "./pos-integration";

// = , _getStaffServiceCapabilities, _generateAppointmentEstimate, _getAvailableTimeSlots, _// Utility functions
  formatAppointmentDuration, _calculateEndTime, _formatSkillLevel, _// Types
  type ServiceBasedAppointment, _type StaffServiceCapability, _type AppointmentServiceEstimate, _type CalendarTimeSlot, _type ServiceDurationCalculation, _// Constants
  APPOINTMENTS_INTEGRATION_TERMS, _APPOINTMENTS_ERROR_MESSAGES, _} from "./appointments-integration";

// = , _updateStaffServiceAssignment, _getStaffServiceAssignments, _getStaffServicePerformance, _calculateCommissionPreview, _getStaffSpecializationSummary, _generateServiceCompetencyMatrix, _// Utility functions
  formatSkillLevel as formatStaffSkillLevel, _formatPerformanceRating, _formatCertificationStatus, _getPerformanceScoreColor, _// Types
  type StaffServiceAssignment, _type StaffServicePerformance, _type CommissionPreview, _type StaffSpecializationSummary, _type ServiceCompetencyMatrix, _// Constants
  STAFF_INTEGRATION_TERMS, _STAFF_ERROR_MESSAGES, _} from "./staff-integration";

// = , _applyTaxToPrice, _getActivePricingRules, _applyPricingRules, _getInventoryBusinessRules, _checkInventoryRules, _getServiceCategoryConfigurations, _updateServiceCategoryConfiguration, _// Utility functions
  formatTaxRate, _formatPriceWithTax, _getAlertLevelColor, _getPricingTierName, _// Types
  type BusinessTaxConfiguration, _type PricingStrategyRule, _type PricingCondition, _type InventoryBusinessRule, _type InventoryAction, _type ServiceCategoryConfiguration, _type AppointmentBusinessRule, _type BusinessRuleCondition, _type BusinessRuleAction, _// Constants
  SETTINGS_INTEGRATION_TERMS, _SETTINGS_ERROR_MESSAGES, _} from "./settings-integration";

// = , _getSyncManager, _initializeSyncManager, _// Utility functions
  formatSyncLatency, _getHealthStatusColor, _formatNotificationType, _// Types
  type SyncEvent, _type SystemSyncHandler, _type SyncHealthStatus, _type CrossSystemNotification, _// Constants
  SYNC_TERMS, _SYNC_ERROR_MESSAGES, _} from "../realtime/cross-system-sync";

// = , _getIntegrationMonitor, _initializeIntegrationMonitoring, _// Utility functions
  formatHealthStatus, _getHealthStatusColor as getMonitoringHealthStatusColor, _formatAlertSeverity, _// Types
  type IntegrationHealth, _type PerformanceMetric, _type IntegrationAlert, _type DataConsistencyCheck, _type DataInconsistency, _type SystemRecoveryAction, _// Constants
  MONITORING_TERMS, _MONITORING_ERROR_MESSAGES, _} from "../realtime/integration-monitoring";

// = , _getIntegrationOrchestrator, _initializeIntegrationOrchestrator, _// Utility functions
  formatWorkflowStatus, _getWorkflowStatusColor, _// Types
  type CompleteTransactionWorkflow, _type WorkflowItem, _type WorkflowStep, _type AppointmentBookingWorkflow, _type BulkPricingUpdateWorkflow, _type StaffOnboardingWorkflow, _// Constants
  ORCHESTRATION_TERMS, _ORCHESTRATION_ERROR_MESSAGES, _} from "./integration-orchestrator";

// = , _initializeSendGrid, _// Email sending functions
  sendAppointmentConfirmation, _sendPaymentReceipt, _sendBulkMarketing, _// Analytics and tracking
  getEmailAnalytics, _handleSendGridWebhook, _handleUnsubscribe, _// Analytics engine
  getEmailAnalyticsDashboard, _getBasicEmailMetrics, _exportEmailAnalytics, _// Types
  type EmailTemplate, _type EmailPersonalization, _type EmailDeliveryStatus, _type EmailAnalytics, _type BulkEmailJob, _type EmailMetrics, _type EmailRates, _type TemplatePerformance, _type EmailAnalyticsDashboard, _type EmailInsight, _type EmailRecommendation, _// Constants
  EMAIL_TEMPLATES, _EMAIL_TERMS, _EMAIL_ERROR_MESSAGES, _} from "./sendgrid/client";

export {
  // Analytics engine
  emailAnalyticsEngine, _// Analytics constants
  ANALYTICS_TERMS, _ANALYTICS_ERROR_MESSAGES, _} from "./sendgrid/analytics";

// = , _createLINEClient, _validateLINEConfig, _// Client types
  type LINEConfig, _type LINEMessage, _type LINEResponse, _type FlexMessage, _type MessageTemplate, _type QuickReply, _type RateLimitStatus, _// Client constants and error messages
  LINE_ERROR_MESSAGES, _LINE_MESSAGE_LIMITS, _LINE_INTEGRATION_TERMS, _} from "./line/client";

// LINE Template exports
export {
  // Message templates
  createAppointmentConfirmationMessage, _createAppointmentConfirmationText, _createAppointmentReminderMessage, _createAppointmentReminderText, _createPaymentConfirmationMessage, _createServiceCompletionMessage, _createAppointmentQuickReplies, _createServiceFeedbackQuickReplies, _createAppointmentActions, _createServiceBookingActions, _validateMessageTemplate, _// Template data types
  type AppointmentData, _type PaymentData, _type ServiceData, _type ReminderData, _type PromotionData, _// Template constants
  LINE_TEMPLATE_TERMS, _LINE_TEMPLATE_ERROR_MESSAGES, _MESSAGE_COLORS, _} from "./line/templates";

// LINE Webhook exports
export {
  // Webhook handling
  LINEWebhookHandler, _createLINEWebhookHandler, _validateLINEWebhookSignature, _// Webhook types
  type LINEWebhookEvent, _type LINEWebhookBody, _type ProcessedEvent, _type WebhookError, _type WebhookProcessingResult, _type WebhookAuditLog, _// Webhook constants
  WEBHOOK_ERROR_MESSAGES, _WEBHOOK_INTEGRATION_TERMS, _} from "./line/webhooks";

// ============================================================================
// CONVENIENCE FUNCTIONS
// ============================================================================

/**
 * Initialize all integration systems for a salon
 * This is the recommended way to set up integrations
 */
export async function _initializeAllIntegrations(salonId:  string), );

    // Initialize systems in parallel
    const [syncManager, monitor, _orchestrator] =  await Promise.all([
      initializeSyncManager(salonId), _initializeIntegrationMonitoring(salonId), _initializeIntegrationOrchestrator(salonId), _]);

    logger.info("[Integration Hub] All integrations initialized successfully");

    return {
      syncManager, _monitor, _orchestrator, _};
  } catch (error) {
    logger.error(
      "[Integration Hub] Failed to initialize integrations: ", _error, );
    throw new Error("統合システムの初期化に失敗しました");
  }
}

/**
 * Get integration system health summary
 */
export function _getIntegrationHealthSummary():  {
  overallStatus) => s.status === "healthy",
    ).length;
    const degradedCount = healthStatuses.filter(_(s) => s.status === "degraded",
    ).length;
    const criticalCount = healthStatuses.filter(_(s) => s.status === "critical",
    ).length;

    let overallStatus: "healthy" | "degraded" | "critical" = "healthy";
    if (criticalCount > 0) {
      overallStatus = "critical";
    } else if (degradedCount > 0) {
      overallStatus = "degraded";
    }

    return {
      overallStatus,
      systemCount: healthStatuses.length,
      healthyCount,
      degradedCount,
      criticalCount,
    };
  } catch (error) {
    logger.error("[Integration Hub] Error getting health summary:", error);
    return {
      overallStatus: "critical",
      systemCount: 0,
      healthyCount: 0,
      degradedCount: 0,
      criticalCount: 0,
    };
  }
}

/**
 * Execute a complete POS transaction with full integration
 * Convenience function for the most common workflow
 */
export async function _executeCompleteTransaction(
  salonId: string,
  transactionData: {
    customerId: string;
    staffId: string;
    items: Array<{
      itemId: string;
      itemType: "service" | "product";
      quantity: number;
      staffId?: string;
    }>;
    paymentMethod: string;
    appointmentDate?: Date;
  },
): Promise<CompleteTransactionWorkflow> {
  try {
    const orchestrator = await initializeIntegrationOrchestrator(salonId);
    return await orchestrator.executeCompleteTransactionWorkflow(
      transactionData,
    );
  } catch (error) {
    logger.error("[Integration Hub] Complete transaction failed:", error);
    throw new Error("取引処理に失敗しました");
  }
}

/**
 * Execute a complete appointment booking with full integration
 * Convenience function for appointment workflows
 */
export async function _executeCompleteAppointmentBooking(
  salonId: string,
  appointmentData: {
    customerId: string;
    staffId: string;
    serviceId: string;
    appointmentDate: Date;
    startTime: string;
    notes?: string;
  },
): Promise<AppointmentBookingWorkflow> {
  try {
    const orchestrator = await initializeIntegrationOrchestrator(salonId);
    return await orchestrator.executeAppointmentBookingWorkflow(
      appointmentData,
    );
  } catch (error) {
    logger.error("[Integration Hub] Appointment booking failed:", error);
    throw new Error("予約処理に失敗しました");
  }
}

/**
 * Send LINE message with automatic template selection and Japanese compliance
 * Convenience function for common messaging workflows
 */
export async function _sendLINEMessage(
  salonId: string,
  userId: string,
  messageType:
    | "appointment_confirmation"
    | "appointment_reminder"
    | "payment_confirmation"
    | "service_completion"
    | "text",
  data: AppointmentData | PaymentData | ServiceData | ReminderData | string,
  config?: {
    channelAccessToken: string;
    channelSecret: string;
  },
): Promise<LINEResponse> {
  try {
    if (!config?.channelAccessToken || !config?.channelSecret) {
      throw new Error("LINE設定が不正です");
    }

    // Create LINE client
    const lineClient = createLINEClient({
      channelAccessToken: config.channelAccessToken,
      channelSecret: config.channelSecret,
      salonId,
      rateLimitSettings: {
        maxMessagesPerHour: 100,
        maxMessagesPerDay: 500,
        maxMessagesPerMonth: 1000,
      },
    });

    // Send message based on type
    switch (messageType) {
      case "appointment_confirmation": {
        const appointmentData = data as AppointmentData;
        const message = createAppointmentConfirmationMessage(appointmentData);
        const quickReplies = createAppointmentQuickReplies();
        return await lineClient.sendFlexMessage(userId, message, quickReplies);
      }

      case "appointment_reminder": {
        const reminderData = data as ReminderData;
        const messageText = createAppointmentReminderText(reminderData);
        return await lineClient.sendTextMessage(userId, messageText);
      }

      case "payment_confirmation": {
        const paymentData = data as PaymentData;
        const message = createPaymentConfirmationMessage(paymentData);
        return await lineClient.sendFlexMessage(userId, message);
      }

      case "service_completion": {
        const serviceData = data as ServiceData;
        const message = createServiceCompletionMessage(serviceData);
        const quickReplies = createServiceFeedbackQuickReplies();
        return await lineClient.sendFlexMessage(userId, message, quickReplies);
      }

      case "text": {
        const messageText = data as string;

        // Validate Japanese compliance
        const validation = validateMessageTemplate(messageText);
        if (!validation.isValid) {
          logger.warn(
            "[LINE Integration] Cultural compliance violations:",
            validation.violations,
          );
        }

        return await lineClient.sendTextMessage(userId, messageText);
      }

      default:
        throw new Error(
          `サポートされていないメッセージタイプです: ${messageType}`,
        );
    }
  } catch (error) {
    logger.error("[Integration Hub] LINE message sending failed:", error);
    throw new Error("LINEメッセージの送信に失敗しました");
  }
}

/**
 * Send email notification with automatic template selection and Japanese compliance
 * Convenience function for common email workflows
 */
export async function _sendEmailNotification(
  salonId: string,
  recipientEmail: string,
  messageType:
    | "appointment_confirmation"
    | "appointment_reminder"
    | "payment_receipt"
    | "welcome_customer"
    | "service_feedback",
  data: {
    customerName: string;
    customerNameKana?: string;
    salonName: string;
    appointmentDate?: string;
    appointmentTime?: string;
    serviceNames?: string[];
    staffName?: string;
    totalAmount?: number;
    receiptNumber?: string;
    customMessage?: string;
  },
): Promise<{ messageId: string; status: "sent" | "failed" }> {
  try {
    // Initialize SendGrid if not already done
    if (!sendGridClient.isInitialized()) {
      initializeSendGrid();
    }

    // Prepare personalizations
    const personalizations: EmailPersonalization = {
      ...data,
      unsubscribeUrl: "", // Will be generated by client
    };

    // Map message types to template IDs
    const templateMap: Record<string, string> = {
      appointment_confirmation:
        EMAIL_TEMPLATES.APPOINTMENT_CONFIRMATION.templateId,
      appointment_reminder: EMAIL_TEMPLATES.APPOINTMENT_REMINDER.templateId,
      payment_receipt: EMAIL_TEMPLATES.PAYMENT_RECEIPT.templateId,
      welcome_customer: EMAIL_TEMPLATES.WELCOME_CUSTOMER.templateId,
      service_feedback: EMAIL_TEMPLATES.SERVICE_FEEDBACK.templateId,
    };

    const templateId = templateMap[messageType];
    if (!templateId) {
      throw new Error(
        `サポートされていないメッセージタイプです: ${messageType}`,
      );
    }

    // Send email based on type
    switch (messageType) {
      case "appointment_confirmation":
        if (
          !data.appointmentDate ||
          !data.appointmentTime ||
          !data.serviceNames
        ) {
          throw new Error("予約確認メールに必要な情報が不足しています");
        }
        return await sendAppointmentConfirmation(salonId, recipientEmail, {
          customerName: data.customerName,
          customerNameKana: data.customerNameKana,
          salonName: data.salonName,
          appointmentDate: data.appointmentDate,
          appointmentTime: data.appointmentTime,
          serviceNames: data.serviceNames,
          staffName: data.staffName,
        });

      case "payment_receipt":
        if (!data.totalAmount || !data.receiptNumber || !data.serviceNames) {
          throw new Error("領収書メールに必要な情報が不足しています");
        }
        return await sendPaymentReceipt(salonId, recipientEmail, {
          customerName: data.customerName,
          salonName: data.salonName,
          totalAmount: data.totalAmount,
          receiptNumber: data.receiptNumber,
          serviceNames: data.serviceNames,
        });

      default:
        // Generic email sending for other templates
        return await sendGridClient.sendEmail(
          salonId,
          templateId,
          recipientEmail,
          personalizations,
        );
    }
  } catch (error) {
    logger.error(
      "[Integration Hub] Email notification sending failed:",
      error,
    );
    throw new Error("メール通知の送信に失敗しました");
  }
}

// ============================================================================
// INTEGRATION CONSTANTS
// ============================================================================

/**
 * All Japanese terminology used across integrations
 */
export const _INTEGRATION_TERMS = {
  // System names
  systemIntegration: "システム統合",
  crossSystemSync: "システム間同期",
  dataConsistency: "データ整合性",
  workflowOrchestration: "ワークフローオーケストレーション",

  // Operation types
  transactionProcessing: "取引処理",
  appointmentBooking: "予約受付",
  inventoryManagement: "在庫管理",
  staffManagement: "スタッフ管理",
  settingsConfiguration: "設定構成",

  // Status terms
  systemHealthy: "システム正常",
  systemDegraded: "システム低下",
  systemCritical: "システム重大",
  operationSuccessful: "操作成功",
  operationFailed: "操作失敗",

  // Performance terms
  responseTime: "応答時間",
  throughput: "スループット",
  availability: "可用性",
  reliability: "信頼性",
} as const;

/**
 * All error messages used across integrations
 */
export const _INTEGRATION_ERROR_MESSAGES = {
  SYSTEM_INITIALIZATION_FAILED: "システム初期化に失敗しました",
  INTEGRATION_NOT_AVAILABLE: "統合システムが利用できません",
  DATA_SYNC_FAILED: "データ同期に失敗しました",
  WORKFLOW_EXECUTION_FAILED: "ワークフロー実行に失敗しました",
  SYSTEM_HEALTH_CHECK_FAILED: "システムヘルスチェックに失敗しました",
  CROSS_SYSTEM_COMMUNICATION_ERROR: "システム間通信エラー",
  TENANT_ISOLATION_VIOLATION: "テナント分離違反",
  PERFORMANCE_THRESHOLD_EXCEEDED: "パフォーマンス閾値超過",
} as const;

/**
 * Performance targets for all integrations
 */
export const _INTEGRATION_PERFORMANCE_TARGETS = {
  maxResponseTime: 200, // milliseconds
  maxSyncLatency: 500, // milliseconds
  minAvailability: 0.999, // 99.9%
  maxErrorRate: 0.001, // 0.1%
  maxWorkflowDuration: 1000, // milliseconds for complex workflows
  healthCheckInterval: 30000, // 30 seconds
  cleanupInterval: 3600000, // 1 hour
} as const;

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Type guard for POS service selection
 */
export function _isPOSServiceSelection(
  obj: unknown,
): obj is POSServiceSelection {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "serviceId" in obj &&
    typeof (obj as Record<string, unknown>).serviceId === "string" &&
    "serviceName" in obj &&
    typeof (obj as Record<string, unknown>).serviceName === "string" &&
    "basePrice" in obj &&
    typeof (obj as Record<string, unknown>).basePrice === "number" &&
    "duration" in obj &&
    typeof (obj as Record<string, unknown>).duration === "number" &&
    "staffId" in obj &&
    typeof (obj as Record<string, unknown>).staffId === "string"
  );
}

/**
 * Type guard for workflow step
 */
export function _isWorkflowStep(obj: unknown): obj is WorkflowStep {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "stepId" in obj &&
    typeof (obj as Record<string, unknown>).stepId === "string" &&
    "stepName" in obj &&
    typeof (obj as Record<string, unknown>).stepName === "string" &&
    "status" in obj &&
    typeof (obj as Record<string, unknown>).status === "string" &&
    "rollbackRequired" in obj &&
    typeof (obj as Record<string, unknown>).rollbackRequired === "boolean"
  );
}

/**
 * Type guard for integration health status
 */
export function _isIntegrationHealth(obj: unknown): obj is IntegrationHealth {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "integrationId" in obj &&
    typeof (obj as Record<string, unknown>).integrationId === "string" &&
    "integrationName" in obj &&
    typeof (obj as Record<string, unknown>).integrationName === "string" &&
    "systemA" in obj &&
    typeof (obj as Record<string, unknown>).systemA === "string" &&
    typeof obj.systemB === "string" &&
    ["healthy", "degraded", "critical", "offline"].includes(obj.status)
  );
}

// ============================================================================
// DEFAULT EXPORTS
// ============================================================================

const integrationsApi = {
  // Initialization
  initializeAllIntegrations,

  // Health monitoring
  getIntegrationHealthSummary,

  // Convenience workflows
  executeCompleteTransaction,
  executeCompleteAppointmentBooking,
  sendLINEMessage,
  sendEmailNotification,

  // Constants
  INTEGRATION_TERMS,
  INTEGRATION_ERROR_MESSAGES,
  INTEGRATION_PERFORMANCE_TARGETS,

  // Type guards
  isPOSServiceSelection,
  isWorkflowStep,
  isIntegrationHealth,
};

export default integrationsApi;
