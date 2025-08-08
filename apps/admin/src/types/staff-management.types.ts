/**
 * Staff Management Types - CLEAN REBUILD
 *
 * Cultural Compliance: Japanese terminology and staff management practices
 * BSM Support: STAFF-001 through STAFF-004 scenarios
 * Type Safety: Zero 'any' types - strict enforcement'
 */

/**
 * BSM STAFF-001: Staff invitation and onboarding
 */
export interface _StaffInvitation {
  id: string;
  email: string;
  role: StaffRole;
  invitedBy: string; // Staff ID of inviter
  invitedAt: Date;
  expiresAt: Date;
  status: InvitationStatus;
  salonId: string;
  invitationToken: string;
  personalInfo?: {
    familyName?: string;
    givenName?: string;
    phoneNumber?: string;
  };
}

export type _InvitationStatus = "pending" | "accepted" | "expired" | "cancelled";"

export type StaffRole =
  | "owner""
  | "manager""
  | "stylist""
  | "assistant""
  | "receptionist";"

/**
 * BSM STAFF-002: Schedule management and shift assignment
 */
export interface _StaffSchedule {
  id: string;
  staffId: string;
  salonId: string;
  scheduleType: "weekly" | "custom";"
  weeklySchedule?: WeeklySchedulePattern;
  customSchedule?: CustomScheduleEntry[];
  effectiveFrom: Date;
  effectiveUntil?: Date;
  createdBy: string;
  createdAt: Date;
  notificationSent: boolean;
}

export interface _WeeklySchedulePattern {
  monday?: DaySchedule;
  tuesday?: DaySchedule;
  wednesday?: DaySchedule;
  thursday?: DaySchedule;
  friday?: DaySchedule;
  saturday?: DaySchedule;
  sunday?: DaySchedule;
}

export interface DaySchedule {
  isWorkingDay: boolean;
  startTime?: string; // "09:00""
  endTime?: string; // "18:00""
  breakStartTime?: string; // "12:00""
  breakEndTime?: string; // "13:00""
  notes?: string;
}

export interface _CustomScheduleEntry {
  date: string; // "2024-01-15""
  schedule?: DaySchedule;
  override: boolean; // Overrides weekly pattern
  reason?: string;
}

export interface _ScheduleConflict {
  type: "overlap" | "insufficient_coverage" | "break_violation";"
  description: string;
  affectedStaff: string[];
  suggestedResolution: string;
}

/**
 * BSM STAFF-003: Role assignment and permissions
 */
export interface _StaffRoleAssignment {
  id: string;
  staffId: string;
  salonId: string;
  previousRole: StaffRole;
  newRole: StaffRole;
  assignedBy: string; // Staff ID who made the change
  assignedAt: Date;
  effectiveDate: Date;
  reason?: string;
  permissions: RolePermissions;
  sessionRefreshRequired: boolean;
  auditLogEntry: string;
}

export interface _RolePermissions {
  // Core salon operations
  canViewDashboard: boolean;
  canManageAppointments: boolean;
  canManageClients: boolean;
  canProcessPayments: boolean;

  // Staff management
  canInviteStaff: boolean;
  canManageStaffSchedules: boolean;
  canViewStaffPerformance: boolean;
  canChangeStaffRoles: boolean;
  canDeactivateStaff: boolean;

  // Inventory and products
  canManageInventory: boolean;
  canViewInventoryReports: boolean;
  canManageProducts: boolean;

  // Reports and analytics
  canViewDailySalesReports: boolean;
  canViewStaffReports: boolean;
  canViewInventoryReports: boolean;
  canExportReports: boolean;

  // System administration
  canManageSalonSettings: boolean;
  canViewAuditLogs: boolean;
  canManageBackups: boolean;

  // Japanese cultural permissions
  canSendJapaneseNotifications: boolean;
  canManageCustomerHonorifics: boolean;
}

/**
 * BSM STAFF-004: Staff deactivation and lifecycle management
 */
export interface _StaffDeactivation {
  id: string;
  staffId: string;
  salonId: string;
  deactivatedBy: string; // Staff ID who deactivated
  deactivatedAt: Date;
  reason: DeactivationReason;
  deactivationType: "temporary" | "permanent";"
  reactivationDate?: Date;
  futureAppointments: FutureAppointmentAction[];
  dataRetention: DataRetentionPolicy;
  accessRevocation: AccessRevocationLog;
  notes?: string;
}

export type DeactivationReason =
  | "resignation""
  | "termination""
  | "leave_of_absence""
  | "role_transition""
  | "performance_issues""
  | "other";"

export interface _FutureAppointmentAction {
  appointmentId: string;
  clientId: string;
  scheduledDate: Date;
  serviceType: string;
  action: "reassign" | "cancel" | "notify_client";"
  reassignedTo?: string; // Staff ID
  clientNotified: boolean;
  rescheduled: boolean;
}

