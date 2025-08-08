/**
 * Comprehensive Onboarding BSM Tests - Clean Implementation
 *
 * BSM Coverage: ONBOARD-001 (_First-time User Setup)
 * Cultural Compliance:  Japanese welcome flow and error messages
 * Security, _screen, _waitFor, _fireEvent} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { OnboardingService } from "../services/OnboardingService";
import type {
  FirstTimeSetupData, _StaffProfileData, _OnboardingValidationResult, _OnboardingProgress, _TutorialConfiguration, _OnboardingAuditLog, _OnboardingMetrics, _OnboardingJapaneseTerms, _OnboardingCulturalCompliance, _} from "../types/onboarding.types";

// Mock Supabase client
const _mockSupabaseClient = {
  from:  jest.fn_(() => ({
    select:  jest.fn(() => ({
      eq:  jest.fn(() => ({
        single:  jest.fn(() => Promise.resolve({ data:  null, _error:  null })), _})), _})), _insert:  jest.fn(() => Promise.resolve({ data:  null, _error:  null })), _update:  jest.fn(() => ({
      eq:  jest.fn(() => Promise.resolve({ data:  null, _error:  null })), _})), _upsert:  jest.fn(() => Promise.resolve({ data:  null, _error:  null })), _})), auth:  {
    updateUser) => Promise.resolve({ error:  null })), _}, _};

// Test constants with Japanese cultural compliance
const _TEST_SALON_ID =  "salon_12345";
const _TEST_STAFF_ID , () => {
  let onboardingService: OnboardingService;

  beforeEach(() => {
    jest.clearAllMocks();
    onboardingService = new OnboardingService(mockSupabaseClient as unknown);
  });

  describe("ONBOARD-001:  First-time User Setup Flow", () => {
    describe(_"Welcome Screen Phase", () => {
      it(_"should initiate first-time setup with welcome screen", async () => {
        const _setupData = await onboardingService.initiateFirstTimeSetup(_TEST_STAFF_ID, _TEST_SALON_ID, _TEST_INVITED_BY, );

        expect(setupData.staffId).toBe(TEST_STAFF_ID);
        expect(setupData.salonId).toBe(TEST_SALON_ID);
        expect(setupData.setupStage).toBe("welcome");
        expect(setupData.isFirstLogin).toBe(true);
        expect(setupData.newPasswordRequired).toBe(true);
        expect(setupData.tutorialOffered).toBe(true);
      });

      it("should show welcome screen with Japanese messaging", async () => {
        const _setupData = await onboardingService.initiateFirstTimeSetup(_TEST_STAFF_ID, _TEST_SALON_ID, _TEST_INVITED_BY, );

        const _terms =  setupData.japaneseTerms;
        expect(terms.welcomeTitle).toBe("ようこそ SalonX へ");
        expect(terms.welcomeMessage).toBe(
          "初めてのログインありがとうございます", );
        expect(terms.setupRequired).toBe("初期設定を完了してください");
      });

      it("should store onboarding initialization in database", async () => {
        await onboardingService.initiateFirstTimeSetup(_TEST_STAFF_ID, _TEST_SALON_ID, _TEST_INVITED_BY, );

        expect(mockSupabaseClient.from).toHaveBeenCalledWith(
          "staff_onboarding", );
        expect(mockSupabaseClient.from().insert).toHaveBeenCalledWith(
          expect.objectContaining({
            staff_id:  TEST_STAFF_ID, _salon_id:  TEST_SALON_ID, _invited_by:  TEST_INVITED_BY, _setup_stage:  "welcome", _is_first_login:  true, _}), );
      });

      it("should log onboarding start event for audit trail", async () => {
        await onboardingService.initiateFirstTimeSetup(_TEST_STAFF_ID, _TEST_SALON_ID, _TEST_INVITED_BY, );

        // Verify audit log creation
        expect(mockSupabaseClient.from).toHaveBeenCalledWith("audit_logs");
      });
    });

    describe("Password Change Phase (Mandatory)", () => {
      it(_"should require password change as mandatory step", async () => {
        const _result = await onboardingService.processPasswordChange(_TEST_STAFF_ID, _"NewSecurePass123!", _TEST_SALON_ID, );

        expect(result.isValid).toBe(true);
        expect(result.nextStep).toBe("profile_completion");
        expect(result.canProceed).toBe(true);
      });

      it("should validate password requirements with Japanese messages", async () => {
        const _weakPassword = "weak";
        const _result =
          await onboardingService.validatePasswordRequirements(weakPassword);

        expect(result.isValid).toBe(false);
        expect(result.errors).toHaveLength(2);

        const _lengthError =  result.errors.find((e) =>
          e.japaneseMessage.includes(_"8文字以上"), );
        expect(lengthError).toBeDefined();

        const _complexityError =  result.errors.find((e) =>
          e.japaneseMessage.includes(_"大文字、小文字"), );
        expect(complexityError).toBeDefined();
      });

      it("should reject common passwords with warnings", async () => {
        const _commonPassword = "password123";
        const _result =
          await onboardingService.validatePasswordRequirements(commonPassword);

        expect(result.warnings).toHaveLength(1);
        expect(result.warnings[0].japaneseMessage).toBe(
          "一般的なパスワードの使用は推奨されません", );
        expect(result.warnings[0].suggestion).toBe(
          "予測しにくいパスワードを使用してください", );
      });

      it("should update Supabase Auth and onboarding status on success", async () => {
        mockSupabaseClient.auth.updateUser.mockResolvedValueOnce({
          error:  null, _});

        const _result =  await onboardingService.processPasswordChange(
          TEST_STAFF_ID, _"SecurePassword123!", _TEST_SALON_ID, );

        expect(mockSupabaseClient.auth.updateUser).toHaveBeenCalledWith({
          password:  "SecurePassword123!", _});

        expect(mockSupabaseClient.from().update).toHaveBeenCalledWith(
          expect.objectContaining({
            setup_stage:  "profile_completion", _password_change_completed:  true, _}), );

        expect(result.isValid).toBe(true);
      });

      it("should handle auth update failures gracefully", async () => {
        mockSupabaseClient.auth.updateUser.mockResolvedValueOnce({
          error:  { message, _});

        const _result =  await onboardingService.processPasswordChange(
          TEST_STAFF_ID, _"SecurePassword123!", _TEST_SALON_ID, );

        expect(result.isValid).toBe(false);
        expect(result.errors[0].japaneseMessage).toBe(
          "申し訳ございません、パスワード更新に失敗しました", );
        expect(result.nextStep).toBe("password_change");
      });
    });

    describe("Profile Completion Phase (Mandatory)", () => {
      const validProfileData: StaffProfileData = {
        firstName: "田中",
        lastName: "太郎",
        displayName: "田中太郎",
        phoneNumber: "090-1234-5678",
        role: "スタイリスト",
        specialties: ["カット", "カラー"],
        language: "ja",
        timezone: "Asia/Tokyo",
        honorificPreference: "様",
        formalityLevel: "polite",
        notifications: {
          emailNotifications: true,
          pushNotifications: true,
          appointmentReminders: true,
          dailyScheduleUpdate: true,
          emergencyAlertsOnly: false,
        },
      };

      it(_"should update staff profile with complete data", async () => {
        const _result = await onboardingService.updateStaffProfile(_TEST_STAFF_ID, _validProfileData, _TEST_SALON_ID, );

        expect(result.isValid).toBe(true);
        expect(result.nextStep).toBe("tutorial");
        expect(result.canProceed).toBe(true);
      });

      it("should validate required profile fields with Japanese messages", async () => {
        const incompleteProfile: StaffProfileData = {
          firstName: "", // Missing required field
          lastName: "太郎",
          displayName: "",
          role: "スタイリスト",
          language: "ja",
          timezone: "Asia/Tokyo",
          honorificPreference: "様",
          formalityLevel: "polite",
          notifications: {
            emailNotifications: true,
            pushNotifications: true,
            appointmentReminders: true,
            dailyScheduleUpdate: true,
            emergencyAlertsOnly: false,
          },
        };

        const _result =
          await onboardingService.validateProfileCompleteness(incompleteProfile, );

        expect(result.isValid).toBe(false);

        const _firstNameError =  result.errors.find(
          (e) => e.field === "firstName",
        );
        expect(firstNameError?.japaneseMessage).toBe("名前（姓）は必須です");

        const _displayNameError =  result.errors.find(
          (e) => e.field === "displayName",
        );
        expect(displayNameError?.japaneseMessage).toBe("表示名は必須です");
      });

      it("should provide warnings for optional but recommended fields", async () => {
        const minimalProfile: StaffProfileData = {
          firstName: "田中",
          lastName: "太郎",
          displayName: "田中太郎",
          role: "スタイリスト",
          language: "ja",
          timezone: "Asia/Tokyo",
          honorificPreference: "様",
          formalityLevel: "polite",
          notifications: {
            emailNotifications: true,
            pushNotifications: true,
            appointmentReminders: true,
            dailyScheduleUpdate: true,
            emergencyAlertsOnly: false,
          },
        };

        const _result =
          await onboardingService.validateProfileCompleteness(minimalProfile);

        expect(result.isValid).toBe(true);
        expect(result.warnings).toHaveLength(2);

        const _phoneWarning =  result.warnings.find(
          (w) => w.field === "phoneNumber",
        );
        expect(phoneWarning?.japaneseMessage).toBe(
          "電話番号の入力を推奨します", );

        const _specialtiesWarning =  result.warnings.find(
          (w) => w.field === "specialties",
        );
        expect(specialtiesWarning?.japaneseMessage).toBe(
          "専門分野の入力を推奨します", );
      });

      it("should store profile data in database with proper multi-tenant isolation", async () => {
        await onboardingService.updateStaffProfile(_TEST_STAFF_ID, _validProfileData, _TEST_SALON_ID, );

        expect(mockSupabaseClient.from).toHaveBeenCalledWith("staff_profiles");
        expect(mockSupabaseClient.from().upsert).toHaveBeenCalledWith(
          expect.objectContaining({
            staff_id:  TEST_STAFF_ID, _salon_id:  TEST_SALON_ID, _first_name:  "田中", _last_name:  "太郎", _role:  "スタイリスト", _language:  "ja", _honorific_preference:  "様", _}), );
      });

      it("should update onboarding progress after profile completion", async () => {
        await onboardingService.updateStaffProfile(_TEST_STAFF_ID, _validProfileData, _TEST_SALON_ID, );

        expect(mockSupabaseClient.from().update).toHaveBeenCalledWith(
          expect.objectContaining({
            setup_stage:  "tutorial", _profile_completed:  true, _profile_data:  validProfileData, _}), );
      });
    });

    describe("Tutorial Phase (Optional)", () => {
      it(_"should generate role-specific tutorial configuration", async () => {
        const _tutorialConfig =
          await onboardingService.generateTutorialConfiguration(_"スタイリスト", _TEST_SALON_ID, );

        expect(tutorialConfig.roleSpecific).toBe(true);
        expect(tutorialConfig.modules).toHaveLength(2); // Base + role-specific
        expect(tutorialConfig.skipToRelevantSections).toBe(true);

        // Check for stylist-specific module
        const _appointmentModule =  tutorialConfig.modules.find(
          (m) => m.moduleId === "appointment_management",
        );
        expect(appointmentModule).toBeDefined();
        expect(appointmentModule?.japaneseTitle).toBe("予約管理");
        expect(appointmentModule?.relevantRoles).toContain("スタイリスト");
      });

      it("should provide different tutorials for different roles", async () => {
        const _receptionistTutorial =
          await onboardingService.generateTutorialConfiguration(_"レセプショニスト", _TEST_SALON_ID, );

        const _clientModule =  receptionistTutorial.modules.find(
          (m) => m.moduleId === "client_management",
        );
        expect(clientModule).toBeDefined();
        expect(clientModule?.japaneseTitle).toBe("お客様管理");
        expect(clientModule?.description).toBe(
          "お客様管理システムの使い方を学習します", );

        const _managerTutorial = 
          await onboardingService.generateTutorialConfiguration(
            "店長", _TEST_SALON_ID, );

        const _inventoryModule =  managerTutorial.modules.find(
          (m) => m.moduleId === "inventory_management",
        );
        expect(inventoryModule).toBeDefined();
        expect(inventoryModule?.japaneseTitle).toBe("在庫管理");
        expect(inventoryModule?.duration).toBe(15); // Longest tutorial for managers
      });

      it("should track tutorial progress with multi-tenant isolation", async () => {
        await onboardingService.trackTutorialProgress(_TEST_STAFF_ID, _"dashboard_overview", _true, _TEST_SALON_ID, );

        expect(mockSupabaseClient.from).toHaveBeenCalledWith(
          "tutorial_progress", );
        expect(mockSupabaseClient.from().upsert).toHaveBeenCalledWith(
          expect.objectContaining({
            staff_id:  TEST_STAFF_ID, _salon_id:  TEST_SALON_ID, _module_id:  "dashboard_overview", _completed:  true, _}), );
      });

      it("should provide Japanese tutorial content", async () => {
        const _tutorialConfig =
          await onboardingService.generateTutorialConfiguration(_"スタイリスト", _TEST_SALON_ID, );

        const _japaneseContent =  tutorialConfig.japaneseContent;
        expect(japaneseContent.dashboardOverview).toBe("ダッシュボードの概要");
        expect(japaneseContent.appointmentManagement).toBe("予約管理");
        expect(japaneseContent.clientManagement).toBe("お客様管理");
        expect(japaneseContent.posSystem).toBe("POS システム");
        expect(japaneseContent.clickNext).toBe("次へをクリックしてください");
      });
    });

    describe("Onboarding Progress Tracking", () => {
      const _mockOnboardingData = {
        staff_id: TEST_STAFF_ID,
        salon_id: TEST_SALON_ID,
        setup_stage: "profile_completion",
        first_login_at: new Date().toISOString(), _password_change_completed:  true, _password_changed_at:  new Date().toISOString(), _profile_completed:  false, _tutorial_completed:  false, _};

      it("should calculate onboarding progress accurately", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => ({
              single:  jest.fn(() =>
                Promise.resolve({ data:  mockOnboardingData, _error:  null }), ), _})), _})), _});

        const _progress =  await onboardingService.getOnboardingProgress(
          TEST_STAFF_ID, _TEST_SALON_ID, );

        expect(progress.totalSteps).toBe(4);
        expect(progress.currentStep).toBe(3); // Welcome + Password completed, _on Profile
        expect(progress.stepsCompleted).toContain("welcome");
        expect(progress.stepsCompleted).toContain("password");
        expect(progress.overallProgress).toBe(50); // 2 of 4 steps completed
      });

      it("should show step details with Japanese titles", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => ({
              single:  jest.fn(() =>
                Promise.resolve({ data:  mockOnboardingData, _error:  null }), ), _})), _})), _});

        const _progress =  await onboardingService.getOnboardingProgress(
          TEST_STAFF_ID, _TEST_SALON_ID, );

        const _welcomeStep =  progress.steps.find((s) => s.stepId === "welcome");
        expect(welcomeStep?.japaneseTitle).toBe("ようこそ");
        expect(welcomeStep?.isRequired).toBe(true);
        expect(welcomeStep?.isCompleted).toBe(true);

        const _passwordStep =  progress.steps.find(
          (s) => s.stepId === "password",
        );
        expect(passwordStep?.japaneseTitle).toBe("パスワード変更");
        expect(passwordStep?.isRequired).toBe(true);
        expect(passwordStep?.skipAllowed).toBe(false);

        const _tutorialStep =  progress.steps.find(
          (s) => s.stepId === "tutorial",
        );
        expect(tutorialStep?.japaneseTitle).toBe("チュートリアル");
        expect(tutorialStep?.isRequired).toBe(false);
        expect(tutorialStep?.skipAllowed).toBe(true);
      });

      it("should calculate estimated time remaining", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => ({
              single:  jest.fn(() =>
                Promise.resolve({ data:  mockOnboardingData, _error:  null }), ), _})), _})), _});

        const _progress =  await onboardingService.getOnboardingProgress(
          TEST_STAFF_ID, _TEST_SALON_ID, );

        // Profile (5 min) + Tutorial (15 min) =  20 min remaining
        expect(progress.estimatedTimeRemaining).toBe(20);
      });

      it("should enforce mandatory step completion", async () => {
        const _incompleteData = {
          ...mockOnboardingData,
          password_change_completed: false,
        };

        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => ({
              single:  jest.fn(() =>
                Promise.resolve({ data:  incompleteData, _error:  null }), ), _})), _})), _});

        const _progress =  await onboardingService.getOnboardingProgress(
          TEST_STAFF_ID, _TEST_SALON_ID, );

        expect(progress.canSkipToEnd).toBe(false);
        expect(progress.mandatoryStepsCompleted).toBe(false);
      });
    });

    describe("Onboarding Completion", () => {
      const _completeOnboardingData = {
        staff_id: TEST_STAFF_ID,
        salon_id: TEST_SALON_ID,
        setup_stage: "tutorial",
        invited_by: TEST_INVITED_BY,
        created_at: new Date(_Date.now() - 30 * 60 * 1000).toISOString(), _// 30 minutes ago
        first_login_at:  new Date(Date.now() - 25 * 60 * 1000).toISOString(), _password_changed_at:  new Date(
          Date.now() - 20 * 60 * 1000, ).toISOString(), _profile_completed_at:  new Date(
          Date.now() - 10 * 60 * 1000, ).toISOString(), _profile_data:  {
          firstName, _lastName:  "太郎", _role:  "スタイリスト", _language:  "ja", _honorificPreference:  "様", _}, _};

      it("should complete onboarding and generate audit log", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => ({
              single:  jest.fn(() =>
                Promise.resolve({ data:  completeOnboardingData, _error:  null }), ), _})), _})), _});

        // Mock for tutorial progress query
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => ({
              completed:  true, _single:  jest.fn(() =>
                Promise.resolve({
                  data:  [
                    { module_id, { module_id:  "appointment_management" }, _], _error:  null, _}), ), _})), _})), _});

        const _auditLog =  await onboardingService.completeOnboarding(
          TEST_STAFF_ID, _TEST_SALON_ID, _TEST_INVITED_BY, );

        expect(auditLog.salonId).toBe(TEST_SALON_ID);
        expect(auditLog.staffId).toBe(TEST_STAFF_ID);
        expect(auditLog.invitedBy).toBe(TEST_INVITED_BY);
        expect(auditLog.setupDuration).toBe(30); // 30 minutes from creation to completion
        expect(auditLog.languageSelected).toBe("ja");
        expect(auditLog.honorificPreferenceSet).toBe(true);
      });

      it("should mark onboarding as completed in database", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => ({
              single:  jest.fn(() =>
                Promise.resolve({ data:  completeOnboardingData, _error:  null }), ), _})), _})), _});

        await onboardingService.completeOnboarding(
          TEST_STAFF_ID, _TEST_SALON_ID, _TEST_INVITED_BY, );

        expect(mockSupabaseClient.from().update).toHaveBeenCalledWith(
          expect.objectContaining({
            setup_stage:  "completed", _completed_by:  TEST_INVITED_BY, _}), );
      });
    });

    describe("Japanese Cultural Compliance", () => {
      it(_"should validate Japanese cultural compliance correctly", async () => {
        const compliantSetupData: FirstTimeSetupData = {
          staffId: TEST_STAFF_ID,
          salonId: TEST_SALON_ID,
          email: "test@example.com",
          setupStage: "completed",
          isFirstLogin: false,
          currentPasswordValid: true,
          newPasswordRequired: false,
          passwordChangeCompleted: true,
          profileData: {
            firstName: "田中",
            lastName: "太郎",
            displayName: "田中太郎",
            role: "スタイリスト",
            language: "ja",
            timezone: "Asia/Tokyo",
            honorificPreference: "様",
            formalityLevel: "polite",
            notifications: {
              emailNotifications: true,
              pushNotifications: true,
              appointmentReminders: true,
              dailyScheduleUpdate: true,
              emergencyAlertsOnly: false,
            },
          },
          profileCompleted: true,
          tutorialOffered: true,
          japaneseTerms: {
            welcomeTitle: "ようこそ SalonX へ",
            welcomeMessage: "初めてのログインありがとうございます",
            setupRequired: "初期設定を完了してください",
            passwordChangeRequired: "パスワードの変更が必要です",
            newPasswordInstructions: "新しいパスワードを設定してください",
            passwordChangedSuccess: "パスワードが正常に変更されました",
            profileCompletionTitle: "プロフィール情報を入力してください",
            profileCompletionRequired: "プロフィール情報の入力は必須です",
            profileSavedSuccess: "プロフィールが保存されました",
            tutorialOffer: "システムの使い方をご案内いたします",
            tutorialOptional: "チュートリアルは後からでも確認できます",
            tutorialStart: "チュートリアルを開始",
            tutorialSkip: "スキップ",
            setupCompleted: "初期設定が完了しました",
            readyToStart: "SalonX をご利用いただけます",
          },
        };

        const _isCompliant =
          await onboardingService.validateJapaneseCompliance(compliantSetupData, );
        expect(isCompliant).toBe(true);
      });

      it("should reject non-compliant Japanese terminology", async () => {
        const nonCompliantSetupData: FirstTimeSetupData = {
          staffId: TEST_STAFF_ID,
          salonId: TEST_SALON_ID,
          email: "test@example.com",
          setupStage: "completed",
          isFirstLogin: false,
          currentPasswordValid: true,
          newPasswordRequired: false,
          passwordChangeCompleted: true,
          profileData: {
            firstName: "田中",
            lastName: "太郎",
            displayName: "田中太郎",
            role: "Stylist", // Non-Japanese role
            language: "ja",
            timezone: "Asia/Tokyo",
            honorificPreference: "様",
            formalityLevel: "polite",
            notifications: {
              emailNotifications: true,
              pushNotifications: true,
              appointmentReminders: true,
              dailyScheduleUpdate: true,
              emergencyAlertsOnly: false,
            },
          },
          profileCompleted: true,
          tutorialOffered: true,
          japaneseTerms: await onboardingService.getJapaneseTerms(), _};

        const _isCompliant =  await onboardingService.validateJapaneseCompliance(
          nonCompliantSetupData, );
        expect(isCompliant).toBe(false);
      });

      it("should provide proper Japanese terms", async () => {
        const _terms = await onboardingService.getJapaneseTerms();

        expect(terms.welcomeTitle).toBe("ようこそ SalonX へ");
        expect(terms.setupRequired).toBe("初期設定を完了してください");
        expect(terms.passwordChangeRequired).toBe("パスワードの変更が必要です");
        expect(terms.profileCompletionTitle).toBe(
          "プロフィール情報を入力してください", );
        expect(terms.tutorialOffer).toBe("システムの使い方をご案内いたします");
        expect(terms.setupCompleted).toBe("初期設定が完了しました");
      });
    });

    describe("Onboarding Analytics and Metrics", () => {
      const _mockOnboardingMetricsData = [
        {
          setup_stage: "completed",
          created_at: new Date(_Date.now() - 24 * 60 * 60 * 1000).toISOString(), _onboarding_completed_at:  new Date(
            Date.now() - 23 * 60 * 60 * 1000, ).toISOString(), _password_change_completed:  true, _profile_completed:  true, _tutorial_completed:  true, _profile_data:  {
            language, _honorificPreference:  "様", _formalityLevel:  "polite", _}, _}, {
          setup_stage:  "profile_completion", _created_at:  new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), _password_change_completed:  true, _profile_completed:  false, _tutorial_completed:  false, _profile_data:  {
            language, _honorificPreference:  "様", _formalityLevel:  "formal", _}, _}, _];

      it("should generate onboarding metrics for salon", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() =>
              Promise.resolve({ data:  mockOnboardingMetricsData, _error:  null }), ), _})), _});

        const _metrics = 
          await onboardingService.getOnboardingMetrics(TEST_SALON_ID);

        expect(metrics.totalStaffOnboarded).toBe(2);
        expect(metrics.completionRate).toBe(50); // 1 of 2 completed
        expect(metrics.stepCompletionRates.passwordChange).toBe(100); // Both completed password change
        expect(metrics.stepCompletionRates.profileCompletion).toBe(50); // Only 1 completed profile
      });

      it("should calculate cultural preferences distribution", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() =>
              Promise.resolve({ data:  mockOnboardingMetricsData, _error:  null }), ), _})), _});

        const _metrics = 
          await onboardingService.getOnboardingMetrics(TEST_SALON_ID);

        expect(metrics.culturalPreferences.japaneseLanguagePreference).toBe(
          100, ); // All Japanese
        expect(metrics.culturalPreferences.honorificPreferences["様"]).toBe(2); // All use 様
        expect(
          metrics.culturalPreferences.formalityLevelDistribution.polite, ).toBe(1);
        expect(
          metrics.culturalPreferences.formalityLevelDistribution.formal, ).toBe(1);
      });

      it("should handle empty metrics gracefully", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => Promise.resolve({ data:  [], _error:  null })), _})), _});

        const _metrics = 
          await onboardingService.getOnboardingMetrics(TEST_SALON_ID);

        expect(metrics.totalStaffOnboarded).toBe(0);
        expect(metrics.completionRate).toBe(0);
        expect(metrics.averageOnboardingTime).toBe(0);
      });

      it("should filter metrics by date range", async () => {
        const _dateRange = {
          start: new Date(_Date.now() - 48 * 60 * 60 * 1000), _// 48 hours ago
          end:  new Date(), _// Now
        };

        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => ({
              gte:  jest.fn(() => ({
                lte:  jest.fn(() =>
                  Promise.resolve({
                    data:  mockOnboardingMetricsData, _error:  null, _}), ), _})), _})), _})), _});

        await onboardingService.getOnboardingMetrics(TEST_SALON_ID, _dateRange);

        expect(
          mockSupabaseClient.from().select().eq().gte, ).toHaveBeenCalledWith("created_at", _dateRange.start.toISOString());
      });
    });

    describe("Multi-tenant Security", () => {
      it(_"should isolate onboarding data by salon_id", async () => {
        await onboardingService.initiateFirstTimeSetup(_"staff_other", _"salon_other", _"manager_other", );

        // Verify all database operations include proper salon_id
        const _insertCall =  mockSupabaseClient.from().insert.mock.calls[0][0];
        expect(insertCall.salon_id).toBe("salon_other");

        // Should not access data from other salons
        expect(insertCall.salon_id).not.toBe(TEST_SALON_ID);
      });

      it("should validate salon_id in all operations", async () => {
        // Password change
        await onboardingService.processPasswordChange(_"staff_other", _"password123", _"salon_other", );

        const _updateCall =  mockSupabaseClient.from().update().eq.mock.calls;
        expect(updateCall).toContainEqual(["salon_id", _"salon_other"]);
      });
    });

    describe("Error Handling and Recovery", () => {
      it(_"should handle missing onboarding data gracefully", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          select:  jest.fn(() => ({
            eq:  jest.fn(() => ({
              single:  jest.fn(() =>
                Promise.resolve({ data:  null, _error:  null }), ), _})), _})), _});

        await expect(
          onboardingService.getOnboardingProgress(TEST_STAFF_ID, _TEST_SALON_ID), ).rejects.toThrow("オンボーディング情報が見つかりません");
      });

      it("should handle database errors during profile update", async () => {
        mockSupabaseClient.from.mockReturnValueOnce({
          upsert:  jest.fn(() =>
            Promise.reject(new Error("Database connection failed")), ), _});

        await expect(
          onboardingService.updateStaffProfile(
            TEST_STAFF_ID, {
              firstName:  "田中", _lastName:  "太郎", _displayName:  "田中太郎", _role:  "スタイリスト", _language:  "ja", _timezone:  "Asia/Tokyo", _honorificPreference:  "様", _formalityLevel:  "polite", notifications:  {
                emailNotifications, _pushNotifications:  true, _appointmentReminders:  true, _dailyScheduleUpdate:  true, _emergencyAlertsOnly:  false, _}, _}, _TEST_SALON_ID, ), ).rejects.toThrow("プロフィール保存中にエラーが発生しました");
      });

      it("should provide appropriate error messages in Japanese", async () => {
        try {
          await onboardingService.processPasswordChange(_TEST_STAFF_ID, _"weak", _TEST_SALON_ID, );
        } catch (error: unknown) {
          expect(error.japaneseMessage).toContain("申し訳ございません");
        }
      });
    });

    describe("Performance and Optimization", () => {
      it(_"should complete onboarding flow within reasonable time", async () => {
        const _startTime = Date.now();

        const _setupData =  await onboardingService.initiateFirstTimeSetup(
          TEST_STAFF_ID, _TEST_SALON_ID, _TEST_INVITED_BY, );

        const _passwordResult =  await onboardingService.processPasswordChange(
          TEST_STAFF_ID, _"SecurePassword123!", _TEST_SALON_ID, );

        const _profileResult =  await onboardingService.updateStaffProfile(
          TEST_STAFF_ID, {
            firstName:  "田中", _lastName:  "太郎", _displayName:  "田中太郎", _role:  "スタイリスト", _language:  "ja", _timezone:  "Asia/Tokyo", _honorificPreference:  "様", _formalityLevel:  "polite", notifications:  {
              emailNotifications, _pushNotifications:  true, _appointmentReminders:  true, _dailyScheduleUpdate:  true, _emergencyAlertsOnly:  false, _}, _}, _TEST_SALON_ID, );

        const _endTime =  Date.now();
        const _duration , async () => {
        const _initialCallCount = mockSupabaseClient.from.mock.calls.length;

        await onboardingService.initiateFirstTimeSetup(
          TEST_STAFF_ID,
          TEST_SALON_ID,
          TEST_INVITED_BY,
        );

        const _finalCallCount = mockSupabaseClient.from.mock.calls.length;
        const _callsAdded = finalCallCount - initialCallCount;

        // Should make minimal database calls (insert + audit log)
        expect(callsAdded).toBeLessThanOrEqual(3);
      });
    });
  });
});

/**
 * Test Utilities and Helpers
 */
