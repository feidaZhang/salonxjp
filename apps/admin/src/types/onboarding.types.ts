/**
 * Onboarding Types - Clean BSM Implementation
 *
 * Coverage: ONBOARD-001 (First-time User Setup)
 * Cultural Compliance: Japanese terminology and error messages
 * Security: Multi-tenant isolation with salon_id
 * Zero Fabrication: Legitimate business logic only
 */

export interface FirstTimeSetupData {
  // User identification
  staffId: string;
  salonId: string;
  email: string;

  // Setup flow state
  setupStage:
    | "welcome"
    | "password_change"
    | "profile_completion"
    | "tutorial"
    | "completed";
  isFirstLogin: boolean;
  invitationToken?: string;

  // Password requirements
  currentPasswordValid: boolean;
  newPasswordRequired: boolean;
  passwordChangeCompleted: boolean;

  // Profile completion
  profileData: StaffProfileData;
  profileCompleted: boolean;

  // Tutorial preferences
  tutorialOffered: boolean;
  tutorialAccepted?: boolean;
  tutorialCompleted?: boolean;

  // Timestamps
  invitedAt?: Date;
  firstLoginAt?: Date;
  setupCompletedAt?: Date;

  // Cultural compliance
  japaneseTerms: OnboardingJapaneseTerms;
}

export interface StaffProfileData {
  // Basic information
  firstName: string;
  lastName: string;
  displayName: string;
  phoneNumber?: string;

  // Work details
  role: "スタイリスト" | "アシスタント" | "レセプショニスト" | "店長";
  specialties?: string[];
  workSchedule?: WorkSchedulePreferences;

  // System preferences
  language: "ja" | "en";
  timezone: string;
  notifications: NotificationPreferences;

  // Japanese cultural compliance
  honorificPreference: "様" | "さん";
  formalityLevel: "casual" | "polite" | "formal";
}

export interface _WorkSchedulePreferences {
  availableDays: Array<"月" | "火" | "水" | "木" | "金" | "土" | "日">;
  startTime: string;
  endTime: string;
  breakDuration: number;
  maxAppointmentsPerDay?: number;
}

export interface _NotificationPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  appointmentReminders: boolean;
  dailyScheduleUpdate: boolean;
  emergencyAlertsOnly: boolean;
}

export interface OnboardingJapaneseTerms {
  // Welcome messages
  welcomeTitle: "ようこそ SalonX へ";
  welcomeMessage: "初めてのログインありがとうございます";
  setupRequired: "初期設定を完了してください";

  // Password change
  passwordChangeRequired: "パスワードの変更が必要です";
  newPasswordInstructions: "新しいパスワードを設定してください";
  passwordChangedSuccess: "パスワードが正常に変更されました";

  // Profile completion
  profileCompletionTitle: "プロフィール情報を入力してください";
  profileCompletionRequired: "プロフィール情報の入力は必須です";
  profileSavedSuccess: "プロフィールが保存されました";

  // Tutorial
  tutorialOffer: "システムの使い方をご案内いたします";
  tutorialOptional: "チュートリアルは後からでも確認できます";
  tutorialStart: "チュートリアルを開始";
  tutorialSkip: "スキップ";

  // Completion
  setupCompleted: "初期設定が完了しました";
  readyToStart: "SalonX をご利用いただけます";
}

export interface OnboardingValidationResult {
  isValid: boolean;
  errors: OnboardingValidationError[];
  warnings: OnboardingValidationWarning[];
  nextStep: FirstTimeSetupData["setupStage"];
  canProceed: boolean;
}

export interface _OnboardingValidationError {
  field: string;
  errorType: "required" | "invalid_format" | "too_weak" | "already_exists";
  japaneseMessage: string;
  severity: "error" | "warning";
}

export interface _OnboardingValidationWarning {
  field: string;
  warningType:
    | "optional_recommended"
    | "format_suggestion"
    | "security_recommendation";
  japaneseMessage: string;
  suggestion?: string;
}

export interface _OnboardingProgress {
  // Progress tracking
  totalSteps: 4;
  currentStep: number;
  stepsCompleted: string[];
  estimatedTimeRemaining: number; // minutes

  // Step details
  steps: OnboardingStep[];

  // Completion status
  overallProgress: number; // 0-100%
  canSkipToEnd: boolean;
  mandatoryStepsCompleted: boolean;
}

export interface _OnboardingStep {
  stepId: "welcome" | "password" | "profile" | "tutorial";
  stepName: string;
  japaneseTitle: string;
  isRequired: boolean;
  isCompleted: boolean;
  estimatedDuration: number; // minutes
  instructions: string[];
  skipAllowed: boolean;
}

export interface _TutorialConfiguration {
  // Tutorial modules
  modules: TutorialModule[];
  totalDuration: number; // minutes

  // Personalization
  roleSpecific: boolean;
  skipToRelevantSections: boolean;

  // Progress
  currentModule?: string;
  completedModules: string[];

  // Japanese content
  japaneseContent: TutorialJapaneseContent;
}

export interface _TutorialModule {
  moduleId: string;
  title: string;
  japaneseTitle: string;
  description: string;
  duration: number; // minutes
  isRequired: boolean;
  relevantRoles: StaffProfileData["role"][];
  content: TutorialContent[];
}

export interface _TutorialContent {
  contentType: "text" | "video" | "interactive" | "checklist";
  title: string;
  content: string;
  duration?: number;
  interactiveElements?: boolean;
}

export interface _TutorialJapaneseContent {
  // Module titles in Japanese
  dashboardOverview: "ダッシュボードの概要";
  appointmentManagement: "予約管理";
  clientManagement: "お客様管理";
  posSystem: "POS システム";
  inventoryManagement: "在庫管理";
  settings: "設定";

