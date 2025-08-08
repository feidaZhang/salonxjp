/**
 * Break Service - Comprehensive Break Time Management for SalonX Tablet
 *
 * Professional break time management with CRUD operations, recurring breaks,
 * conflict detection, and calendar integration. Designed for Japanese salon
 * workflows with proper break type handling and cultural compliance.
 *
 * Features:
 * - CRUD operations for staff breaks
 * - Recurring break management (daily, weekly, weekdays)
 * - Conflict detection with appointments and other breaks
 * - Integration with staff schedules and capacity calculations
 * - Japanese break types (小休憩, 昼休み, 私用休憩)
 * - Multi-tenant security with RLS
 * - Offline support with operation queuing
 * - Audit logging for all break changes
 */

import { supabase } from "./supabase";
import { OfflineService } from "./OfflineService";
import { LoggingService } from "./LoggingService";
import {
  JAPANESE_TERMS,
  formatJapaneseDate,
  formatJapaneseTime as _formatJapaneseTime,
} from "../utils/culturalCompliance";
import { generateUUID } from "../utils/uuid";

// Types
import type {
  BusinessUser,
  BusinessStaffSchedule as _BusinessStaffSchedule,
  TimeSlot as _TimeSlot,
  OperationResult,
} from "@salonx/shared-types";

// ============================================
// INTERFACES & TYPES
// ============================================

export interface StaffBreakData {
  id?: string;
  salonId: string;
  staffId: string;
  date: Date;
  startTime: string; // HH:MM
  duration: number; // minutes
  breakType: "lunch" | "short" | "personal";
  notes?: string;
  isRecurring?: boolean;
  recurringPattern?: RecurringPattern;
  createdAt?: Date;
  createdBy?: string;

  // Relations (populated by joins)
  staff?: BusinessUser;

  // Computed properties
  endTime: string; // HH:MM
  formattedTimeRange: string; // "12:00 - 13:00"
  formattedDate: string; // "2024年12月15日"
  breakTypeDisplay: string; // Japanese break type text
  canBeEdited: boolean;
  canBeDeleted: boolean;
  isToday: boolean;
  isPast: boolean;
}

export interface RecurringPattern {
  frequency: "daily" | "weekly" | "weekdays" | "weekends";
  endDate?: Date;
  daysOfWeek?: number[]; // 0-6, Sunday = 0
}

export interface BreakConflict {
  type:
    | "appointment_conflict"
    | "break_overlap"
    | "outside_working_hours"
    | "too_long";
  message: string; // Japanese error message
  conflictingBreakId?: string;
  conflictingAppointmentId?: string;
  suggestedAlternatives: string[]; // Alternative time slots
}

export interface BreakValidationResult {
  isValid: boolean;
  conflicts: BreakConflict[];
  warnings: string[]; // Non-blocking warnings
}

// Database types
interface DatabaseStaffBreak {
  id: string;
  salon_id: string;
  staff_id: string;
  date: string;
  start_time: string;
  duration: number;
  break_type: string;
  notes: string | null;
  created_at: string;
  created_by: string | null;
}

// ============================================
// CONSTANTS
// ============================================

const BREAK_TYPE_LABELS = {
  short: "小休憩",
  lunch: "昼休み",
  personal: "私用休憩",
} as const;

const MAX_BREAK_DURATION = 480; // 8 hours in minutes
const MIN_BREAK_DURATION = 5; // 5 minutes minimum

// ============================================
// BREAK SERVICE IMPLEMENTATION
// ============================================

class BreakServiceImpl {
  private offlineQueue: any[] = [];
  private subscriptions: Map<string, any> = new Map();

  // =============================================================================
  // CRUD OPERATIONS
  // =============================================================================

  /**
   * Create a new staff break
   */
  async createBreak(
    breakData: StaffBreakData,
  ): Promise<OperationResult<StaffBreakData>> {
    try {
      // Validate break data
      const validation = await this.validateBreak(breakData);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.conflicts[0]?.message || "休憩の作成に失敗しました",
        };
      }

      // Check if we're offline
      const isOnline = await this.checkOnlineStatus();
      if (!isOnline) {
        // Add to offline queue
        const offlineOperation = {
          id: generateUUID(),
          operation: "create_break",
          data: breakData,
          timestamp: new Date(),
        };
        this.offlineQueue.push(offlineOperation);
        await OfflineService.queueOperation("break_create", offlineOperation);

        return {
          success: true,
          data: this.createMockBreak(breakData),
          message: "休憩を設定しました（オフライン）",
        };
      }

