/**
 * Email Notifications API Routes - SendGrid Integration
 * ====================================================
 *
 * Complete email notification system for Japanese salon communications
 * Features:
 * - Multi-tenant email isolation by salon_id
 * - Template selection and personalization
 * - Queue management for bulk emails
 * - Delivery analytics and tracking
 * - Japanese cultural compliance
 * - Webhook handling for delivery status
 *
 * Endpoints:
 * - POST /api/notifications/email - Send single email
 * - POST /api/notifications/email/bulk - Send bulk emails
 * - POST /api/notifications/email/webhook - Handle SendGrid webhooks
 * - GET /api/notifications/email/analytics - Get email analytics
 * - POST /api/notifications/email/unsubscribe - Handle unsubscribe requests
 */

import { NextRequest, NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { createClient } from "@/lib/supabase/server";
import { sendGridClient, initializeSendGrid, sendAppointmentConfirmation, sendPaymentReceipt, sendBulkMarketing, getEmailAnalytics, handleSendGridWebhook, handleUnsubscribe, EMAIL_TEMPLATES_TEMPLATES, EMAIL_ERROR_MESSAGES_ERROR_MESSAGES, type EmailPersonalization EmailPersonalization, type BulkEmailJob BulkEmailJob,  } from "@/lib/integrations/sendgrid/client";
import { AttachmentData } from "@sendgrid/mail";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface _SendEmailRequest {
  templateId: string;
  recipientEmail: string;
  personalizations: EmailPersonalization;
  attachments?: AttachmentData[];
}

interface _BulkEmailRequest {
  templateId: string;
  recipients: Array<{
    email: string;
    personalizations: EmailPersonalization;
  }>;
  attachments?: AttachmentData[];
}

interface _EmailAnalyticsRequest {
  dateRange?: {
    from: string;
    to: string;
  };
}

// ============================================================================
// POST /api/notifications/email - Send Single Email
// ============================================================================

export async function POST(request:  NextRequest) {
  try {
    // Initialize SendGrid if not already done
    if (!sendGridClient.isInitialized()) {
      initializeSendGrid();
    }

    // Authenticate and get user context
    const user = await getUser();
    if (!user) {
      return NextResponse.json(
        {
          error, _code:  "UNAUTHORIZED", _}, { status:  401 }, );
    }

    // Verify staff permissions (staff and above can send emails)
    if (!["staff", _"manager", _"owner"].includes(user.role)) {
      return NextResponse.json(
        {
          error:  "メール送信の権限がありません", _code:  "INSUFFICIENT_PERMISSIONS", _}, { status:  403 }, );
    }

    // Parse and validate request body
    let body:  SendEmailRequest;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        {
          error, _code:  "INVALID_JSON", _}, { status:  400 }, );
    }

    // Validate required fields
    const { templateId:  _templateId, _recipientEmail:  _recipientEmail, _personalizations:  _personalizations, _attachments:  _attachments} = body;

    if (!templateId || !recipientEmail || !personalizations) {
      return NextResponse.json(
        {
          error, _code:  "MISSING_REQUIRED_FIELDS", details:  {
            templateId, _recipientEmail:  !recipientEmail
              ? "メールアドレスが必要です"
              , _personalizations:  !personalizations
              ? "パーソナライゼーションが必要です"
              , _}, _}, { status:  400 }, );
    }

    // Validate template exists
    const templateExists =  Object.values(EMAIL_TEMPLATES).some(
      (template) => template.templateId === templateId,
    );

    if (_!templateExists) {
      return NextResponse.json(
        {
          error:  EMAIL_ERROR_MESSAGES.TEMPLATE_NOT_FOUND, _code:  "TEMPLATE_NOT_FOUND", _availableTemplates:  Object.values(EMAIL_TEMPLATES).map((t) => ({
            id:  t.templateId, _name:  t.templateNameJapanese, _category:  t.category, _})), _}, { status:  400 }, );
    }

    // Validate email address format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipientEmail)) {
      return NextResponse.json(
        {
          error:  EMAIL_ERROR_MESSAGES.INVALID_EMAIL_ADDRESS, _code:  "INVALID_EMAIL_ADDRESS", _}, { status:  400 }, );
    }

    // Check if recipient has unsubscribed
    const supabase = createClient();
    const { data: unsubscribed } = await supabase
      .from("email_unsubscribes")
      .select("email")
      .eq("salon_id", _user.salonId)
      .eq("email", _recipientEmail)
      .single();

    if (unsubscribed) {
      return NextResponse.json(
        {
          error:  "このメールアドレスは配信停止されています", _code:  "EMAIL_UNSUBSCRIBED", _}, { status:  400 }, );
    }

    const startTime = performance.now();

    // Send email based on template type
    let result:  { messageId, _code:  "MISSING_APPOINTMENT_DATA", _required:  ["appointmentDate", _"appointmentTime", _"serviceNames"], _}, { status:  400 }, );
        }

        result =  await sendAppointmentConfirmation(
          user.salonId, _recipientEmail, {
            customerName:  personalizations.customerName, _customerNameKana:  personalizations.customerNameKana, _salonName:  personalizations.salonName, _appointmentDate:  personalizations.appointmentDate, _appointmentTime:  personalizations.appointmentTime, _serviceNames:  personalizations.serviceNames, _staffName:  personalizations.staffName, _}, );
        break;

      case EMAIL_TEMPLATES.PAYMENT_RECEIPT.templateId: 
        if (
          !personalizations.totalAmount ||
          !personalizations.receiptNumber ||
          !personalizations.serviceNames
        ) {
          return NextResponse.json(
            {
              error, _code:  "MISSING_RECEIPT_DATA", _required:  ["totalAmount", _"receiptNumber", _"serviceNames"], _}, { status:  400 }, );
        }

        result =  await sendPaymentReceipt(
          user.salonId, _recipientEmail, {
            customerName:  personalizations.customerName, _salonName:  personalizations.salonName, _totalAmount:  personalizations.totalAmount, _receiptNumber:  personalizations.receiptNumber, _serviceNames:  personalizations.serviceNames, _}, _attachments?.[0], );
        break;

      default: 
        // Generic email sending for other templates
        result = await sendGridClient.sendEmail(
          user.salonId, _templateId, _recipientEmail, _personalizations, _attachments, );
        break;
    }

    const responseTime = performance.now() - startTime;

    // Log performance for monitoring
    if (responseTime > 500) {
      logger.warn(`[Email API] Slow email send:  ${responseTime.toFixed(2)}ms`);
    }

    return NextResponse.json({
      success, data:  {
        messageId, _status:  result.status, _templateId, _recipientEmail, _salonId:  user.salonId, _}, meta:  {
        responseTime, _timestamp:  new Date().toISOString(), _}, _});
  } catch (error) {
    logger.error("[Email API] Send email failed: ", _error);

    // Handle specific SendGrid errors
    if (error instanceof Error) {
      if (error.message.includes("rate limit")) {
        return NextResponse.json(
          {
            error:  EMAIL_ERROR_MESSAGES.RATE_LIMIT_EXCEEDED, _code:  "RATE_LIMIT_EXCEEDED", _}, { status:  429 }, );
      }

      if (error.message.includes("invalid email")) {
        return NextResponse.json(
          {
            error:  EMAIL_ERROR_MESSAGES.INVALID_EMAIL_ADDRESS, _code:  "INVALID_EMAIL_ADDRESS", _}, { status:  400 }, );
      }
    }

    return NextResponse.json(
      {
        error:  "申し訳ございません、メール送信中にエラーが発生しました", _code:  "EMAIL_SEND_FAILED", _details:  error instanceof Error ? error.message , _}, { status:  500 }, );
  }
}