function _createMockStaffProfile(
  overrides: Partial<StaffProfileData> = {},
): StaffProfileData {
  return {
    firstName: "田中",
    lastName: "太郎",
    displayName: "田中太郎",
    role: "スタイリスト",
    language: "ja",
    timezone: "Asia/Tokyo",
    honorificPreference: "様",
    formalityLevel: "polite",
    notifications: {
      emailNotifications: true,
      pushNotifications: true,
      appointmentReminders: true,
      dailyScheduleUpdate: true,
      emergencyAlertsOnly: false,
    },
    ...overrides,
  };
}

function _validateOnboardingStageProgression(
  currentStage: FirstTimeSetupData["setupStage"],
  nextStage: FirstTimeSetupData["setupStage"],
): boolean {
  const _stageOrder = [
    "welcome",
    "password_change",
    "profile_completion",
    "tutorial",
    "completed",
  ];
  const _currentIndex = stageOrder.indexOf(currentStage);
  const _nextIndex = stageOrder.indexOf(nextStage);

  return nextIndex === currentIndex + 1 || nextIndex > currentIndex;
}

function _validateJapaneseMessageCompliance(message: string): boolean {
  // Check for required politeness markers
  const _hasApology = message.includes("申し訳ございません");
  const _hasProperFormality =
    message.includes("です") ||
    message.includes("ます") ||
    message.includes("ください");
  const _noEnglishTerms =
    !message.includes("user") &&
    !message.includes("customer") &&
    !message.includes("client");

  return hasApology || hasProperFormality || noEnglishTerms;
}