      // Get current user for audit trail
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: "認証が必要です" };
      }

      // Insert break into database
      const { data, error } = await supabase
        .from("staff_breaks")
        .insert({
          salon_id: breakData.salonId,
          staff_id: breakData.staffId,
          date: breakData.date.toISOString().split("T")[0],
          start_time: breakData.startTime,
          duration: breakData.duration,
          break_type: breakData.breakType,
          notes: breakData.notes || null,
          created_by: user.id,
        })
        .select(
          `
          *,
          staff:users(id, name, email, role)
        `,
        )
        .single();

      if (error) {
        console.error("Break creation error:", error);
        return {
          success: false,
          error: error.message.includes("staff_breaks_no_overlap")
            ? "他の休憩時間と重複しています"
            : "休憩の作成に失敗しました",
        };
      }

      const businessBreak = this.toBusinessBreak(data);

      // Log break creation
      await LoggingService.logBreakAction("create", businessBreak.id!, {
        staffId: breakData.staffId,
        date: formatJapaneseDate(breakData.date),
        timeRange: businessBreak.formattedTimeRange,
        breakType: businessBreak.breakTypeDisplay,
      });

      return {
        success: true,
        data: businessBreak,
        message: "休憩を設定しました",
      };
    } catch (error) {
      console.error("Break creation error:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : JAPANESE_TERMS.genericError,
      };
    }
  }

  /**
   * Create recurring breaks
   */
  async createRecurringBreak(
    breakData: StaffBreakData,
  ): Promise<
    OperationResult<{ createdCount: number; breaks: StaffBreakData[] }>
  > {
    try {
      if (!breakData.isRecurring || !breakData.recurringPattern) {
        return {
          success: false,
          error: "繰り返しパターンが指定されていません",
        };
      }

      const pattern = breakData.recurringPattern;
      const dates = this.generateRecurringDates(breakData.date, pattern);

      if (dates.length === 0) {
        return { success: false, error: "有効な日付が生成されませんでした" };
      }

      if (dates.length > 100) {
        return {
          success: false,
          error: "繰り返し期間が長すぎます（最大100日）",
        };
      }

      const createdBreaks: StaffBreakData[] = [];
      const errors: string[] = [];

      // Create breaks for each date
      for (const date of dates) {
        const singleBreakData: StaffBreakData = {
          ...breakData,
          date,
          isRecurring: false, // Individual breaks are not recurring
          recurringPattern: undefined,
        };

        const result = await this.createBreak(singleBreakData);
        if (result.success && result.data) {
          createdBreaks.push(result.data);
        } else {
          errors.push(`${formatJapaneseDate(date)}: ${result.error}`);
        }
      }

      if (createdBreaks.length === 0) {
        return {
          success: false,
          error: `繰り返し休憩の作成に失敗しました:\n${errors.slice(0, 3).join("\n")}`,
        };
      }

      // Log recurring break creation
      await LoggingService.logBreakAction("create_recurring", "", {
        staffId: breakData.staffId,
        pattern: pattern.frequency,
        startDate: formatJapaneseDate(breakData.date),
        endDate: pattern.endDate
          ? formatJapaneseDate(pattern.endDate)
          : undefined,
        createdCount: createdBreaks.length,
        errorCount: errors.length,
      });

      return {
        success: true,
        data: {
          createdCount: createdBreaks.length,
          breaks: createdBreaks,
        },
        message: `繰り返し休憩を設定しました（${createdBreaks.length}件）${errors.length > 0 ? `\n申し訳ございません、${errors.length}件でエラーが発生しました` : ""}`,
      };
    } catch (error) {
      console.error("Recurring break creation error:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : JAPANESE_TERMS.genericError,
      };
    }
  }

  /**
   * Update an existing break
   */
  async updateBreak(
    breakId: string,
    updateData: Partial<StaffBreakData>,
  ): Promise<OperationResult<StaffBreakData>> {
    try {
      // Get existing break for comparison
      const existingResult = await this.getBreakById(breakId);
      if (!existingResult.success || !existingResult.data) {
        return { success: false, error: "休憩が見つかりません" };
      }

      const existingBreak = existingResult.data;
      const updatedBreak: StaffBreakData = { ...existingBreak, ...updateData };

      // Validate updated break
      const validation = await this.validateBreak(updatedBreak, breakId);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.conflicts[0]?.message || "休憩の更新に失敗しました",
        };
      }

      // Update in database
      const { data, error } = await supabase
        .from("staff_breaks")
        .update({
          start_time: updatedBreak.startTime,
          duration: updatedBreak.duration,
          break_type: updatedBreak.breakType,
          notes: updatedBreak.notes || null,
        })
        .eq("id", breakId)
        .select(
          `
          *,
          staff:users(id, name, email, role)
        `,
        )
        .single();

      if (error) {
        console.error("Break update error:", error);
        return { success: false, error: "休憩の更新に失敗しました" };
      }

      const businessBreak = this.toBusinessBreak(data);

      // Log break update
      await LoggingService.logBreakAction("update", breakId, {
        changes: this.getChangesSummary(existingBreak, updatedBreak),
      });

      return {
        success: true,
        data: businessBreak,
        message: "休憩を更新しました",
      };
    } catch (error) {
      console.error("Break update error:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : JAPANESE_TERMS.genericError,
      };
    }
  }

  /**
   * Delete a break
   */
  async deleteBreak(breakId: string): Promise<OperationResult<void>> {
    try {
      // Get break details for logging
      const existingResult = await this.getBreakById(breakId);

      const { error } = await supabase
        .from("staff_breaks")
        .delete()
        .eq("id", breakId);

      if (error) {
        console.error("Break deletion error:", error);
        return { success: false, error: "休憩の削除に失敗しました" };
      }

      // Log break deletion
      if (existingResult.success && existingResult.data) {
        await LoggingService.logBreakAction("delete", breakId, {
          staffId: existingResult.data.staffId,
          date: existingResult.data.formattedDate,
          timeRange: existingResult.data.formattedTimeRange,
        });
      }

      return {
        success: true,
        message: "休憩を削除しました",
      };
    } catch (error) {
      console.error("Break deletion error:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : JAPANESE_TERMS.genericError,
      };
    }
  }

  // =============================================================================
  // QUERY OPERATIONS
  // =============================================================================

  /**
   * Get break by ID
   */
  async getBreakById(
    breakId: string,
  ): Promise<OperationResult<StaffBreakData>> {
    try {
      const { data, error } = await supabase
        .from("staff_breaks")
        .select(
          `
          *,
          staff:users(id, name, email, role)
        `,
        )
        .eq("id", breakId)
        .single();

      if (error) {
        return { success: false, error: "休憩が見つかりません" };
      }

      return {
        success: true,
        data: this.toBusinessBreak(data),
      };
    } catch (error) {
      console.error("Get break by ID error:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : JAPANESE_TERMS.genericError,
      };
    }
  }

  /**
   * Get breaks for a specific date
   */
  async getBreaksForDate(date: Date): Promise<StaffBreakData[]> {
    try {
      const dateStr = date.toISOString().split("T")[0];

      const { data, error } = await supabase
        .from("staff_breaks")
        .select(
          `
          *,
          staff:users(id, name, email, role)
        `,
        )
        .eq("date", dateStr)
        .order("start_time", { ascending: true });

      if (error) {
        console.error("Get breaks for date error:", error);
        return [];
      }

      return data.map(this.toBusinessBreak);
    } catch (error) {
      console.error("Get breaks for date error:", error);
      return [];
    }
  }

  /**
   * Get breaks for a staff member within date range
   */
  async getStaffBreaks(
    staffId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<StaffBreakData[]> {
    try {
      const startDateStr = startDate.toISOString().split("T")[0];
      const endDateStr = endDate.toISOString().split("T")[0];

      const { data, error } = await supabase
        .from("staff_breaks")
        .select(
          `
          *,
          staff:users(id, name, email, role)
        `,
        )
        .eq("staff_id", staffId)
        .gte("date", startDateStr)
        .lte("date", endDateStr)
        .order("date", { ascending: true })
        .order("start_time", { ascending: true });

      if (error) {
        console.error("Get staff breaks error:", error);
        return [];
      }

      return data.map(this.toBusinessBreak);
    } catch (error) {
      console.error("Get staff breaks error:", error);
      return [];
    }
  }

  /**
   * Get all breaks for a date range (for calendar display)
   */
  async getBreaksForDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<StaffBreakData[]> {
    try {
      const startDateStr = startDate.toISOString().split("T")[0];
      const endDateStr = endDate.toISOString().split("T")[0];

      const { data, error } = await supabase
        .from("staff_breaks")
        .select(
          `
          *,
          staff:users(id, name, email, role)
        `,
        )
        .gte("date", startDateStr)
        .lte("date", endDateStr)
        .order("date", { ascending: true })
        .order("staff_id", { ascending: true })
        .order("start_time", { ascending: true });

      if (error) {
        console.error("Get breaks for date range error:", error);
        return [];
      }

      return data.map(this.toBusinessBreak);
    } catch (error) {
      console.error("Get breaks for date range error:", error);
      return [];
    }
  }

  // =============================================================================
  // VALIDATION & CONFLICT DETECTION
  // =============================================================================

  /**
   * Validate break data and check for conflicts
   */
  async validateBreak(
    breakData: StaffBreakData,
    excludeBreakId?: string,
  ): Promise<BreakValidationResult> {
    const conflicts: BreakConflict[] = [];
    const warnings: string[] = [];

    try {
      // Basic validation
      if (breakData.duration < MIN_BREAK_DURATION) {
        conflicts.push({
          type: "too_long",
          message: `休憩時間は${MIN_BREAK_DURATION}分以上で設定してください`,
          suggestedAlternatives: [],
        });
      }

      if (breakData.duration > MAX_BREAK_DURATION) {
        conflicts.push({
          type: "too_long",
          message: `休憩時間は${MAX_BREAK_DURATION}分以内で設定してください`,
          suggestedAlternatives: [],
        });
      }

      // Check for appointment conflicts
      const appointmentConflicts =
        await this.checkAppointmentConflicts(breakData);
      conflicts.push(...appointmentConflicts);

      // Check for break overlaps
      const breakOverlaps = await this.checkBreakOverlaps(
        breakData,
        excludeBreakId,
      );
      conflicts.push(...breakOverlaps);

      // Check working hours
      const workingHoursConflict = await this.checkWorkingHours(breakData);
      if (workingHoursConflict) {
        conflicts.push(workingHoursConflict);
      }

      // Add warnings for long breaks
      if (breakData.duration > 120) {
        warnings.push("2時間を超える休憩時間が設定されています");
      }

      return {
        isValid: conflicts.length === 0,
        conflicts,
        warnings,
      };
    } catch (error) {
      console.error("Break validation error:", error);
      return {
        isValid: false,
        conflicts: [
          {
            type: "too_long",
            message: "申し訳ございません、休憩の検証中にエラーが発生しました",
            suggestedAlternatives: [],
          },
        ],
        warnings: [],
      };
    }
  }

  /**
   * Check for conflicts with appointments
   */
  private async checkAppointmentConflicts(
    breakData: StaffBreakData,
  ): Promise<BreakConflict[]> {
    try {
      const { data: hasConflict } = await supabase.rpc(
        "check_break_appointment_conflict",
        {
          p_staff_id: breakData.staffId,
          p_date: breakData.date.toISOString().split("T")[0],
          p_start_time: breakData.startTime,
          p_duration: breakData.duration,
        },
      );

      if (hasConflict) {
        return [
          {
            type: "appointment_conflict",
            message: "既存の予約と重複しています",
            suggestedAlternatives:
              await this.suggestAlternativeTimeSlots(breakData),
          },
        ];
      }

      return [];
    } catch (error) {
      console.error("Appointment conflict check error:", error);
      return [];
    }
  }

  /**
   * Check for overlaps with other breaks
   */
  private async checkBreakOverlaps(
    breakData: StaffBreakData,
    excludeBreakId?: string,
  ): Promise<BreakConflict[]> {
    try {
      const dateStr = breakData.date.toISOString().split("T")[0];
      const [startHour, startMinute] = breakData.startTime
        .split(":")
        .map(Number);
      const startMinutes = startHour * 60 + startMinute;
      const endMinutes = startMinutes + breakData.duration;

      let query = supabase
        .from("staff_breaks")
        .select("id, start_time, duration")
        .eq("staff_id", breakData.staffId)
        .eq("date", dateStr);

      if (excludeBreakId) {
        query = query.neq("id", excludeBreakId);
      }

      const { data: existingBreaks, error } = await query;

      if (error) {
        console.error("Break overlap check error:", error);
        return [];
      }

      const overlappingBreaks =
        existingBreaks?.filter((existingBreak) => {
          const [existingHour, existingMinute] = existingBreak.start_time
            .split(":")
            .map(Number);
          const existingStartMinutes = existingHour * 60 + existingMinute;
          const existingEndMinutes =
            existingStartMinutes + existingBreak.duration;

          return (
            startMinutes < existingEndMinutes &&
            endMinutes > existingStartMinutes
          );
        }) || [];

      if (overlappingBreaks.length > 0) {
        return [
          {
            type: "break_overlap",
            message: "他の休憩時間と重複しています",
            conflictingBreakId: overlappingBreaks[0].id,
            suggestedAlternatives:
              await this.suggestAlternativeTimeSlots(breakData),
          },
        ];
      }

      return [];
    } catch (error) {
      console.error("Break overlap check error:", error);
      return [];
    }
  }

  /**
   * Check if break is within working hours
   */
  private async checkWorkingHours(
    breakData: StaffBreakData,
  ): Promise<BreakConflict | null> {
    try {
      const dateStr = breakData.date.toISOString().split("T")[0];

      const { data: schedule, error } = await supabase
        .from("staff_schedules")
        .select("start_time, end_time, is_available")
        .eq("staff_id", breakData.staffId)
        .eq("date", dateStr)
        .single();

      if (error || !schedule || !schedule.is_available) {
        return {
          type: "outside_working_hours",
          message: "スタッフの勤務日ではありません",
          suggestedAlternatives: [],
        };
      }

      if (schedule.start_time && schedule.end_time) {
        const [startHour, startMinute] = breakData.startTime
          .split(":")
          .map(Number);
        const breakStartMinutes = startHour * 60 + startMinute;
        const breakEndMinutes = breakStartMinutes + breakData.duration;

        const [workStartHour, workStartMinute] = schedule.start_time
          .split(":")
          .map(Number);
        const workStartMinutes = workStartHour * 60 + workStartMinute;

        const [workEndHour, workEndMinute] = schedule.end_time
          .split(":")
          .map(Number);
        const workEndMinutes = workEndHour * 60 + workEndMinute;

        if (
          breakStartMinutes < workStartMinutes ||
          breakEndMinutes > workEndMinutes
        ) {
          return {
            type: "outside_working_hours",
            message: `勤務時間外です（${schedule.start_time} - ${schedule.end_time}）`,
            suggestedAlternatives: [],
          };
        }
      }

      return null;
    } catch (error) {
      console.error("Working hours check error:", error);
      return null;
    }
  }

  /**
   * Suggest alternative time slots for conflicts
   */
  private async suggestAlternativeTimeSlots(
    breakData: StaffBreakData,
  ): Promise<string[]> {
    try {
      // Simple suggestion: try 30 minutes before and after
      const [hour, minute] = breakData.startTime.split(":").map(Number);
      const alternatives: string[] = [];

      // 30 minutes before
      const earlierMinutes = hour * 60 + minute - 30;
      if (earlierMinutes >= 9 * 60) {
        // Not before 9:00 AM
        const earlierHour = Math.floor(earlierMinutes / 60);
        const earlierMin = earlierMinutes % 60;
        alternatives.push(
          `${earlierHour.toString().padStart(2, "0")}:${earlierMin.toString().padStart(2, "0")}`,
        );
      }

      // 30 minutes after
      const laterMinutes = hour * 60 + minute + 30;
      if (laterMinutes + breakData.duration <= 18 * 60) {
        // Not after 6:00 PM
        const laterHour = Math.floor(laterMinutes / 60);
        const laterMin = laterMinutes % 60;
        alternatives.push(
          `${laterHour.toString().padStart(2, "0")}:${laterMin.toString().padStart(2, "0")}`,
        );
      }

      return alternatives;
    } catch (error) {
      console.error("Alternative suggestion error:", error);
      return [];
    }
  }

  // =============================================================================
  // HELPER FUNCTIONS
  // =============================================================================

  /**
   * Convert database break to business break
   */
  private toBusinessBreak(
    dbBreak: DatabaseStaffBreak & { staff?: any },
  ): StaffBreakData {
    const date = new Date(dbBreak.date + "T00:00:00");
    const [startHour, startMinute] = dbBreak.start_time.split(":").map(Number);
    const endMinutes = startHour * 60 + startMinute + dbBreak.duration;
    const endHour = Math.floor(endMinutes / 60);
    const endMin = endMinutes % 60;
    const endTime = `${endHour.toString().padStart(2, "0")}:${endMin.toString().padStart(2, "0")}`;

    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const isPast = date < now;

    return {
      id: dbBreak.id,
      salonId: dbBreak.salon_id,
      staffId: dbBreak.staff_id,
      date,
      startTime: dbBreak.start_time,
      duration: dbBreak.duration,
      breakType: dbBreak.break_type as "lunch" | "short" | "personal",
      notes: dbBreak.notes || undefined,
      createdAt: new Date(dbBreak.created_at),
      createdBy: dbBreak.created_by || undefined,
      staff: dbBreak.staff,

      // Computed properties
      endTime,
      formattedTimeRange: `${dbBreak.start_time} - ${endTime}`,
      formattedDate: formatJapaneseDate(date),
      breakTypeDisplay:
        BREAK_TYPE_LABELS[
          dbBreak.break_type as keyof typeof BREAK_TYPE_LABELS
        ] || dbBreak.break_type,
      canBeEdited: !isPast,
      canBeDeleted: !isPast,
      isToday,
      isPast,
    };
  }

  /**
   * Generate dates for recurring breaks
   */
  private generateRecurringDates(
    startDate: Date,
    pattern: RecurringPattern,
  ): Date[] {
    const dates: Date[] = [];
    const current = new Date(startDate);
    const endDate =
      pattern.endDate ||
      new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000); // Default: 30 days

    while (current <= endDate && dates.length < 100) {
      let shouldInclude = false;

      switch (pattern.frequency) {
        case "daily":
          shouldInclude = true;
          break;
        case "weekdays":
          shouldInclude = current.getDay() >= 1 && current.getDay() <= 5;
          break;
        case "weekly":
          shouldInclude = current.getDay() === startDate.getDay();
          break;
        case "weekends":
          shouldInclude = current.getDay() === 0 || current.getDay() === 6;
          break;
      }

      if (pattern.daysOfWeek && pattern.daysOfWeek.length > 0) {
        shouldInclude =
          shouldInclude && pattern.daysOfWeek.includes(current.getDay());
      }

      if (shouldInclude) {
        dates.push(new Date(current));
      }

      current.setDate(current.getDate() + 1);
    }

    return dates;
  }

  /**
   * Create mock break for offline mode
   */
  private createMockBreak(breakData: StaffBreakData): StaffBreakData {
    const mockId = generateUUID();
    const [startHour, startMinute] = breakData.startTime.split(":").map(Number);
    const endMinutes = startHour * 60 + startMinute + breakData.duration;
    const endHour = Math.floor(endMinutes / 60);
    const endMin = endMinutes % 60;
    const endTime = `${endHour.toString().padStart(2, "0")}:${endMin.toString().padStart(2, "0")}`;

    return {
      ...breakData,
      id: mockId,
      createdAt: new Date(),
      endTime,
      formattedTimeRange: `${breakData.startTime} - ${endTime}`,
      formattedDate: formatJapaneseDate(breakData.date),
      breakTypeDisplay: BREAK_TYPE_LABELS[breakData.breakType],
      canBeEdited: true,
      canBeDeleted: true,
      isToday: breakData.date.toDateString() === new Date().toDateString(),
      isPast: breakData.date < new Date(),
    };
  }

  /**
   * Get changes summary for audit logging
   */
  private getChangesSummary(
    oldBreak: StaffBreakData,
    newBreak: StaffBreakData,
  ): Record<string, any> {
    const changes: Record<string, any> = {};

    if (oldBreak.startTime !== newBreak.startTime) {
      changes.startTime = { old: oldBreak.startTime, new: newBreak.startTime };
    }

    if (oldBreak.duration !== newBreak.duration) {
      changes.duration = { old: oldBreak.duration, new: newBreak.duration };
    }

    if (oldBreak.breakType !== newBreak.breakType) {
      changes.breakType = { old: oldBreak.breakType, new: newBreak.breakType };
    }

    if (oldBreak.notes !== newBreak.notes) {
      changes.notes = { old: oldBreak.notes, new: newBreak.notes };
    }

    return changes;
  }

  /**
   * Check online status
   */
  private async checkOnlineStatus(): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from("salons")
        .select("id")
        .limit(1);
      return !error;
    } catch {
      return false;
    }
  }
}

// Export singleton instance
export const BreakService = new BreakServiceImpl();
export default BreakService;
