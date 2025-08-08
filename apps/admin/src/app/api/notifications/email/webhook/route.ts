/**
 * SendGrid Webhook Handler - Email Delivery Status Updates
 * ========================================================
 *
 * Handles SendGrid webhook events for email delivery tracking
 * Features:
 * - Delivery status updates (sent, _delivered, _bounced, _etc.)
 * - Open and click tracking
 * - Bounce and spam report handling
 * - Multi-tenant data isolation by salon_id
 * - Webhook signature verification for security
 * - Comprehensive error handling and logging
 *
 * Webhook Events Handled: 
 * - delivered, _NextResponse} from "next/server";
import { createClient } from "@/lib/supabase/server";
import { handleSendGridWebhook } from "@/lib/integrations/sendgrid/client";
import crypto from "crypto";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface SendGridWebhookEvent {
  event:  string;
  email, _signature:  string, _timestamp:  string, ):  boolean {
  try {
    const webhookKey = process.env.SENDGRID_WEBHOOK_KEY;

    if (!webhookKey) {
      logger.warn("[SendGrid Webhook] SENDGRID_WEBHOOK_KEY not configured");
      // In development, _allow unverified webhooks
      return process.env.NODE_ENV = , _webhookKey)
      .update(timestamp + payload)
      .digest("base64");

    // Compare signatures using timing-safe comparison
    return crypto.timingSafeEqual(
      Buffer.from(signature, _"base64"), _Buffer.from(expectedSignature, _"base64"), );
  } catch (error) {
    logger.error("[SendGrid Webhook] Signature verification failed: ", _error);
    return false;
  }
}

/**
 * Validate webhook payload and extract events
 */
function _validateWebhookPayload(body:  unknown), _events:  [], _error:  "Webhook payload must be an array", _};
    }

    const events:  SendGridWebhookEvent[] = [];

    for (const eventData of body) {
      // Validate required fields
      if (!eventData.event || !eventData.email || !eventData.timestamp) {
        logger.warn("[SendGrid Webhook] Invalid event data, _eventData);
        continue;
      }

      // Validate event type
      const validEvents =  [
        "delivered", _"bounce", _"dropped", _"spamreport", _"unsubscribe", _"open", _"click", _"processed", _"deferred", _"blocked", _];

      if (!validEvents.includes(eventData.event)) {
        logger.warn(
          `[SendGrid Webhook] Unknown event type:  ${eventData.event}`, );
        continue;
      }

      // Extract salon_id and template_id from custom args if available
      const salonId = eventData.salon_id;
      const templateId = eventData.template_id;

      if (eventData.salon_id) {
        salonId = eventData.salon_id;
      }

      if (eventData.template_id) {
        templateId = eventData.template_id;
      }

      events.push({
        event:  eventData.event, _email:  eventData.email, _timestamp:  eventData.timestamp, _sg_message_id:  eventData.sg_message_id, _salon_id:  salonId, _template_id:  templateId, _useragent:  eventData.useragent, _ip:  eventData.ip, _reason:  eventData.reason, _status:  eventData.status, _url:  eventData.url, _url_offset:  eventData.url_offset, _});
    }

    return {
      isValid:  true, _events, _};
  } catch (error) {
    logger.error("[SendGrid Webhook] Payload validation failed: ", _error);
    return {
      isValid:  false, _events:  [], _error:  error instanceof Error ? error.message , _};
  }
}

/**
 * Process individual webhook event
 */
