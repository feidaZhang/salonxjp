/**
 * Appointment Management Types - CLEAN REBUILD
 *
 * Cultural Compliance: Japanese business hours and staff terminology
 * BSM Support: APPT-001 through APPT-006 scenarios
 * Type Safety: Zero 'any' types - strict enforcement
 */

import { Customer } from "./CoreTypes";

/**
 * BSM APPT-001: Appointment creation and scheduling
 */
export interface AppointmentRequest {
  customerId: string;
  serviceIds: string[];
  staffId: string;
  startTime: Date;
  duration: number; // minutes
  notes?: string;
  salonId: string;
  source: AppointmentSource;
}

export type AppointmentSource =
  | "walk_in"
  | "phone"
  | "online"
  | "staff_booking";

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  customerFormalName: string; // "Name 様"
  services: AppointmentService[];
  staffId: string;
  staffName: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  status: AppointmentStatus;
  notes?: string;
  salonId: string;
  source: AppointmentSource;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppointmentService {
  serviceId: string;
  serviceName: string;
  duration: number;
  price: number;
  staffId: string;
  order: number; // Service order within appointment
}

export type AppointmentStatus =
  | "scheduled"
  | "checked_in"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";

/**
 * BSM APPT-002: Appointment conflict detection
 */
export interface ConflictDetection {
  hasConflict: boolean;
  conflicts: AppointmentConflict[];
  suggestedAlternatives?: TimeSlotSuggestion[];
}

export interface AppointmentConflict {
  type: ConflictType;
  conflictingAppointmentId: string;
  conflictingCustomer: string;
  conflictingStaff: string;
  conflictTimeRange: TimeRange;
  severity: "low" | "medium" | "high";
  description: string;
}

export type ConflictType =
  | "staff_double_booking"
  | "customer_double_booking"
  | "resource_conflict"
  | "business_hours_violation"
  | "break_time_conflict";

export interface TimeRange {
  start: Date;
  end: Date;
}

export interface TimeSlotSuggestion {
  startTime: Date;
  endTime: Date;
  staffId: string;
  staffName: string;
  confidence: number; // 0-1
  reason: string;
}

/**
 * BSM APPT-003: Real-time appointment updates
 */
export interface AppointmentUpdate {
  appointmentId: string;
  updates: Partial<AppointmentRequest>;
  updatedBy: string; // staffId
  reason?: string;
  notifyCustomer: boolean;
}

export interface AppointmentStatusUpdate {
  appointmentId: string;
  newStatus: AppointmentStatus;
  updatedBy: string;
  timestamp: Date;
  notes?: string;
  automaticTransition: boolean;
}

/**
 * BSM APPT-004: Staff scheduling and availability
 */
export interface StaffSchedule {
  staffId: string;
  staffName: string;
  workingHours: WorkingHours;
  appointments: Appointment[];
  breaks: BreakTime[];
  availableSlots: AvailableTimeSlot[];
  utilization: number; // 0-1
}

export interface WorkingHours {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // "09:00"
  endTime: string; // "18:00"
  isWorkingDay: boolean;
  lunchBreak?: BreakTime;
}

export interface BreakTime {
  id: string;
  startTime: Date;
  endTime: Date;
  type: "lunch" | "short_break" | "personal";
  staffId: string;
  isRecurring: boolean;
}

export interface AvailableTimeSlot {
  startTime: Date;
  endTime: Date;
  duration: number;
  staffId: string;
  canAccommodateServices: string[]; // serviceIds that fit in this slot
}

/**
 * BSM APPT-005: Walk-in customer handling
 */
export interface WalkInRequest {
  customerId?: string; // null for new customers
  customerName?: string; // for new customers
  customerPhone?: string;
  serviceIds: string[];
  preferredStaffId?: string;
  urgency: WalkInUrgency;
  estimatedWaitTime?: number;
  salonId: string;
}

