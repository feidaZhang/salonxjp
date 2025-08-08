/**
 * SalonX SendGrid Email Integration Client
 * =====================================
 *
 * Complete SendGrid integration for Japanese salon email communications
 * Features:
 * - Professional email templates with Japanese cultural compliance
 * - Multi-tenant email isolation by salon_id
 * - Delivery tracking and analytics
 * - Bounce/spam handling with automatic retry
 * - Attachment support for receipts and invoices
 * - Japanese Privacy Protection Act compliance
 *
 * Cultural Requirements:
 * - Professional keigo language throughout
 * - お客様 terminology (never customer/client)
 * - YYYY年MM月DD日 date format
 * - ¥ currency formatting with commas
 * - Japanese business email etiquette
 *
 * Technical Requirements: 
 * - Row Level Security isolation by salon_id
 * - Comprehensive error handling with Japanese messages
 * - Performance optimization <500ms response times
 * - Audit trail for email communications
 */

import sgMail, {
  MailDataRequired, _AttachmentData, _ResponseError, _} from "@sendgrid/mail";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/server";
import DOMPurify from "isomorphic-dompurify";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface _EmailTemplate {
  templateId:  string;
  templateName, _EmailTemplate> = {
  APPOINTMENT_CONFIRMATION:  {
    templateId, _templateName:  "Appointment Confirmation", _templateNameJapanese:  "ご予約確認メール", _category:  "appointment", _variables:  [
      "customerName", _"salonName", _"appointmentDate", _"appointmentTime", _"serviceNames", _"staffName", _], _description:  "ご予約いただいた内容の確認メールをお送りします", _}, _APPOINTMENT_REMINDER:  {
    templateId, _templateName:  "Appointment Reminder", _templateNameJapanese:  "ご予約リマインダー", _category:  "appointment", _variables:  [
      "customerName", _"salonName", _"appointmentDate", _"appointmentTime", _"serviceNames", _], _description:  "ご予約の1日前にリマインダーメールをお送りします", _}, _PAYMENT_RECEIPT:  {
    templateId, _templateName:  "Payment Receipt", _templateNameJapanese:  "ご利用明細書", _category:  "payment", _variables:  [
      "customerName", _"salonName", _"totalAmount", _"receiptNumber", _"serviceNames", _], _description:  "お支払い完了後の明細書をお送りします", _}, _WELCOME_CUSTOMER:  {
    templateId, _templateName:  "Welcome New Customer", _templateNameJapanese:  "新規お客様歓迎メール", _category:  "marketing", _variables:  ["customerName", _"salonName"], _description:  "新規ご登録いただいたお客様への歓迎メールです", _}, _SERVICE_FEEDBACK:  {
    templateId, _templateName:  "Service Feedback Request", _templateNameJapanese:  "サービスアンケート", _category:  "marketing", _variables:  ["customerName", _"salonName", _"serviceNames", _"appointmentDate"], _description:  "ご利用後のサービスアンケートをお送りします", _}, _} as const;

// ============================================================================
// JAPANESE TERMINOLOGY
// ============================================================================

export const _EMAIL_TERMS = {
  // Professional greetings
  greeting:  "いつもお世話になっております", _closing:  "今後ともよろしくお願いいたします", _thankYou:  "ありがとうございました", _apology:  "申し訳ございません", _// Email subjects
  subjects:  {
    appointmentConfirmation, _appointmentReminder:  "ご予約のリマインダー", _paymentReceipt:  "ご利用明細書", _welcomeCustomer:  "ご登録ありがとうございます", _serviceFeedback:  "サービスアンケートのお願い", _}, _// Common terms
  customer:  "お客様", _appointment:  "ご予約", _service:  "サービス", _payment:  "お支払い", _receipt:  "ご利用明細書", _total:  "合計金額", _taxIncluded:  "税込", _date:  "日付", _time:  "時間", _staff:  "スタッフ", _salon:  "サロン", _// Privacy and unsubscribe
  privacyNotice:  "個人情報の取り扱いについて", _unsubscribe:  "配信停止をご希望の場合", _unsubscribeInstructions:  "こちらのリンクから配信停止の手続きができます", _} as const;

export const _EMAIL_ERROR_MESSAGES = {
  SENDGRID_NOT_CONFIGURED:  "SendGrid APIキーが設定されていません", _INVALID_EMAIL_ADDRESS:  "メールアドレスが無効です", _TEMPLATE_NOT_FOUND:  "メールテンプレートが見つかりません", _PERSONALIZATION_FAILED:  "メールの個人化に失敗しました", _DELIVERY_FAILED:  "メール送信に失敗しました", _BOUNCE_LIMIT_EXCEEDED:  "配信エラーの上限に達しました", _SPAM_DETECTED:  "スパムとして検出されました", _RATE_LIMIT_EXCEEDED:  "送信レート制限に達しました", _ATTACHMENT_TOO_LARGE:  "添付ファイルのサイズが上限を超えています", _BULK_SEND_FAILED:  "一括送信に失敗しました", _} as const;

// ============================================================================
// SENDGRID CLIENT CONFIGURATION
// ============================================================================

class SendGridEmailClient {
  private static instance:  SendGridEmailClient;
  private initialized = false;
  private rateLimitWindow = new Map<
    string, { count:  number; resetTime, _error);
      throw error;
    }
  }

  /**
   * Check if client is initialized
   */
  public isInitialized():  boolean {
    return this.initialized;
  }

  /**
   * Rate limiting check for email sending
   */
  private checkRateLimit(salonId, {
        count:  1, _resetTime:  now + windowDuration, _});
      return true;
    }

    if (currentWindow.count >= maxRequests) {
      return false; // Rate limit exceeded
    }

    currentWindow.count++;
    return true;
  }

  /**
   * Validate email address format and domain
   */
  private validateEmailAddress(email:  string), {
      ALLOWED_TAGS:  [
        "p", _"br", _"div", _"span", _"h1", _"h2", _"h3", _"h4", _"h5", _"h6", _"strong", _"em", _"b", _"i", _"u", _"table", _"tr", _"td", _"th", _"ul", _"ol", _"li", _"a", _"img", _], _ALLOWED_ATTR:  [
        "href", _"src", _"alt", _"class", _"style", _"target", _"width", _"height", _], _FORBID_SCRIPTS:  true, _FORBID_TAGS:  ["script", _"object", _"embed", _"form", _"input"], _});
  }

  /**
   * Generate unsubscribe URL for Japanese compliance
   */
  private generateUnsubscribeUrl(
    salonId:  string, _customerEmail:  string, ):  string {
    const _baseUrl =
      process.env.NEXT_PUBLIC_APP_BASE_URL || "https, _personalizations:  EmailPersonalization, ):  Promise<{ subject, _personalizations);

      // Sanitize HTML
      htmlContent =  this.sanitizeHtml(htmlContent);

      // Generate text version (simplified)
      const _textContent , _personalizations);

      return {
        subject, _htmlContent, _textContent, _};
    } catch (error) {
      logger.error(
        `[SendGrid] Template loading failed for ${templateId}: `, _error, );
      throw new Error(EMAIL_ERROR_MESSAGES.TEMPLATE_NOT_FOUND);
    }
  }

  /**
   * Personalize email content with customer data
   */
  private personalizeContent(
    content:  string, _personalizations:  EmailPersonalization, ):  string {
    const personalizedContent = content;

    // Replace template variables
    const replacements, _string> = {
      "{{customerName}}":  personalizations.customerName, _"{{customerNameKana}}":  personalizations.customerNameKana || "", _"{{salonName}}":  personalizations.salonName, _"{{appointmentDate}}":  personalizations.appointmentDate || "", _"{{appointmentTime}}":  personalizations.appointmentTime || "", _"{{serviceNames}}":  personalizations.serviceNames?.join("、") || "", _"{{totalAmount}}":  personalizations.totalAmount
        ? `¥${personalizations.totalAmount.toLocaleString("ja-JP")}`
        , _"{{receiptNumber}}":  personalizations.receiptNumber || "", _"{{staffName}}":  personalizations.staffName || "", _"{{customMessage}}":  personalizations.customMessage || "", _"{{unsubscribeUrl}}":  personalizations.unsubscribeUrl, _"{{currentDate}}":  new Date().toLocaleDateString("ja-JP", {
        year:  "numeric", _month:  "long", _day:  "numeric", _}), _};

    Object.entries(replacements).forEach(([placeholder, _value]) => {
      personalizedContent = personalizedContent.replace(new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, _"\\
        new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\(
        new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"),
        value,
      );
    });

    return personalizedContent;
  }

  /**
   * Convert HTML to plain text
   */
  private htmlToText(html: string): string {
    return html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<\/div>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Get email subject based on template
   */
  private getTemplateSubject(
    templateId: string,
    personalizations: EmailPersonalization,
  ): string {
    const _baseSubject =
      EMAIL_TERMS.subjects[
        templateId.replace(/-([a-z])/g, (_, letter) =>"), "g"),
        value,
      );
    });

    return personalizedContent;
  }

  /**
   * Convert HTML to plain text
   */
  private htmlToText(html: string): string {
    return html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<\/div>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Get email subject based on template
   */
  private getTemplateSubject(
    templateId: string,
    personalizations: EmailPersonalization,
  ): string {
    const _baseSubject =
      EMAIL_TERMS.subjects[
        templateId.replace(/-([a-z])/g, (_, letter"), _"g"), _value, );
    });

    return personalizedContent;
  }

  /**
   * Convert HTML to plain text
   */
  private htmlToText(html:  string), _"\n")
      .replace(/<\/p>/gi, _"\n\n")
      .replace(/<\/div>/gi, _"\n")
      .replace(/<[^>]+>/g, _"")
      .replace(/\s+/g, _" ")
      .trim();
  }

  /**
   * Get email subject based on template
   */
  private getTemplateSubject(
    templateId:  string, _personalizations:  EmailPersonalization, ):  string {
    const _baseSubject =
      EMAIL_TERMS.subjects[
        templateId.replace(/-([a-z])/g, _(_, _letter) =>
          letter.toUpperCase(), ) as keyof typeof EMAIL_TERMS.subjects
      ] || "SalonXからのお知らせ";

    // Add salon name to subject for branding
    return `【${personalizations.salonName}】${baseSubject}`;
  }

  /**
   * Send single email with delivery tracking
   */
  public async sendEmail(
    salonId:  string, _templateId:  string, _recipientEmail:  string, _personalizations:  EmailPersonalization, _attachments?: AttachmentData[], ):  Promise<{ messageId, _recipientEmail, );

      // Load and personalize template
      const { subject:  _subject, _htmlContent:  _htmlContent, _textContent:  _textContent} = await this.loadTemplate(
        templateId, _personalizations, );

      // Prepare email data
      const emailData:  MailDataRequired = {
        to, from:  {
          email, _name:  personalizations.salonName, _}, _subject, _html:  htmlContent, _text:  textContent, trackingSettings:  {
          clickTracking, openTracking:  { enable, subscriptionTracking:  { enable, _}, customArgs:  {
          salonId, _templateId, _sentAt:  new Date().toISOString(), _}, _};

      // Add attachments if provided
      if (attachments && attachments.length > 0) {
        emailData.attachments =  attachments;
      }

      // Send email
      const [response] , _salonId, _templateId, _recipientEmail, _status:  "sent", _personalizations, _});

      logger.info(`[SendGrid] Email sent successfully:  ${messageId}`);

      return {
        messageId, _status:  "sent", _};
    } catch (error) {
      logger.error("[SendGrid] Email send failed: ", _error);

      // Log failed attempt
      await this.logEmailDelivery({
        messageId:  "failed-" + Date.now(), _salonId, _templateId, _recipientEmail, _status:  "failed", _personalizations, _error:  error instanceof Error ? error.message , _});

      return {
        messageId:  "failed-" + Date.now(), _status:  "failed", _};
    }
  }

  /**
   * Send bulk emails with queue management
   */
  public async sendBulkEmails(
    salonId:  string, _templateId:  string, _recipients:  Array<{
      email, _attachments?: AttachmentData[], ):  Promise<BulkEmailJob> {
    const jobId = `bulk-${salonId}-${Date.now()}`;

    const job, _salonId, _templateId, _recipients, _status:  "queued", _createdAt:  new Date(), _successCount:  0, _failureCount:  0, _errors:  [], _};

    try {
      job.status =  "processing";

      // Process emails in batches of 10
      const _batchSize , _i + batchSize);

        const batchPromises =  batch.map(async (recipient) => {
          try {
            const result = await this.sendEmail(salonId, _templateId, _recipient.email, _recipient.personalizations, _attachments, );

            if (result.status === "sent") {
              job.successCount++;
            } else {
              job.failureCount++;
              job.errors.push(`${recipient.email}:  ${result.status}`);
            }
          } catch (error) {
            job.failureCount++;
            job.errors.push(
              `${recipient.email}, );
          }
        });

        await Promise.all(batchPromises);

        // Brief delay between batches to respect rate limits
        if (i + batchSize < recipients.length) {
          await new Promise((resolve) => setTimeout(resolve, _1000));
        }
      }

      job.status = "completed";
      job.completedAt = new Date();

      logger.info(`[SendGrid] Bulk email job completed:  ${jobId}`, {
        total:  recipients.length, _success:  job.successCount, _failures:  job.failureCount, _});
    } catch (error) {
      job.status = "failed";
      job.errors.push(
        `Bulk job failed:  ${error instanceof Error ? error.message , );
      logger.error("[SendGrid] Bulk email job failed: ", _error);
    }

    return job;
  }

  /**
   * Handle webhook events for delivery tracking
   */
  public async handleWebhook(
    events:  Array<{
      event, ):  Promise<void> {
    try {
      for (const event of events) {
        await this.updateEmailDeliveryStatus(event);
      }
    } catch (error) {
      logger.error("[SendGrid] Webhook processing failed, _error);
    }
  }

  /**
   * Update email delivery status from webhook
   */
  private async updateEmailDeliveryStatus(event:  {
    event, _EmailDeliveryStatus["status"]> = {
        delivered:  "delivered", _bounce:  "bounced", _dropped:  "failed", _spamreport:  "spam", _};

      const status = statusMap[event.event] || "pending";

      const { error: error } = await supabase
        .from("email_analytics")
        .update({
          delivery_status, _updated_at:  new Date(event.timestamp * 1000).toISOString(), _})
        .eq("message_id", _event.sg_message_id);

      if (error) {
        logger.error("[SendGrid] Failed to update delivery status: ", _error);
      }
    } catch (error) {
      logger.error("[SendGrid] Delivery status update failed: ", _error);
    }
  }

  /**
   * Log email delivery to database
   */
  private async logEmailDelivery(data:  {
    messageId, _salon_id:  data.salonId, _template_id:  data.templateId, _recipient_email:  data.recipientEmail, _delivery_status:  data.status, _personalizations:  data.personalizations, _sent_at:  new Date().toISOString(), _error_message:  data.error, _created_at:  new Date().toISOString(), _updated_at:  new Date().toISOString(), _});

      if (error) {
        logger.error("[SendGrid] Failed to log email delivery: ", _error);
      }
    } catch (error) {
      logger.error("[SendGrid] Email logging failed: ", _error);
    }
  }

  /**
   * Get email analytics for salon
   */
  public async getEmailAnalytics(
    salonId:  string, _dateRange?:  { from, ):  Promise<{
    totalSent, {
        sent:  number;
        delivered, _salonId);

      if (dateRange) {
        query =  query
          .gte("sent_at", _dateRange.from.toISOString())
          .lte("sent_at", _dateRange.to.toISOString());
      }

      const { data:  _analytics, _error:  _error} = await query;

      if (error) {
        logger.error("[SendGrid] Analytics query failed, _error);
        throw error;
      }

      // Calculate metrics
      const totalSent =  analytics.length;
      const _delivered ) => a.delivery_status === "delivered",
      ).length;
      const bounced = analytics.filter(_(a) => a.delivery_status === "bounced",
      ).length;
      const opened = analytics.filter(_(a) => a.opens > 0).length;
      const clicked = analytics.filter(_(a) => a.clicks > 0).length;
      const unsubscribed = analytics.filter(_(a) => a.unsubscribed).length;

      const deliveryRate = totalSent > 0 ? (delivered / totalSent) * 100:  0;
      const openRate = delivered > 0 ? (opened / delivered) * 100 , { sent:  number; delivered) => {
        const templateId = record.template_id;
        if (_!templateStats[templateId]) {
          templateStats[templateId] = { sent:  0, _delivered:  0, _openRate:  0 };
        }

        templateStats[templateId].sent++;
        if (record.delivery_status === "delivered") {
          templateStats[templateId].delivered++;
        }
      });

      // Calculate template open rates
      Object.keys(templateStats).forEach((templateId) => {
        const stats = templateStats[templateId];
        const templateOpened = analytics.filter(_(a) => a.template_id === templateId && a.opens > 0,
        ).length;
        stats.openRate =
          stats.delivered > 0 ? (templateOpened / stats.delivered) * 100:  0;
      });

      return {
        totalSent, _delivered, _bounced, _opened, _clicked, _unsubscribed, _deliveryRate:  Math.round(deliveryRate * 100) / 100, _openRate:  Math.round(openRate * 100) / 100, _clickRate:  Math.round(clickRate * 100) / 100, _templateStats, _};
    } catch (error) {
      logger.error("[SendGrid] Analytics retrieval failed: ", _error);
      throw error;
    }
  }

  /**
   * Handle unsubscribe requests (Japanese compliance)
   */
  public async handleUnsubscribe(
    salonId:  string, _customerEmail:  string, ):  Promise<{ success, _email:  customerEmail, _unsubscribed_at:  new Date().toISOString(), _created_at:  new Date().toISOString(), _});

      if (unsubscribeError) {
        logger.error("[SendGrid] Unsubscribe failed: ", _unsubscribeError);
        return {
          success:  false, _message:  "配信停止の処理に失敗しました", _};
      }

      // Update existing analytics records
      await supabase
        .from("email_analytics")
        .update({ unsubscribed:  true })
        .eq("salon_id", _salonId)
        .eq("recipient_email", _customerEmail);

      return {
        success:  true, _message:  "メール配信を停止いたしました。ご利用ありがとうございました。", _};
    } catch (error) {
      logger.error("[SendGrid] Unsubscribe handling failed: ", _error);
      return {
        success:  false, _message:  "申し訳ございません、処理中にエラーが発生しました", _};
    }
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export const sendGridClient = SendGridEmailClient.getInstance();