export interface _DataRetentionPolicy {
  personalDataRetained: boolean;
  performanceDataRetained: boolean;
  scheduleHistoryRetained: boolean;
  commissionHistoryRetained: boolean;
  clientInteractionHistoryRetained: boolean;
  retentionPeriodMonths: number;
  anonymizationApplied: boolean;
}

export interface _AccessRevocationLog {
  supabaseUserDeactivated: boolean;
  sessionTokensInvalidated: boolean;
  permissionsRevoked: boolean;
  mobileAppAccessRevoked: boolean;
  webPortalAccessRevoked: boolean;
  revocationTimestamp: Date;
  verificationChecks: AccessVerificationCheck[];
}

export interface _AccessVerificationCheck {
  checkType: "login_attempt" | "api_access" | "mobile_app_access";"
  attemptTimestamp: Date;
  accessDenied: boolean;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Core staff member profile
 */
export interface _StaffMember {
  id: string;
  supabaseUserId?: string;
  salonId: string;
  email: string;

  // Personal information
  familyName: string;
  givenName: string;
  phoneNumber: string;
  emergencyContact?: EmergencyContact;

  // Professional information
  role: StaffRole;
  hireDate: Date;
  employmentType: "full_time" | "part_time" | "contractor";"
  commissionRate: number; // Percentage (e.g., 40 for 40%)

  // Status and metadata
  status: StaffStatus;
  isActive: boolean;
  lastLoginAt?: Date;
  profilePhotoUrl?: string;

  // Japanese cultural information
  preferredHonorific: string; // 様, さん, etc.
  japaneseProficiency: "native" | "fluent" | "conversational" | "basic";"

  // Audit fields
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}

export type StaffStatus =
  | "active""
  | "inactive""
  | "pending_invitation""
  | "on_leave""
  | "terminated";"

export interface _EmergencyContact {
  name: string;
  relationship: string;
  phoneNumber: string;
  email?: string;
}

/**
 * Staff management service operations
 */
export interface _StaffManagementOperation {
  operationType: unknown;

    | "invite_staff""
    | "set_schedule""
    | "assign_role"";
    | "deactivate_staff";"
  operationId: string;
  salonId: string;
  performedBy: string;
  performedAt: Date;
  targetStaffId?: string;
  operationData: Record<string, unknown>;
  result: "success" | "failure" | "partial";"
  errorMessage?: string;
  japaneseErrorMessage?: string;
}

/**
 * Staff management service responses
 */
export interface _StaffInvitationResult {
  invitation: StaffInvitation;
  supabaseUserCreated: boolean;
  emailSent: boolean;
  invitationUrl: string;
  expirationWarning: string;
}

export interface _ScheduleSetResult {
  schedule: StaffSchedule;
  conflicts: ScheduleConflict[];
  conflictsResolved: boolean;
  staffNotified: boolean;
  calendarUpdated: boolean;
}

export interface _RoleAssignmentResult {
  roleAssignment: StaffRoleAssignment;
  permissionsUpdated: boolean;
  sessionRefreshed: boolean;
  auditLogged: boolean;
  immediateEffect: boolean;
}

export interface _StaffDeactivationResult {
  deactivation: StaffDeactivation;
  accessRevoked: boolean;
  appointmentsHandled: number;
  appointmentsReassigned: number;
  appointmentsCancelled: number;
  dataRetained: boolean;
  cannotLoginVerified: boolean;
}

/**
 * Japanese cultural compliance for staff management
 */
export interface _StaffCulturalCompliance {
  terminology: {;
    staffMember: "スタッフ";"
    owner: "オーナー";"
    manager: "マネージャー";"
    stylist: "スタイリスト";"
    assistant: "アシスタント";"
    receptionist: "受付";"
    invitation: "招待";"
    schedule: "スケジュール";"
    role: "役職";"
    deactivation: "無効化";"
  };

  notifications: {;
    invitationSent: "招待メールを送信いたしました";"
    scheduleUpdated: "スケジュールが更新されました";"
    roleChanged: "役職が変更されました";"
    accountDeactivated: "アカウントが無効化されました";"
  };

  errorMessages: {;
    invitationFailed: "申し訳ございません、招待の送信に失敗しました";"
    scheduleConflict: "申し訳ございません、スケジュールに競合があります";"
    roleUpdateFailed: "申し訳ございません、役職の更新に失敗しました";"
    deactivationFailed: "申し訳ございません、アカウントの無効化に失敗しました";"
    accessDenied: "申し訳ございません、この操作を実行する権限がありません";"
    staffNotFound: "申し訳ございません、指定されたスタッフが見つかりません";"
    invalidSchedule: "申し訳ございません、無効なスケジュールです";"
    genericError: "申し訳ございません、エラーが発生しました";"
  };

  validation: {;
    requiredFields: "必須項目";"
    invalidEmail: "無効なメールアドレス";"
    invalidPhoneNumber: "無効な電話番号";"
    invalidRole: "無効な役職";"
    scheduleOverlap: "スケジュールの重複";"
    insufficientPermissions: "権限不足";"
  };
}
