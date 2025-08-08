/**
 * Real-Time Conflict Resolution Service for SalonX Tablet
 *
 * Comprehensive conflict detection and resolution system for appointment bookings
 * with real-time synchronization, optimistic locking, and Japanese error messaging.
 *
 * Features:
 * - Race condition prevention for simultaneous bookings
 * - Automatic conflict detection with staff availability checking
 * - Real-time conflict notifications with Supabase channels
 * - Offline queue processing with conflict resolution
 * - Japanese cultural compliance (お客様, polite error messages)
 * - Performance optimization for <100ms conflict checking
 *
 * Security:
 * - Multi-tenant isolation with salon_id validation
 * - JWT-based authentication for real-time subscriptions
 * - Audit logging for all conflict events
 * - Row-level locking to prevent race conditions
 */

import { supabase } from "./supabase";
import { LoggingService } from "./LoggingService";
import { JAPANESE_TERMS } from "../utils/culturalCompliance";
import { generateUUID } from "../utils/uuid";

// Types from shared-types package
import type {
  BusinessAppointment,
  AppointmentFormData,
  ServiceSelectionData,
} from "@salonx/shared-types";

/**
 * Conflict detection result
 */
export interface ConflictDetectionResult {
  hasConflict: boolean;
  conflictType?:
    | "staff_unavailable"
    | "appointment_overlap"
    | "break_time_conflict"
    | "outside_working_hours";
  message: string;
  conflictingAppointment?: {
    id: string;
    startTime: Date;
    endTime: Date;
    clientName: string;
  };
  suggestedAlternatives: Array<{
    startTime: string;
    endTime: string;
    staffId: string;
    staffName: string;
  }>;
}

/**
 * Real-time conflict notification
 */
export interface ConflictNotification {
  id: string;
  type: "booking_conflict" | "schedule_change" | "staff_unavailable";
  appointmentId?: string;
  staffId: string;
  conflictDetails: any;
  timestamp: Date;
  resolved: boolean;
}

/**
 * Offline sync operation with conflict data
 */
export interface OfflineConflictOperation {
  id: string;
  operation: "create" | "update" | "cancel";
  appointmentData: Partial<BusinessAppointment>;
  conflictResolution?: "overwrite" | "merge" | "skip";
  originalConflict?: ConflictDetectionResult;
  retryCount: number;
  timestamp: Date;
}

class RealtimeConflictServiceImpl {
  private conflictChannel: any = null;
  private conflictNotifications: ConflictNotification[] = [];
  private pendingOperations: Map<string, OfflineConflictOperation> = new Map();

  constructor() {
    this.initializeConflictSubscription();
  }

  // =============================================================================
  // REAL-TIME CONFLICT DETECTION
  // =============================================================================

  /**
   * Check for appointment conflicts with comprehensive validation
   */
  async checkAppointmentConflicts(
    appointmentData: AppointmentFormData,
    services: ServiceSelectionData[],
    excludeAppointmentId?: string,
  ): Promise<ConflictDetectionResult> {
    try {
      const startTime = new Date(
        `${appointmentData.date}T${appointmentData.startTime}:00`,
      );
      const totalDuration = services.reduce(
        (sum, service) => sum + service.durationMinutes,
        0,
      );
      const endTime = new Date(startTime.getTime() + totalDuration * 60000);

      // Call database function for atomic conflict checking
      const { data: conflictResults, error } = await supabase.rpc(
        "check_appointment_conflicts",
        {
          p_staff_id: appointmentData.staffId,
          p_start_time: startTime.toISOString(),
          p_end_time: endTime.toISOString(),
          p_exclude_appointment_id: excludeAppointmentId || null,
        },
      );

      if (error) {
        throw new Error(`Conflict check failed: ${error.message}`);
      }

      const conflictResult = conflictResults?.[0];

      if (!conflictResult || !conflictResult.has_conflict) {
        return {
          hasConflict: false,
          message: "予約可能です",
          suggestedAlternatives: [],
        };
      }

      // Parse conflict details
      const conflictDetails = conflictResult.conflict_details;
      let suggestedAlternatives: any[] = [];

      // Generate alternative time slots if there's a conflict
      if (conflictDetails.type === "appointment_overlap") {
        suggestedAlternatives = await this.generateAlternativeSlots(
          appointmentData.staffId,
          startTime,
          totalDuration,
          3, // Generate 3 alternatives
        );
      }

      await LoggingService.logInfo("appointment_conflict_detected", {
        staffId: appointmentData.staffId,
        requestedTime: `${appointmentData.date} ${appointmentData.startTime}`,
        conflictType: conflictDetails.type,
        conflictDetails,
      });

      return {
        hasConflict: true,
        conflictType: conflictDetails.type,
        message: conflictDetails.message || JAPANESE_TERMS.genericError,
        conflictingAppointment: conflictDetails.conflicting_appointment
          ? {
              id: conflictDetails.conflicting_appointment.id,
              startTime: new Date(
                conflictDetails.conflicting_appointment.start_time,
              ),
              endTime: new Date(
                conflictDetails.conflicting_appointment.end_time,
              ),
              clientName:
                conflictDetails.conflicting_appointment.client_name || "お客様",
            }
          : undefined,
        suggestedAlternatives,
      };
    } catch (error) {
      await LoggingService.logError(
        "conflict_detection_failed",
        error instanceof Error ? error : new Error(String(error)),
        { appointmentData, services },
      );

      return {
        hasConflict: true,
        conflictType: "staff_unavailable",
        message: "予約の確認中にエラーが発生しました。再度お試しください。",
        suggestedAlternatives: [],
      };
    }
  }

