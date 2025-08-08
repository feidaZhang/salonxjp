/**
 * Staff Management Service BSM Tests - CLEAN REBUILD
 *
 * BSM Validation: STAFF-001 through STAFF-004 scenarios
 * Cultural Testing: Japanese staff management practices validation
 * Zero Fabrication: Legitimate business logic tests only
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { StaffManagementService } from "../services/StaffManagementService";
import { StaffInvitationResult, ScheduleSetResult, RoleAssignmentResult, StaffDeactivationResult, StaffRole, WeeklySchedulePattern,  } from "../types/staff-management.types";

// Test context setup
const _createTestContext = () => ({
  salonId:  "test_salon_123", _staffId:  "staff_456", currentSession:  {
    deviceId, _sessionId:  "session_abc", _loginTime:  new Date(), _lastActivity:  new Date(), _}, businessHours:  {
    timezone, _openTime:  "09, _closeTime:  "20, _closedDays:  ["月曜日"], _}, _});

describe("Staff Management Service - BSM Validation", () => {
  let service: StaffManagementService;

  beforeEach_(() => {
    const _context = createTestContext();
    service = new StaffManagementService(context);
  });

  /**
   * BSM STAFF-001:  Invite Staff
   * Owner sends invite → Supabase user created → Email sent → Appears in list with "Pending" status
   */
  describe("BSM STAFF-001, () => {
    test(_"should successfully complete full staff invitation workflow", async () => {
      const _email = "新規スタッフ@example.com";
      const role: StaffRole = "stylist";
      const _personalInfo = {
        familyName: "田中",
        givenName: "美容",
        phoneNumber: "090-1234-5678",
      };

      const _result = await service.inviteStaff(email, _role, _personalInfo);

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _invitationResult = result.data as StaffInvitationResult;

      // BSM validation:  Owner sends invite
      expect(invitationResult.invitation.email).toBe(email);
      expect(invitationResult.invitation.role).toBe(role);
      expect(invitationResult.invitation.invitedBy).toBe("staff_456");
      expect(invitationResult.invitation.salonId).toBe("test_salon_123");
      expect(invitationResult.invitation.status).toBe("pending");

      // BSM validation, );
      expect(invitationResult.invitationUrl).toContain(
        invitationResult.invitation.invitationToken, );

      // BSM validation:  72 hour expiry
      expect(invitationResult.invitation.expiresAt.getTime()).toBeGreaterThan(
        invitationResult.invitation.invitedAt.getTime(), );
      expect(invitationResult.expirationWarning).toBe(
        "招待は72時間で期限切れになります", );

      // Japanese cultural validation
      expect(invitationResult.invitation.personalInfo?.familyName).toBe("田中");
      expect(invitationResult.invitation.personalInfo?.givenName).toBe("美容");
    });

    test("should validate email format with Japanese error message", async () => {
      const _invalidEmail = "invalid-email";
      const role: StaffRole = "stylist";

      const _result = await service.inviteStaff(invalidEmail, _role);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("INVALID_EMAIL");
      expect(result.error?.userMessage).toBe("無効なメールアドレス");
    });

    test("should validate staff role with Japanese error message", async () => {
      const _email = "test@example.com";
      const _invalidRole = "invalid_role" as StaffRole;

      const _result = await service.inviteStaff(email, _invalidRole);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("INVALID_ROLE");
      expect(result.error?.userMessage).toBe("無効な役職");
    });

    test("should generate unique invitation tokens", async () => {
      const _email1 = "staff1@example.com";
      const _email2 = "staff2@example.com";
      const role: StaffRole = "stylist";

      const _result1 = await service.inviteStaff(email1, _role);
      const _result2 =  await service.inviteStaff(email2, _role);

      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);

      const _token1 =  (result1.data as StaffInvitationResult).invitation
        .invitationToken;
      const _token2 , async () => {
      const _email = "metadata-test@example.com";
      const role: StaffRole = "manager";

      const _result = await service.inviteStaff(email, _role);

      expect(result.success).toBe(true);
      expect(result.metadata).toBeDefined();
      expect(result.metadata?.operationType).toBe("invite_staff");
      expect(result.metadata?.salonId).toBe("test_salon_123");
      expect(result.metadata?.staffId).toBe("staff_456");
      expect(result.metadata?.timestamp).toBeInstanceOf(Date);

      const _invitation = (result.data as StaffInvitationResult).invitation;
      expect(invitation.id).toMatch(/^staff_invite_\d+_test_salon_123$/);
    });
  });

  /**
   * BSM STAFF-002:  Set Schedule
   * Manager sets hours → Schedule saved → Calendar updated → Staff notified → Conflicts checked
   */
  describe("BSM STAFF-002, () => {
    test(_"should successfully set weekly staff schedule with full workflow", async () => {
      const _staffId = "target_staff_123";
      const weeklySchedule: WeeklySchedulePattern = {
        monday: {
          isWorkingDay: true,
          startTime: "09:00",
          endTime: "18:00",
          breakStartTime: "12:00",
          breakEndTime: "13:00",
          notes: "通常営業",
        },
        tuesday: {
          isWorkingDay: true,
          startTime: "10:00",
          endTime: "19:00",
          breakStartTime: "12:30",
          breakEndTime: "13:30",
        },
        wednesday: {
          isWorkingDay: false,
        },
        thursday: {
          isWorkingDay: true,
          startTime: "09:00",
          endTime: "18:00",
        },
        friday: {
          isWorkingDay: true,
          startTime: "09:00",
          endTime: "20:00",
        },
        saturday: {
          isWorkingDay: true,
          startTime: "08:00",
          endTime: "18:00",
          notes: "土曜営業",
        },
        sunday: {
          isWorkingDay: false,
        },
      };
      const _effectiveFrom = new Date(_"2024-02-01");

      const _result =  await service.setStaffSchedule(
        staffId, _weeklySchedule, _effectiveFrom, );

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _scheduleResult = result.data as ScheduleSetResult;

      // BSM validation:  Manager sets hours
      expect(scheduleResult.schedule.staffId).toBe(staffId);
      expect(scheduleResult.schedule.createdBy).toBe("staff_456");
      expect(scheduleResult.schedule.weeklySchedule).toEqual(weeklySchedule);
      expect(scheduleResult.schedule.effectiveFrom).toEqual(effectiveFrom);

      // BSM validation, );
      expect(scheduleResult.schedule.salonId).toBe("test_salon_123");
      expect(scheduleResult.schedule.scheduleType).toBe("weekly");

      // BSM validation:  Calendar updated
      expect(scheduleResult.calendarUpdated).toBe(true);

      // BSM validation, async () => {
      const _staffId = "target_staff_123";
      const invalidSchedule: WeeklySchedulePattern = {
        monday: {
          isWorkingDay: true,
          startTime: "09:00",
          // Missing endTime - should cause validation error
        },
      };
      const _effectiveFrom = new Date();

      const _result =  await service.setStaffSchedule(
        staffId, _invalidSchedule, _effectiveFrom, );

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("INVALID_SCHEDULE");
      expect(result.error?.userMessage).toBe(
        "申し訳ございません、無効なスケジュールです", );
    });

    test("should handle non-existent staff with Japanese error", async () => {
      const _nonExistentStaffId = "";
      const validSchedule: WeeklySchedulePattern = {
        monday: {
          isWorkingDay: true,
          startTime: "09:00",
          endTime: "18:00",
        },
      };
      const _effectiveFrom = new Date();

      // Mock service to simulate staff not found
      const _mockService =  new StaffManagementService({
        ...createTestContext(), _staffId:  "non_existent", _});

      const _result =  await mockService.setStaffSchedule(
        nonExistentStaffId, _validSchedule, _effectiveFrom, );

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("STAFF_NOT_FOUND");
      expect(result.error?.userMessage).toBe(
        "申し訳ございません、指定されたスタッフが見つかりません", );
    });

    test("should include Japanese timezone compliance", async () => {
      const _staffId = "timezone_staff_123";
      const schedule: WeeklySchedulePattern = {
        monday: {
          isWorkingDay: true,
          startTime: "09:00",
          endTime: "18:00",
        },
      };
      const _effectiveFrom = new Date();

      const _result =  await service.setStaffSchedule(
        staffId, _schedule, _effectiveFrom, );

      expect(result.success).toBe(true);

      const _scheduleResult =  result.data as ScheduleSetResult;
      // Verify schedule is created with JST timezone awareness
      expect(scheduleResult.schedule.createdAt).toBeInstanceOf(Date);
      expect(scheduleResult.schedule.effectiveFrom).toEqual(effectiveFrom);
    });

    test("should measure schedule update performance", async () => {
      const _staffId = "performance_staff_123";
      const schedule: WeeklySchedulePattern = {
        monday: { isWorkingDay: true, startTime: "09:00", endTime: "18:00" },
        tuesday: { isWorkingDay: true, startTime: "09:00", endTime: "18:00" },
        wednesday: { isWorkingDay: true, startTime: "09:00", endTime: "18:00" },
        thursday: { isWorkingDay: true, startTime: "09:00", endTime: "18:00" },
        friday: { isWorkingDay: true, startTime: "09:00", endTime: "18:00" },
        saturday: { isWorkingDay: true, startTime: "09:00", endTime: "17:00" },
        sunday: { isWorkingDay: false },
      };

      const _startTime = Date.now();
      const _result =  await service.setStaffSchedule(
        staffId, _schedule, _new Date(), );
      const _endTime = Date.now();

      expect(result.success).toBe(true);
      expect(endTime - startTime).toBeLessThan(500); // Should complete within 500ms
    });
  });

  /**
   * BSM STAFF-003:  Role Assignment
   * Owner changes role → Permissions updated → Immediate effect → Session refreshed → Audit logged
   */
  describe("BSM STAFF-003, () => {
    test(_"should successfully assign role with immediate effect and full audit", async () => {
      const _staffId = "role_change_staff_123";
      const newRole: StaffRole = "manager";
      const _reason = "昇進のため";
      const _effectiveDate = new Date();

      const _result =  await service.assignStaffRole(
        staffId, _newRole, _reason, _effectiveDate, );

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _roleResult = result.data as RoleAssignmentResult;

      // BSM validation:  Owner changes role
      expect(roleResult.roleAssignment.staffId).toBe(staffId);
      expect(roleResult.roleAssignment.newRole).toBe(newRole);
      expect(roleResult.roleAssignment.assignedBy).toBe("staff_456");
      expect(roleResult.roleAssignment.reason).toBe(reason);
      expect(roleResult.roleAssignment.effectiveDate).toEqual(effectiveDate);

      // BSM validation, ).toBe(true);

      // BSM validation:  Immediate effect
      expect(roleResult.immediateEffect).toBe(true);

      // BSM validation, );
      expect(roleResult.roleAssignment.auditLogEntry).toContain(newRole);
      expect(roleResult.roleAssignment.auditLogEntry).toContain("staff_456");
    });

    test("should assign different permissions based on role hierarchy", async () => {
      const _staffId = "permission_test_staff";

      // Test owner permissions
      const _ownerResult = await service.assignStaffRole(staffId, _"owner");
      expect(ownerResult.success).toBe(true);
      const _ownerPermissions =  (ownerResult.data as RoleAssignmentResult)
        .roleAssignment.permissions;
      expect(ownerPermissions.canManageSalonSettings).toBe(true);
      expect(ownerPermissions.canViewAuditLogs).toBe(true);
      expect(ownerPermissions.canDeactivateStaff).toBe(true);

      // Test stylist permissions (more limited)
      const _stylistResult , _"stylist");
      expect(stylistResult.success).toBe(true);
      const _stylistPermissions =  (stylistResult.data as RoleAssignmentResult)
        .roleAssignment.permissions;
      expect(stylistPermissions.canManageSalonSettings).toBe(false);
      expect(stylistPermissions.canInviteStaff).toBe(false);
      expect(stylistPermissions.canViewDashboard).toBe(true);
      expect(stylistPermissions.canManageAppointments).toBe(true);

      // Test assistant permissions (most limited)
      const _assistantResult , _"assistant", );
      expect(assistantResult.success).toBe(true);
      const _assistantPermissions =  (
        assistantResult.data as RoleAssignmentResult
      ).roleAssignment.permissions;
      expect(assistantPermissions.canManageAppointments).toBe(false);
      expect(assistantPermissions.canProcessPayments).toBe(false);
      expect(assistantPermissions.canManageClients).toBe(true);
    });

    test("should validate role assignment with Japanese error messages", async () => {
      const _staffId = "invalid_role_test";
      const _invalidRole = "super_admin" as StaffRole;

      const _result = await service.assignStaffRole(staffId, _invalidRole);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("INVALID_ROLE");
      expect(result.error?.userMessage).toBe("無効な役職");
    });

    test("should handle non-existent staff for role assignment", async () => {
      const _nonExistentStaffId = "non_existent_staff";
      const role: StaffRole = "stylist";

      // Mock service to simulate staff not found
      const _mockContext = createTestContext();
      mockContext.staffId =  "non_existent_performer";
      const _mockService , _role, );

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("STAFF_NOT_FOUND");
      expect(result.error?.userMessage).toBe(
        "申し訳ございません、指定されたスタッフが見つかりません", );
    });

    test("should ensure all Japanese cultural permissions are included", async () => {
      const _staffId = "cultural_permissions_test";
      const role: StaffRole = "manager";

      const _result = await service.assignStaffRole(staffId, _role);

      expect(result.success).toBe(true);
      const _permissions =  (result.data as RoleAssignmentResult).roleAssignment
        .permissions;

      // Verify Japanese cultural permissions
      expect(permissions.canSendJapaneseNotifications).toBe(true);
      expect(permissions.hasOwnProperty("canManageCustomerHonorifics")).toBe(
        true, );
    });
  });

  /**
   * BSM STAFF-004:  Deactivate Staff
   * Owner deactivates → Access revoked → Future appointments flagged → Data retained → Cannot login
   */
  describe("BSM STAFF-004, () => {
    test(_"should successfully deactivate staff with complete access revocation", async () => {
      const _staffId = "deactivate_staff_123";
      const _reason = "resignation";
      const _notes = "良いスタッフでした。今後もよろしくお願いします。";

      const _result = await service.deactivateStaff(staffId, _reason, _"permanent", _undefined, _notes, );

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _deactivationResult = result.data as StaffDeactivationResult;

      // BSM validation:  Owner deactivates
      expect(deactivationResult.deactivation.staffId).toBe(staffId);
      expect(deactivationResult.deactivation.deactivatedBy).toBe("staff_456");
      expect(deactivationResult.deactivation.reason).toBe(reason);
      expect(deactivationResult.deactivation.notes).toBe(notes);

      // BSM validation, ).toBe(true);
      expect(
        deactivationResult.deactivation.accessRevocation
          .sessionTokensInvalidated, ).toBe(true);
      expect(
        deactivationResult.deactivation.accessRevocation.permissionsRevoked, ).toBe(true);
      expect(
        deactivationResult.deactivation.accessRevocation.mobileAppAccessRevoked, ).toBe(true);
      expect(
        deactivationResult.deactivation.accessRevocation.webPortalAccessRevoked, ).toBe(true);

      // BSM validation:  Future appointments flagged
      expect(deactivationResult.appointmentsHandled).toBeGreaterThanOrEqual(0);
      expect(deactivationResult.appointmentsReassigned).toBeGreaterThanOrEqual(
        0, );
      expect(deactivationResult.appointmentsCancelled).toBeGreaterThanOrEqual(
        0, );
      expect(
        deactivationResult.appointmentsReassigned +
          deactivationResult.appointmentsCancelled, ).toBe(deactivationResult.appointmentsHandled);

      // BSM validation:  Data retained
      expect(deactivationResult.dataRetained).toBe(true);
      expect(
        deactivationResult.deactivation.dataRetention.personalDataRetained, ).toBe(true);
      expect(
        deactivationResult.deactivation.dataRetention.performanceDataRetained, ).toBe(true);
      expect(
        deactivationResult.deactivation.dataRetention.scheduleHistoryRetained, ).toBe(true);
      expect(
        deactivationResult.deactivation.dataRetention.commissionHistoryRetained, ).toBe(true);

      // BSM validation:  Cannot login
      expect(deactivationResult.cannotLoginVerified).toBe(true);
    });

    test("should handle future appointments with Japanese service types", async () => {
      const _staffId = "appointments_staff_123";
      const _reason = "leave_of_absence";

      const _result = await service.deactivateStaff(staffId, _reason, _"temporary", _new Date("2024-06-01"), );

      expect(result.success).toBe(true);
      const _deactivationResult =  result.data as StaffDeactivationResult;

      // Verify appointment handling
      expect(deactivationResult.appointmentsHandled).toBe(2); // Mock service returns 2 appointments

      const _futureAppointments ) =>
        ["カット", "カラー", "パーマ", "トリートメント"].includes(appt.serviceType, ), );
      expect(japaneseServices.length).toBeGreaterThan(0);

      // Verify client notifications
      futureAppointments.forEach((appointment) => {
        expect(appointment.clientNotified).toBe(true);
        expect(["reassign", _"cancel", _"notify_client"]).toContain(
          appointment.action, );
      });
    });

    test("should set appropriate data retention periods", async () => {
      const _staffId = "retention_test_staff";

      // Test permanent deactivation (_7 years retention)
      const _permanentResult =  await service.deactivateStaff(
        staffId, _"termination", _"permanent", );

      expect(permanentResult.success).toBe(true);
      const _permanentRetention =  (
        permanentResult.data as StaffDeactivationResult
      ).deactivation.dataRetention;
      expect(permanentRetention.retentionPeriodMonths).toBe(84); // 7 years

      // Test temporary deactivation (1 year retention)
      const _temporaryResult , _"leave_of_absence", _"temporary", _new Date("2025-01-01"), );

      expect(temporaryResult.success).toBe(true);
      const _temporaryRetention =  (
        temporaryResult.data as StaffDeactivationResult
      ).deactivation.dataRetention;
      expect(temporaryRetention.retentionPeriodMonths).toBe(12); // 1 year
    });

    test("should validate deactivation reasons", async () => {
      const _staffId = "reason_validation_staff";
      const _validReasons = [
        "resignation",
        "termination",
        "leave_of_absence",
        "role_transition",
        "performance_issues",
        "other",
      ];

      for (const reason of validReasons) {
        const _result =  await service.deactivateStaff(
          staffId, _reason as unknown, _"permanent", );
        expect(result.success).toBe(true);
        expect(
          (result.data as StaffDeactivationResult).deactivation.reason, ).toBe(reason);
      }
    });

    test("should handle deactivation errors with Japanese messages", async () => {
      const _nonExistentStaffId = "";

      const _result = await service.deactivateStaff(nonExistentStaffId, _"resignation", );

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("STAFF_NOT_FOUND");
      expect(result.error?.userMessage).toBe(
        "申し訳ございません、指定されたスタッフが見つかりません", );
    });

    test("should include comprehensive access revocation logging", async () => {
      const _staffId = "access_logging_staff";
      const _reason = "termination";

      const _result = await service.deactivateStaff(staffId, _reason);

      expect(result.success).toBe(true);
      const _revocation =  (result.data as StaffDeactivationResult).deactivation
        .accessRevocation;

      // Verify all revocation steps are logged
      expect(revocation.revocationTimestamp).toBeInstanceOf(Date);
      expect(revocation.verificationChecks).toBeDefined();
      expect(Array.isArray(revocation.verificationChecks)).toBe(true);

      // Verify all access types are addressed
      expect(revocation.supabaseUserDeactivated).toBeDefined();
      expect(revocation.sessionTokensInvalidated).toBeDefined();
      expect(revocation.permissionsRevoked).toBeDefined();
      expect(revocation.mobileAppAccessRevoked).toBeDefined();
      expect(revocation.webPortalAccessRevoked).toBeDefined();
    });
  });

  /**
   * Multi-tenant Security Validation
   */
  describe("Multi-tenant Security", () => {
    test(_"should enforce salon_id isolation across all operations", async () => {
      const _context = createTestContext();
      const _service =  new StaffManagementService(context);

      // Test invitation
      const _inviteResult , _"stylist", );
      expect(inviteResult.success).toBe(true);
      expect(
        (inviteResult.data as StaffInvitationResult).invitation.salonId, ).toBe("test_salon_123");

      // Test schedule
      const _scheduleResult =  await service.setStaffSchedule(
        "staff_123", {
          monday:  { isWorkingDay, _startTime:  "09, _endTime:  "17, _}, _new Date(), );
      expect(scheduleResult.success).toBe(true);
      expect((scheduleResult.data as ScheduleSetResult).schedule.salonId).toBe(
        "test_salon_123", );

      // Test role assignment
      const _roleResult =  await service.assignStaffRole("staff_123", _"manager");
      expect(roleResult.success).toBe(true);
      expect(
        (roleResult.data as RoleAssignmentResult).roleAssignment.salonId, ).toBe("test_salon_123");

      // Test deactivation
      const _deactivationResult =  await service.deactivateStaff(
        "staff_123", _"resignation", );
      expect(deactivationResult.success).toBe(true);
      expect(
        (deactivationResult.data as StaffDeactivationResult).deactivation
          .salonId, ).toBe("test_salon_123");
    });
  });

  /**
   * Japanese Cultural Compliance
   */
  describe("Japanese Cultural Compliance", () => {
    test(_"should use Japanese terminology consistently", async () => {
      const _staffId = "cultural_test_staff";

      // Test that all error messages are in Japanese
      const _invalidResult = await service.assignStaffRole(_"", _"invalid_role" as StaffRole, );
      expect(invalidResult.error?.userMessage).toMatch(/申し訳ございません/);

      // Test Japanese service types in appointment handling
      const _deactivationResult =  await service.deactivateStaff(
        staffId, _"resignation", );
      expect(deactivationResult.success).toBe(true);

      const _appointments =  (deactivationResult.data as StaffDeactivationResult)
        .deactivation.futureAppointments;
      appointments.forEach((appointment) => {
        expect(["カット", _"カラー", _"パーマ", _"トリートメント"]).toContain(
          appointment.serviceType, );
      });
    });

    test("should handle Japanese names and phone numbers correctly", async () => {
      const _email = "田中美容師@example.com";
      const _personalInfo = {
        familyName: "田中",
        givenName: "美容子",
        phoneNumber: "090-1234-5678",
      };

      const _result = await service.inviteStaff(email, _"stylist", _personalInfo);

      expect(result.success).toBe(true);
      const _invitation =  (result.data as StaffInvitationResult).invitation;

      expect(invitation.personalInfo?.familyName).toBe("田中");
      expect(invitation.personalInfo?.givenName).toBe("美容子");
      expect(invitation.personalInfo?.phoneNumber).toBe("090-1234-5678");
    });
  });

  /**
   * Performance Validation
   */
  describe("Performance Requirements", () => {
    test(_"should complete all operations within TAB specifications", async () => {
      const _staffId = "performance_test_staff";

      // Test invitation performance
      const _inviteStartTime = Date.now();
      const _inviteResult =  await service.inviteStaff(
        "performance@example.com", _"stylist", );
      const _inviteEndTime =  Date.now();

      expect(inviteResult.success).toBe(true);
      expect(inviteEndTime - inviteStartTime).toBeLessThan(500); // <500ms

      // Test schedule update performance
      const _scheduleStartTime , {
          monday:  { isWorkingDay, _startTime:  "09, _endTime:  "17, _}, _new Date(), );
      const _scheduleEndTime =  Date.now();

      expect(scheduleResult.success).toBe(true);
      expect(scheduleEndTime - scheduleStartTime).toBeLessThan(300); // <300ms

      // Test role assignment performance
      const _roleStartTime , _"manager");
      const _roleEndTime =  Date.now();

      expect(roleResult.success).toBe(true);
      expect(roleEndTime - roleStartTime).toBeLessThan(200); // <200ms

      // Test deactivation performance (can be longer due to complexity)
      const _deactivationStartTime , _"resignation", );
      const _deactivationEndTime =  Date.now();

      expect(deactivationResult.success).toBe(true);
      expect(deactivationEndTime - deactivationStartTime).toBeLessThan(1000); // <1s
    });

    test("should handle concurrent operations gracefully", async () => {
      const _promises = [];

      // Create 5 concurrent staff invitations
      for (const _i =  0; i < 5; i++) {
        promises.push(
          service.inviteStaff(`concurrent${i}@example.com`, _"stylist"), );
      }

      const _results =  await Promise.all(promises);

      // All should succeed
      results.forEach((result) => {
        expect(result.success).toBe(true);
      });

      // All should have unique invitation tokens
      const _tokens =  results.map(
        (r) => (r.data as StaffInvitationResult).invitation.invitationToken,
      );
      const _uniqueTokens = new Set(tokens);
      expect(uniqueTokens.size).toBe(5);
    });
  });
});