/**
 * Initialize SendGrid client (call once on app startup)
 */
export function _initializeSendGrid():  void {
  sendGridClient.initialize();
}

/**
 * Send appointment confirmation email
 */
export async function _sendAppointmentConfirmation(
  salonId, _recipientEmail:  string, appointmentData:  {
    customerName, ):  Promise<{ messageId, _unsubscribeUrl:  "", _// Will be generated by client
  };

  return sendGridClient.sendEmail(
    salonId, _EMAIL_TEMPLATES.APPOINTMENT_CONFIRMATION.templateId, _recipientEmail, _personalizations, );
}

/**
 * Send payment receipt email with PDF attachment
 */
export async function _sendPaymentReceipt(
  salonId:  string, _recipientEmail:  string, receiptData:  {
    customerName, _receiptPdf?: AttachmentData, ):  Promise<{ messageId, _unsubscribeUrl:  "", _// Will be generated by client
  };

  const attachments = receiptPdf ? [receiptPdf]:  undefined;

  return sendGridClient.sendEmail(
    salonId, _EMAIL_TEMPLATES.PAYMENT_RECEIPT.templateId, _recipientEmail, _personalizations, _attachments, );
}

/**
 * Send bulk marketing emails with rate limiting
 */
export async function _sendBulkMarketing(
  salonId:  string, _templateId:  string, _recipients:  Array<{
    email, ):  Promise<BulkEmailJob> {
  const formattedRecipients = recipients.map((recipient) => ({
    email: recipient.email,
    personalizations: {
      ...recipient,
      unsubscribeUrl: "", // Will be generated by client
    },
  }));

  return sendGridClient.sendBulkEmails(
    salonId,
    templateId,
    formattedRecipients,
  );
}

/**
 * Get email performance analytics
 */
export async function getEmailAnalytics(
  salonId: string,
  dateRange?: { from: Date; to: Date },
) {
  return sendGridClient.getEmailAnalytics(salonId, dateRange);
}

/**
 * Handle SendGrid webhook events
 */
export async function _handleSendGridWebhook(
  events: Array<{
    event: string;
    email: string;
    timestamp: number;
    sg_message_id: string;
    salon_id?: string;
    template_id?: string;
  }>,
) {
  return sendGridClient.handleWebhook(events);
}

/**
 * Handle unsubscribe request (Japanese compliance)
 */
export async function handleUnsubscribe(
  salonId: string,
  customerEmail: string,
) {
  return sendGridClient.handleUnsubscribe(salonId, customerEmail);
}

// ============================================================================
// DEFAULT EXPORT
// ============================================================================

export default {
  // Client instance
  sendGridClient,

  // Initialization
  initializeSendGrid,

  // Email sending functions
  sendAppointmentConfirmation,
  sendPaymentReceipt,
  sendBulkMarketing,

  // Analytics and tracking
  getEmailAnalytics,
  handleSendGridWebhook,
  handleUnsubscribe,

  // Constants
  EMAIL_TEMPLATES,
  EMAIL_TERMS,
  EMAIL_ERROR_MESSAGES,
};