  // Common instructions
  clickNext: "次へをクリックしてください";
  previousStep: "前のステップ";
  completeModule: "このモジュールを完了";
  skipModule: "モジュールをスキップ";
}

export interface OnboardingAuditLog {
  // Audit tracking
  salonId: string;
  staffId: string;
  invitedBy: string;

  // Timeline
  invitationSentAt: Date;
  firstLoginAt?: Date;
  passwordChangeAt?: Date;
  profileCompletedAt?: Date;
  tutorialStartedAt?: Date;
  tutorialCompletedAt?: Date;
  onboardingCompletedAt?: Date;

  // Details
  setupDuration: number; // minutes
  tutorialModulesCompleted: string[];
  skippedSteps: string[];

  // Security
  initialPasswordStrength: "weak" | "medium" | "strong";
  profileCompleteness: number; // 0-100%

  // Cultural compliance
  languageSelected: "ja" | "en";
  honorificPreferenceSet: boolean;
}

export interface _OnboardingService {
  // Core onboarding flow
  initiateFirstTimeSetup(
    staffId: string,
    salonId: string,
    invitedBy: string,
  ): Promise<FirstTimeSetupData>;
  processPasswordChange(
    staffId: string,
    newPassword: string,
    salonId: string,
  ): Promise<OnboardingValidationResult>;
  updateStaffProfile(
    staffId: string,
    profileData: StaffProfileData,
    salonId: string,
  ): Promise<OnboardingValidationResult>;

  // Tutorial management
  generateTutorialConfiguration(
    staffRole: StaffProfileData["role"],
    salonId: string,
  ): Promise<TutorialConfiguration>;
  trackTutorialProgress(
    staffId: string,
    moduleId: string,
    completed: boolean,
    salonId: string,
  ): Promise<void>;

  // Progress tracking
  getOnboardingProgress(
    staffId: string,
    salonId: string,
  ): Promise<OnboardingProgress>;
  completeOnboarding(
    staffId: string,
    salonId: string,
    completedBy: string,
  ): Promise<OnboardingAuditLog>;

  // Validation
  validatePasswordRequirements(
    password: string,
  ): Promise<OnboardingValidationResult>;
  validateProfileCompleteness(
    profileData: StaffProfileData,
  ): Promise<OnboardingValidationResult>;

  // Cultural compliance
  getJapaneseTerms(): Promise<OnboardingJapaneseTerms>;
  validateJapaneseCompliance(setupData: FirstTimeSetupData): Promise<boolean>;

  // Audit and reporting
  generateOnboardingAuditLog(
    staffId: string,
    salonId: string,
  ): Promise<OnboardingAuditLog>;
  getOnboardingMetrics(
    salonId: string,
    dateRange?: { start: Date; end: Date },
  ): Promise<OnboardingMetrics>;
}

export interface _OnboardingMetrics {
  // Summary statistics
  totalStaffOnboarded: number;
  averageOnboardingTime: number; // minutes
  completionRate: number; // 0-100%

  // Breakdown by step
  stepCompletionRates: {
    passwordChange: number;
    profileCompletion: number;
    tutorialCompletion: number;
  };

  // Tutorial metrics
  tutorialEngagement: {
    started: number;
    completed: number;
    averageModulesCompleted: number;
    mostSkippedModule: string;
  };

  // Time analysis
  timeAnalysis: {
    fastestCompletion: number; // minutes
    slowestCompletion: number; // minutes
    medianTime: number; // minutes
    commonDropOffPoints: string[];
  };

  // Cultural preferences
  culturalPreferences: {
    japaneseLanguagePreference: number; // percentage
    formalityLevelDistribution: Record<
      StaffProfileData["formalityLevel"],
      number
    >;
    honorificPreferences: Record<
      StaffProfileData["honorificPreference"],
      number
    >;
  };

  // Quality indicators
  qualityMetrics: {
    profileCompletenessAverage: number; // 0-100%
    passwordStrengthDistribution: Record<"weak" | "medium" | "strong", number>;
    supportTicketsGenerated: number;
  };
}

export interface OnboardingError extends Error {
  errorType: "validation" | "security" | "system" | "cultural_compliance";
  field?: string;
  code: string;
  japaneseMessage: string;
  severity: "low" | "medium" | "high" | "critical";
  retryable: boolean;
  suggestions?: string[];
}

export interface _OnboardingCulturalCompliance {
  // Terminology validation
  terminology: {
    staff: "スタッフ";
    customer: "お客様";
    salon: "サロン";
    appointment: "予約";
    service: "サービス";
    welcome: "ようこそ";
    setup: "設定";
    profile: "プロフィール";
    tutorial: "チュートリアル";
    completion: "完了";
  };

  // Message formatting
  messageFormats: {
    welcome: "ようこそ {salonName} へ";
    passwordChangeRequired: "セキュリティのためパスワード変更をお願いします";
    profileRequired: "プロフィール情報をご入力ください";
    tutorialAvailable: "システムのご案内をご利用いただけます";
    setupComplete: "初期設定が完了いたしました";
  };

  // Error messages
  errorMessages: {
    passwordTooWeak: "パスワードの強度が不十分です";
    profileIncomplete: "プロフィール情報が不完全です";
    systemError: "申し訳ございません、システムエラーが発生しました";
    validationFailed: "入力内容をご確認ください";
  };

  // Success messages
  successMessages: {
    passwordChanged: "パスワードが正常に変更されました";
    profileSaved: "プロフィールが保存されました";
    tutorialCompleted: "チュートリアルが完了しました";
    onboardingCompleted: "初期設定がすべて完了いたしました";
  };
}