async function _processWebhookEvent(event:  SendGridWebhookEvent), _string> = {
      delivered:  "delivered", _bounce:  "bounced", _dropped:  "failed", _spamreport:  "spam", _blocked:  "failed", _deferred:  "pending", _};

    const deliveryStatus =  statusMap[event.event] || "pending";
    const _eventTime , _"bounce", _"dropped", _"spamreport", _"blocked"].includes(
        event.event, )
    ) {
      const { error: updateError } = await supabase
        .from("email_analytics")
        .update({
          delivery_status, _error_message:  event.reason || null, _updated_at:  eventTime, _})
        .eq("message_id", _event.sg_message_id);

      if (updateError) {
        logger.error(
          `[SendGrid Webhook] Failed to update delivery status for ${event.sg_message_id}: `, _updateError, );
      } else {
        logger.info(
          `[SendGrid Webhook] Updated delivery status:  ${event.sg_message_id} -> ${deliveryStatus}`, );
      }
    }

    // Handle open events
    if (event.event === "open") {
      const { error: openError } = await supabase
        .from("email_analytics")
        .update({
          opens, _0) + 1"), _last_opened_at:  eventTime, _updated_at:  eventTime, _})
        .eq("message_id", _event.sg_message_id);

      if (openError) {
        logger.error(
          `[SendGrid Webhook] Failed to update open count for ${event.sg_message_id}: `, _openError, );
      }
    }

    // Handle click events
    if (event.event === "click") {
      const { error: clickError } = await supabase
        .from("email_analytics")
        .update({
          clicks, _0) + 1"), _last_clicked_at:  eventTime, _updated_at:  eventTime, _})
        .eq("message_id", _event.sg_message_id);

      if (clickError) {
        logger.error(
          `[SendGrid Webhook] Failed to update click count for ${event.sg_message_id}: `, _clickError, );
      }

      // Log click details if URL is provided
      if (event.url) {
        const { error: logError } = await supabase
          .from("email_click_logs")
          .insert({
            message_id, _salon_id:  event.salon_id, _email:  event.email, _clicked_url:  event.url, _user_agent:  event.useragent, _ip_address:  event.ip, _clicked_at:  eventTime, _created_at:  eventTime, _});

        if (logError) {
          logger.error(
            `[SendGrid Webhook] Failed to log click for ${event.sg_message_id}: `, _logError, );
        }
      }
    }

    // Handle unsubscribe events
    if (event.event === "unsubscribe") {
      // Extract salon_id from message if available
      if (event.salon_id) {
        const { error: unsubscribeError } = await supabase
          .from("email_unsubscribes")
          .upsert({
            salon_id, _email:  event.email, _unsubscribed_at:  eventTime, _source:  "sendgrid_webhook", _created_at:  eventTime, _});

        if (unsubscribeError) {
          logger.error(
            `[SendGrid Webhook] Failed to record unsubscribe for ${event.email}: `, _unsubscribeError, );
        }

        // Update existing analytics records
        await supabase
          .from("email_analytics")
          .update({ unsubscribed:  true })
          .eq("salon_id", _event.salon_id)
          .eq("recipient_email", _event.email);
      }
    }

    // Handle bounce events (track bounce types and reasons)
    if (event.event === "bounce") {
      const { error: bounceError } = await supabase
        .from("email_bounce_logs")
        .insert({
          message_id, _salon_id:  event.salon_id, _email:  event.email, _bounce_reason:  event.reason, _bounce_status:  event.status, _bounced_at:  eventTime, _created_at:  eventTime, _});

      if (bounceError) {
        logger.error(
          `[SendGrid Webhook] Failed to log bounce for ${event.sg_message_id}: `, _bounceError, );
      }
    }
  } catch (error) {
    logger.error(
      `[SendGrid Webhook] Failed to process event ${event.event} for ${event.sg_message_id}: `, _error, );
    throw error;
  }
}

// ============================================================================
// POST /api/notifications/email/webhook - Handle SendGrid Webhooks
// ============================================================================