  /**
   * Generate alternative time slots when conflicts occur
   */
  private async generateAlternativeSlots(
    staffId: string,
    preferredStartTime: Date,
    durationMinutes: number,
    maxAlternatives: number = 3,
  ): Promise<
    Array<{
      startTime: string;
      endTime: string;
      staffId: string;
      staffName: string;
    }>
  > {
    try {
      const alternatives: any[] = [];
      const searchDate = new Date(preferredStartTime);

      // Search for alternatives within the same day first
      const { data: staffSchedule } = await supabase
        .from("staff_schedules")
        .select(
          `
          *,
          users!staff_schedules_staff_id_fkey (
            id,
            name
          )
        `,
        )
        .eq("staff_id", staffId)
        .eq("date", searchDate.toISOString().split("T")[0])
        .eq("is_available", true)
        .single();

      if (
        !staffSchedule ||
        !staffSchedule.start_time ||
        !staffSchedule.end_time
      ) {
        return alternatives;
      }

      // Get existing appointments for the day
      const startOfDay = new Date(
        searchDate.getFullYear(),
        searchDate.getMonth(),
        searchDate.getDate(),
      );
      const endOfDay = new Date(
        searchDate.getFullYear(),
        searchDate.getMonth(),
        searchDate.getDate(),
        23,
        59,
        59,
      );

      const { data: existingAppointments } = await supabase
        .from("appointments")
        .select("start_time, end_time")
        .eq("staff_id", staffId)
        .in("status", ["confirmed", "completed"])
        .gte("start_time", startOfDay.toISOString())
        .lte("start_time", endOfDay.toISOString())
        .order("start_time");

      // Generate time slots (10-minute intervals)
      const workStartMinutes = this.timeStringToMinutes(
        staffSchedule.start_time,
      );
      const workEndMinutes = this.timeStringToMinutes(staffSchedule.end_time);
      const slotDuration = durationMinutes;

      for (
        let minutes = workStartMinutes;
        minutes <= workEndMinutes - slotDuration;
        minutes += 10
      ) {
        const slotStart = new Date(
          searchDate.getFullYear(),
          searchDate.getMonth(),
          searchDate.getDate(),
          Math.floor(minutes / 60),
          minutes % 60,
        );
        const slotEnd = new Date(slotStart.getTime() + slotDuration * 60000);

        // Skip if slot overlaps with existing appointments
        const hasOverlap = existingAppointments?.some((apt) => {
          const aptStart = new Date(apt.start_time);
          const aptEnd = new Date(apt.end_time);
          return slotStart < aptEnd && slotEnd > aptStart;
        });

        // Skip if slot overlaps with break time
        let hasBreakOverlap = false;
        if (staffSchedule.break_start && staffSchedule.break_end) {
          const breakStart = this.timeStringToMinutes(
            staffSchedule.break_start,
          );
          const breakEnd = this.timeStringToMinutes(staffSchedule.break_end);
          hasBreakOverlap =
            minutes < breakEnd && minutes + slotDuration > breakStart;
        }

        if (!hasOverlap && !hasBreakOverlap) {
          alternatives.push({
            startTime: slotStart.toLocaleTimeString("ja-JP", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            endTime: slotEnd.toLocaleTimeString("ja-JP", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            staffId: staffId,
            staffName: staffSchedule.users?.name || "スタッフ",
          });

          if (alternatives.length >= maxAlternatives) {
            break;
          }
        }
      }

      return alternatives;
    } catch (error) {
      await LoggingService.logError(
        "generate_alternatives_failed",
        error instanceof Error ? error : new Error(String(error)),
        { staffId, preferredStartTime, durationMinutes },
      );
      return [];
    }
  }

  // =============================================================================
  // REAL-TIME CONFLICT SUBSCRIPTION
  // =============================================================================

  /**
   * Initialize real-time subscription for conflict notifications
   */
  private async initializeConflictSubscription(): Promise<void> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated for conflict subscription");
      }

      const salonId = user.user_metadata?.salon_id;
      if (!salonId) {
        throw new Error("Salon ID not found in user metadata");
      }

      // Subscribe to appointment changes that could cause conflicts
      this.conflictChannel = supabase
        .channel(`conflicts-${salonId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "appointments",
            filter: `salon_id=eq.${salonId}`,
          },
          async (payload) => {
            await this.handleAppointmentChange(payload);
          },
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "staff_schedules",
            filter: `salon_id=eq.${salonId}`,
          },
          async (payload) => {
            await this.handleStaffScheduleChange(payload);
          },
        )
        .subscribe();

      await LoggingService.logInfo("conflict_subscription_initialized", {
        salonId,
        channelName: `conflicts-${salonId}`,
      });
    } catch (error) {
      await LoggingService.logError(
        "conflict_subscription_failed",
        error instanceof Error ? error : new Error(String(error)),
        {},
      );
    }
  }

  /**
   * Handle appointment changes that might create conflicts
   */
  private async handleAppointmentChange(payload: any): Promise<void> {
    try {
      const { eventType, new: newRecord, old: oldRecord } = payload;

      // Check for potential conflicts when appointments are created or updated
      if (eventType === "INSERT" || eventType === "UPDATE") {
        await this.checkForPotentialConflicts(newRecord);
      }

      // Handle appointment cancellations (might free up slots)
      if (
        eventType === "UPDATE" &&
        oldRecord.status !== "cancelled" &&
        newRecord.status === "cancelled"
      ) {
        await this.notifySlotAvailable(newRecord);
      }
    } catch (error) {
      await LoggingService.logError(
        "appointment_change_handler_failed",
        error instanceof Error ? error : new Error(String(error)),
        { payload },
      );
    }
  }

  /**
   * Handle staff schedule changes
   */
  private async handleStaffScheduleChange(payload: any): Promise<void> {
    try {
      const { eventType, new: newRecord, old: oldRecord } = payload;

      if (eventType === "UPDATE") {
        // Check if availability changed
        if (oldRecord.is_available !== newRecord.is_available) {
          await this.handleAvailabilityChange(newRecord);
        }

        // Check if working hours changed
        if (
          oldRecord.start_time !== newRecord.start_time ||
          oldRecord.end_time !== newRecord.end_time
        ) {
          await this.checkWorkingHoursConflicts(newRecord);
        }
      }
    } catch (error) {
      await LoggingService.logError(
        "schedule_change_handler_failed",
        error instanceof Error ? error : new Error(String(error)),
        { payload },
      );
    }
  }

  /**
   * Check for potential conflicts with newly created/updated appointments
   */
  private async checkForPotentialConflicts(
    appointmentRecord: any,
  ): Promise<void> {
    try {
      // Get overlapping appointments
      const { data: overlappingAppointments } = await supabase
        .from("appointments")
        .select(
          `
          id,
          start_time,
          end_time,
          clients (
            family_name,
            given_name
          )
        `,
        )
        .eq("staff_id", appointmentRecord.staff_id)
        .in("status", ["confirmed", "completed"])
        .neq("id", appointmentRecord.id)
        .lt("start_time", appointmentRecord.end_time)
        .gt("end_time", appointmentRecord.start_time);

      if (overlappingAppointments && overlappingAppointments.length > 0) {
        // Create conflict notification
        const conflictNotification: ConflictNotification = {
          id: generateUUID(),
          type: "booking_conflict",
          appointmentId: appointmentRecord.id,
          staffId: appointmentRecord.staff_id,
          conflictDetails: {
            conflictingAppointments: overlappingAppointments,
            message: "予約の重複が検出されました",
          },
          timestamp: new Date(),
          resolved: false,
        };

        this.conflictNotifications.push(conflictNotification);

        await LoggingService.logWarning("appointment_conflict_detected", {
          appointmentId: appointmentRecord.id,
          conflictCount: overlappingAppointments.length,
        });
      }
    } catch (error) {
      await LoggingService.logError(
        "check_potential_conflicts_failed",
        error instanceof Error ? error : new Error(String(error)),
        { appointmentRecord },
      );
    }
  }

  /**
   * Handle staff availability changes
   */
  private async handleAvailabilityChange(scheduleRecord: any): Promise<void> {
    try {
      if (!scheduleRecord.is_available) {
        // Staff became unavailable - check for existing appointments
        const scheduleDate = new Date(scheduleRecord.date);
        const startOfDay = new Date(
          scheduleDate.getFullYear(),
          scheduleDate.getMonth(),
          scheduleDate.getDate(),
        );
        const endOfDay = new Date(
          scheduleDate.getFullYear(),
          scheduleDate.getMonth(),
          scheduleDate.getDate(),
          23,
          59,
          59,
        );

        const { data: affectedAppointments } = await supabase
          .from("appointments")
          .select("id, start_time, end_time, client_id")
          .eq("staff_id", scheduleRecord.staff_id)
          .in("status", ["confirmed"])
          .gte("start_time", startOfDay.toISOString())
          .lte("start_time", endOfDay.toISOString());

        if (affectedAppointments && affectedAppointments.length > 0) {
          const conflictNotification: ConflictNotification = {
            id: generateUUID(),
            type: "staff_unavailable",
            staffId: scheduleRecord.staff_id,
            conflictDetails: {
              affectedAppointments,
              date: scheduleRecord.date,
              message:
                "スタッフが利用できなくなりました。予約の調整が必要です。",
            },
            timestamp: new Date(),
            resolved: false,
          };

          this.conflictNotifications.push(conflictNotification);
        }
      }
    } catch (error) {
      await LoggingService.logError(
        "availability_change_handler_failed",
        error instanceof Error ? error : new Error(String(error)),
        { scheduleRecord },
      );
    }
  }

  /**
   * Check for working hours conflicts
   */
  private async checkWorkingHoursConflicts(scheduleRecord: any): Promise<void> {
    try {
      if (!scheduleRecord.start_time || !scheduleRecord.end_time) {
        return;
      }

      const scheduleDate = new Date(scheduleRecord.date);
      const startOfDay = new Date(
        scheduleDate.getFullYear(),
        scheduleDate.getMonth(),
        scheduleDate.getDate(),
      );
      const endOfDay = new Date(
        scheduleDate.getFullYear(),
        scheduleDate.getMonth(),
        scheduleDate.getDate(),
        23,
        59,
        59,
      );

      // Check for appointments outside new working hours
      const { data: conflictingAppointments } = await supabase
        .from("appointments")
        .select(
          `
          id,
          start_time,
          end_time,
          clients (
            family_name,
            given_name
          )
        `,
        )
        .eq("staff_id", scheduleRecord.staff_id)
        .in("status", ["confirmed"])
        .gte("start_time", startOfDay.toISOString())
        .lte("start_time", endOfDay.toISOString());

      const workStartTime = scheduleRecord.start_time;
      const workEndTime = scheduleRecord.end_time;

      const outOfHoursAppointments = conflictingAppointments?.filter((apt) => {
        const aptStartTime = new Date(apt.start_time)
          .toTimeString()
          .substring(0, 5);
        const aptEndTime = new Date(apt.end_time)
          .toTimeString()
          .substring(0, 5);

        return aptStartTime < workStartTime || aptEndTime > workEndTime;
      });

      if (outOfHoursAppointments && outOfHoursAppointments.length > 0) {
        const conflictNotification: ConflictNotification = {
          id: generateUUID(),
          type: "schedule_change",
          staffId: scheduleRecord.staff_id,
          conflictDetails: {
            outOfHoursAppointments,
            newWorkingHours: `${workStartTime} - ${workEndTime}`,
            message: "勤務時間の変更により、予約の調整が必要です。",
          },
          timestamp: new Date(),
          resolved: false,
        };

        this.conflictNotifications.push(conflictNotification);
      }
    } catch (error) {
      await LoggingService.logError(
        "working_hours_conflict_check_failed",
        error instanceof Error ? error : new Error(String(error)),
        { scheduleRecord },
      );
    }
  }

  /**
   * Notify about slot availability after cancellation
   */
  private async notifySlotAvailable(appointmentRecord: any): Promise<void> {
    try {
      await LoggingService.logInfo("slot_available_after_cancellation", {
        appointmentId: appointmentRecord.id,
        staffId: appointmentRecord.staff_id,
        startTime: appointmentRecord.start_time,
        endTime: appointmentRecord.end_time,
      });

      // Could be extended to notify waiting list or suggest rebooking
    } catch (error) {
      await LoggingService.logError(
        "slot_availability_notification_failed",
        error instanceof Error ? error : new Error(String(error)),
        { appointmentRecord },
      );
    }
  }

  // =============================================================================
  // OFFLINE SYNC WITH CONFLICT RESOLUTION
  // =============================================================================

  /**
   * Queue operation for offline processing with conflict awareness
   */
  async queueOfflineOperation(
    operation: OfflineConflictOperation,
  ): Promise<void> {
    try {
      this.pendingOperations.set(operation.id, operation);

      // Store in Supabase sync_queue for persistence
      await supabase.from("sync_queue").insert({
        device_id: operation.id,
        table_name: "appointments",
        operation: operation.operation,
        record_id: operation.appointmentData.id,
        data: operation.appointmentData,
        conflict_resolution: operation.conflictResolution
          ? {
              strategy: operation.conflictResolution,
              originalConflict: operation.originalConflict,
            }
          : {},
      });

      await LoggingService.logInfo("offline_operation_queued", {
        operationId: operation.id,
        operation: operation.operation,
        hasConflictResolution: !!operation.conflictResolution,
      });
    } catch (error) {
      await LoggingService.logError(
        "queue_offline_operation_failed",
        error instanceof Error ? error : new Error(String(error)),
        { operation },
      );
    }
  }

  /**
   * Process pending offline operations when online
   */
  async processPendingOperations(): Promise<void> {
    try {
      const operations = Array.from(this.pendingOperations.values());

      for (const operation of operations) {
        try {
          await this.processOfflineOperation(operation);
          this.pendingOperations.delete(operation.id);
        } catch (error) {
          operation.retryCount++;

          if (operation.retryCount >= 3) {
            await LoggingService.logError(
              "offline_operation_max_retries",
              error instanceof Error ? error : new Error(String(error)),
              { operation },
            );
            this.pendingOperations.delete(operation.id);
          }
        }
      }
    } catch (error) {
      await LoggingService.logError(
        "process_pending_operations_failed",
        error instanceof Error ? error : new Error(String(error)),
        {},
      );
    }
  }

  /**
   * Process individual offline operation
   */
  private async processOfflineOperation(
    operation: OfflineConflictOperation,
  ): Promise<void> {
    try {
      // Use database function for atomic processing with conflict resolution
      const { data: result, error } = await supabase.rpc(
        "process_sync_queue_item",
        {
          p_sync_id: operation.id,
        },
      );

      if (error) {
        throw new Error(`Sync processing failed: ${error.message}`);
      }

      const processResult = result?.[0];

      if (!processResult?.success) {
        throw new Error(processResult?.error_message || "Unknown sync error");
      }

      await LoggingService.logInfo("offline_operation_processed", {
        operationId: operation.id,
        operation: operation.operation,
        success: true,
      });
    } catch (error) {
      await LoggingService.logError(
        "process_offline_operation_failed",
        error instanceof Error ? error : new Error(String(error)),
        { operation },
      );
      throw error;
    }
  }

  // =============================================================================
  // PUBLIC API METHODS
  // =============================================================================

  /**
   * Get current conflict notifications
   */
  getConflictNotifications(): ConflictNotification[] {
    return [...this.conflictNotifications];
  }

  /**
   * Mark conflict notification as resolved
   */
  resolveConflictNotification(notificationId: string): void {
    const notification = this.conflictNotifications.find(
      (n) => n.id === notificationId,
    );
    if (notification) {
      notification.resolved = true;
    }
  }

  /**
   * Clear resolved notifications
   */
  clearResolvedNotifications(): void {
    this.conflictNotifications = this.conflictNotifications.filter(
      (n) => !n.resolved,
    );
  }

  /**
   * Get pending operations count
   */
  getPendingOperationCount(): number {
    return this.pendingOperations.size;
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    if (this.conflictChannel) {
      supabase.removeChannel(this.conflictChannel);
      this.conflictChannel = null;
    }

    this.conflictNotifications = [];
    this.pendingOperations.clear();
  }

  // =============================================================================
  // UTILITY METHODS
  // =============================================================================

  private timeStringToMinutes(timeString: string): number {
    const [hours, minutes] = timeString.split(":").map(Number);
    return hours * 60 + minutes;
  }
}

/**
 * Singleton instance
 */
export const RealtimeConflictService = new RealtimeConflictServiceImpl();
export default RealtimeConflictService;