export type WalkInUrgency = "low" | "medium" | "high" | "emergency";

export interface WalkInQueueItem {
  id: string;
  customerId?: string;
  customerName: string;
  customerFormalName: string; // "Name 様"
  services: string[];
  preferredStaffId?: string;
  urgency: WalkInUrgency;
  estimatedWaitTime: number;
  actualWaitTime?: number;
  queuePosition: number;
  addedAt: Date;
  status: "waiting" | "assigned" | "in_service" | "completed" | "left";
  salonId: string;
}

/**
 * BSM APPT-006: Appointment cancellation and rescheduling
 */
export interface CancellationRequest {
  appointmentId: string;
  reason: CancellationReason;
  notes?: string;
  cancelledBy: string; // staffId
  notifyCustomer: boolean;
  refundRequired: boolean;
  rescheduleRequested: boolean;
}

export type CancellationReason =
  | "customer_request"
  | "staff_unavailable"
  | "emergency"
  | "weather"
  | "equipment_failure"
  | "health_concern"
  | "no_show";

export interface RescheduleRequest {
  appointmentId: string;
  newStartTime: Date;
  newStaffId?: string;
  newServiceIds?: string[];
  reason: string;
  requestedBy: string; // staffId
  notifyCustomer: boolean;
}

/**
 * Japanese business hours configuration
 */
export interface JapaneseBusinessHours {
  standardHours: {
    weekday: { start: "10:00"; end: "19:00" };
    saturday: { start: "09:00"; end: "18:00" };
    sunday: { start: "10:00"; end: "17:00" };
  };
  holidays: Date[]; // Japanese national holidays
  specialHours: SpecialHoursRule[];
  lunchBreak: {
    start: "12:30";
    end: "13:30";
  };
}

export interface SpecialHoursRule {
  date: Date;
  hours?: { start: string; end: string };
  isClosed: boolean;
  reason: string; // "年末年始", "臨時休業" etc.
}

/**
 * Appointment search and filtering
 */
export interface AppointmentSearchParams {
  salonId: string;
  dateRange?: TimeRange;
  staffIds?: string[];
  customerIds?: string[];
  status?: AppointmentStatus[];
  serviceIds?: string[];
  source?: AppointmentSource[];
  limit?: number;
  offset?: number;
}

export interface AppointmentSearchResult {
  appointments: Appointment[];
  totalCount: number;
  searchTime: number;
  aggregations: AppointmentAggregations;
}

export interface AppointmentAggregations {
  statusCounts: Record<AppointmentStatus, number>;
  staffUtilization: Record<string, number>;
  servicePopularity: Record<string, number>;
  revenueByDay: Record<string, number>;
}

/**
 * Real-time appointment notifications
 */
export interface AppointmentNotification {
  id: string;
  appointmentId: string;
  type: NotificationType;
  title: string;
  message: string;
  recipientType: "staff" | "customer" | "system";
  recipientId?: string;
  scheduledFor?: Date;
  sentAt?: Date;
  status: "pending" | "sent" | "delivered" | "failed";
  salonId: string;
}

export type NotificationType =
  | "appointment_confirmation"
  | "appointment_reminder"
  | "appointment_cancelled"
  | "appointment_rescheduled"
  | "staff_assignment"
  | "walk_in_ready"
  | "service_completed";

/**
 * Appointment analytics and reporting
 */
export interface AppointmentMetrics {
  period: TimeRange;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  noShowRate: number;
  averageServiceDuration: number;
  staffUtilizationRates: Record<string, number>;
  peakHours: Array<{ hour: number; appointmentCount: number }>;
  servicePerformance: ServicePerformanceMetric[];
  customerSatisfaction?: number;
}

export interface ServicePerformanceMetric {
  serviceId: string;
  serviceName: string;
  totalBookings: number;
  completionRate: number;
  averageDuration: number;
  revenue: number;
  popularTimeSlots: string[];
}