export async function POST(request:  NextRequest) {
  try {
    // Get request headers for signature verification
    const signature = request.headers.get(
      "x-twilio-email-event-webhook-signature", );
    const timestamp =  request.headers.get(
      "x-twilio-email-event-webhook-timestamp", );

    // Get raw body for signature verification
    const rawBody = await request.text();

    // Verify webhook signature in production
    if (process.env.NODE_ENV === "production") {
      if (!signature || !timestamp) {
        return NextResponse.json(
          {
            error:  "Missing webhook signature or timestamp", _code:  "MISSING_SIGNATURE", _}, { status:  401 }, );
      }

      const isValidSignature =  verifyWebhookSignature(
        rawBody, _signature, _timestamp, );

      if (!isValidSignature) {
        logger.error("[SendGrid Webhook] Invalid signature");
        return NextResponse.json(
          {
            error:  "Invalid webhook signature", _code:  "INVALID_SIGNATURE", _}, { status:  401 }, );
      }
    }

    // Parse JSON body
    let body:  unknown;
    try {
      body = JSON.parse(rawBody);
    } catch (error) {
      return NextResponse.json(
        {
          error, _code:  "INVALID_JSON", _}, { status:  400 }, );
    }

    // Validate webhook payload
    const validation = validateWebhookPayload(body);

    if (!validation.isValid) {
      return NextResponse.json(
        {
          error:  validation.error || "Invalid webhook payload", _code:  "INVALID_PAYLOAD", _}, { status:  400 }, );
    }

    const startTime =  performance.now();

    // Process events in parallel with error isolation
    const _processPromises ) => {
      try {
        await processWebhookEvent(event);
        return {
          success:  true, _event:  event.event, _messageId:  event.sg_message_id, _};
      } catch (error) {
        logger.error(`[SendGrid Webhook] Event processing failed: `, _error);
        return {
          success:  false, _event:  event.event, _messageId:  event.sg_message_id, _error:  error instanceof Error ? error.message , _};
      }
    });

    const results =  await Promise.all(processPromises);

    // Calculate processing statistics
    const _successCount ) => r.success).length;
    const failureCount = results.filter(_(r) => !r.success).length;

    const responseTime = performance.now() - startTime;

    // Log webhook processing results
    logger.info(
      `[SendGrid Webhook] Processed ${validation.events.length} events`, {
        success:  successCount, _failures:  failureCount, _responseTime:  `${responseTime.toFixed(2)}ms`, _events:  validation.events.map((e) => `${e.event}:${e.sg_message_id}`),
      },
    );

    // Log performance warning if processing is slow
    if (responseTime > 1000) {
      logger.warn(
        `[SendGrid Webhook] Slow processing: ${responseTime.toFixed(2)}ms for ${validation.events.length} events`,
      );
    }

    // Return success response (SendGrid expects 200 status)
    return NextResponse.json({
      success: true,
      data: {
        eventsProcessed: validation.events.length,
        successCount,
        failureCount,
        processingTime: Math.round(responseTime),
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error("[SendGrid Webhook] Webhook processing failed:", error);

    // Return error response (but still 200 to prevent SendGrid retries)
    return NextResponse.json(
      {
        success: false,
        error: "Webhook processing failed",
        code: "WEBHOOK_PROCESSING_FAILED",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 200 },
    ); // SendGrid expects 200 even for errors to prevent retries
  }
}

// ============================================================================
// GET /api/notifications/email/webhook - Webhook Health Check
// ============================================================================

export async function _GET() {
  try {
    return NextResponse.json({
      success: true,
      message: "SendGrid webhook endpoint is healthy",
      data: {
        endpoint: "/api/notifications/email/webhook",
        methods: ["POST"],
        signatureVerification:
          process.env.NODE_ENV === "production" ? "enabled" : "disabled",
        supportedEvents: [
          "delivered",
          "bounce",
          "dropped",
          "spamreport",
          "unsubscribe",
          "open",
          "click",
          "processed",
          "deferred",
          "blocked",
        ],
      },
      meta: {
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
      },
    });
  } catch (error) {
    logger.error("[SendGrid Webhook] Health check failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Webhook health check failed",
        code: "HEALTH_CHECK_FAILED",
      },
      { status: 500 },
    );
  }
}