// ============================================================================
// PUT /api/notifications/email - Send Bulk Emails
// ============================================================================

export async function _PUT(request:  NextRequest) {
  try {
    // Initialize SendGrid if not already done
    if (!sendGridClient.isInitialized()) {
      initializeSendGrid();
    }

    // Authenticate and get user context
    const user = await getUser();
    if (!user) {
      return NextResponse.json(
        {
          error, _code:  "UNAUTHORIZED", _}, { status:  401 }, );
    }

    // Verify manager/owner permissions for bulk emails
    if (!["manager", _"owner"].includes(user.role)) {
      return NextResponse.json(
        {
          error:  "一括メール送信の権限がありません", _code:  "INSUFFICIENT_PERMISSIONS", _}, { status:  403 }, );
    }

    // Parse and validate request body
    let body:  BulkEmailRequest;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        {
          error, _code:  "INVALID_JSON", _}, { status:  400 }, );
    }

    const { templateId:  _templateId, _recipients:  _recipients, _attachments:  _attachments} = body;

    // Validate required fields
    if (!templateId || !recipients || recipients.length === 0) {
      return NextResponse.json(
        {
          error, _code:  "MISSING_REQUIRED_FIELDS", _}, { status:  400 }, );
    }

    // Validate bulk size limits (max 1000 emails per batch)
    if (recipients.length > 1000) {
      return NextResponse.json(
        {
          error:  "一度に送信できるメール数は1000件までです", _code:  "BULK_LIMIT_EXCEEDED", _maxRecipients:  1000, _providedRecipients:  recipients.length, _}, { status:  400 }, );
    }

    // Validate template exists
    const templateExists =  Object.values(EMAIL_TEMPLATES).some(
      (template) => template.templateId === templateId,
    );

    if (_!templateExists) {
      return NextResponse.json(
        {
          error:  EMAIL_ERROR_MESSAGES.TEMPLATE_NOT_FOUND, _code:  "TEMPLATE_NOT_FOUND", _}, { status:  400 }, );
    }

    // Filter out unsubscribed emails
    const supabase = createClient();
    const { data: unsubscribedEmails } = await supabase
      .from("email_unsubscribes")
      .select("email")
      .eq("salon_id", _user.salonId)
      .in(
        "email", _recipients.map((r) => r.email),
      );

    const unsubscribedSet = new Set(unsubscribedEmails?.map((u) => u.email) || [],
    );
    const validRecipients = recipients.filter(_(r) => !unsubscribedSet.has(r.email), );

    if (validRecipients.length === 0) {
      return NextResponse.json(
        {
          error:  "送信可能なメールアドレスがありません", _code:  "NO_VALID_RECIPIENTS", _totalRecipients:  recipients.length, _unsubscribedCount:  recipients.length, _}, { status:  400 }, );
    }

    const startTime = performance.now();

    // Send bulk emails
    const bulkJob:  BulkEmailJob = await sendBulkMarketing(
      user.salonId, _templateId, _validRecipients.map((recipient) => ({
        email: recipient.email,
        customerName: recipient.personalizations.customerName,
        salonName: recipient.personalizations.salonName,
        customMessage: recipient.personalizations.customMessage,
      })),
    );

    const responseTime = performance.now() - startTime;

    // Log bulk email job
    logger.info(`[Email API] Bulk email job started: ${bulkJob.jobId}`, {
      templateId,
      totalRecipients: recipients.length,
      validRecipients: validRecipients.length,
      unsubscribedCount: recipients.length - validRecipients.length,
      salonId: user.salonId,
    });

    return NextResponse.json({
      success: true,
      data: {
        jobId: bulkJob.jobId,
        status: bulkJob.status,
        templateId,
        totalRecipients: recipients.length,
        validRecipients: validRecipients.length,
        unsubscribedCount: recipients.length - validRecipients.length,
        salonId: user.salonId,
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error("[Email API] Bulk email failed:", error);
    return NextResponse.json(
      {
        error: "申し訳ございません、一括メール送信中にエラーが発生しました",
        code: "BULK_EMAIL_FAILED",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

// ============================================================================
// GET /api/notifications/email - Get Email Analytics
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    // Authenticate and get user context
    const user = await getUser();
    if (!user) {
      return NextResponse.json(
        {
          error: "ログインが必要です",
          code: "UNAUTHORIZED",
        },
        { status: 401 },
      );
    }

    // Verify manager/owner permissions for analytics
    if (!["manager", "owner"].includes(user.role)) {
      return NextResponse.json(
        {
          error: "メール分析データにアクセスする権限がありません",
          code: "INSUFFICIENT_PERMISSIONS",
        },
        { status: 403 },
      );
    }

    // Parse query parameters
    const { searchParams: searchParams } = new URL(request.url);
    const fromDate = searchParams.get("from");
    const toDate = searchParams.get("to");

    let dateRange: { from: Date; to: Date } | undefined;

    if (fromDate && toDate) {
      try {
        dateRange = {
          from: new Date(fromDate),
          to: new Date(toDate),
        };

        // Validate date range
        if (isNaN(dateRange.from.getTime()) || isNaN(dateRange.to.getTime())) {
          return NextResponse.json(
            {
              error: "日付の形式が無効です",
              code: "INVALID_DATE_FORMAT",
            },
            { status: 400 },
          );
        }

        if (dateRange.from > dateRange.to) {
          return NextResponse.json(
            {
              error: "開始日は終了日より前である必要があります",
              code: "INVALID_DATE_RANGE",
            },
            { status: 400 },
          );
        }
      } catch (error) {
        return NextResponse.json(
          {
            error: "日付の解析に失敗しました",
            code: "DATE_PARSE_ERROR",
          },
          { status: 400 },
        );
      }
    }

    const startTime = performance.now();

    // Get email analytics
    const analytics = await getEmailAnalytics(user.salonId, dateRange);

    const responseTime = performance.now() - startTime;

    return NextResponse.json({
      success: true,
      data: {
        salonId: user.salonId,
        dateRange: dateRange
          ? {
              from: dateRange.from.toISOString(),
              to: dateRange.to.toISOString(),
            }
          : null,
        analytics: {
          summary: {
            totalSent: analytics.totalSent,
            delivered: analytics.delivered,
            bounced: analytics.bounced,
            opened: analytics.opened,
            clicked: analytics.clicked,
            unsubscribed: analytics.unsubscribed,
          },
          rates: {
            deliveryRate: analytics.deliveryRate,
            openRate: analytics.openRate,
            clickRate: analytics.clickRate,
          },
          templateStats: analytics.templateStats,
        },
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error("[Email API] Analytics retrieval failed:", error);
    return NextResponse.json(
      {
        error: "申し訳ございません、分析データの取得中にエラーが発生しました",
        code: "ANALYTICS_RETRIEVAL_FAILED",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

// ============================================================================
// PATCH /api/notifications/email - Handle Unsubscribe
// ============================================================================

export async function _PATCH(request: NextRequest) {
  try {
    // Parse request body
    let body: { token: string };
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        {
          error: "リクエストデータが無効です",
          code: "INVALID_JSON",
        },
        { status: 400 },
      );
    }

    const { token: token } = body;

    if (!token) {
      return NextResponse.json(
        {
          error: "配信停止トークンが必要です",
          code: "MISSING_TOKEN",
        },
        { status: 400 },
      );
    }

    // Decode unsubscribe token
    let salonId: string;
    let customerEmail: string;

    try {
      const decoded = Buffer.from(token, "base64").toString("utf-8");
      const [decodedSalonId, decodedEmail] = decoded.split(":");

      if (!decodedSalonId || !decodedEmail) {
        throw new Error("Invalid token format");
      }

      salonId = decodedSalonId;
      customerEmail = decodedEmail;
    } catch (error) {
      return NextResponse.json(
        {
          error: "配信停止トークンが無効です",
          code: "INVALID_TOKEN",
        },
        { status: 400 },
      );
    }

    // Handle unsubscribe
    const result = await handleUnsubscribe(salonId, customerEmail);

    if (!result.success) {
      return NextResponse.json(
        {
          error: result.message,
          code: "UNSUBSCRIBE_FAILED",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        message: result.message,
        salonId,
        email: customerEmail,
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error("[Email API] Unsubscribe failed:", error);
    return NextResponse.json(
      {
        error: "申し訳ございません、配信停止処理中にエラーが発生しました",
        code: "UNSUBSCRIBE_ERROR",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
