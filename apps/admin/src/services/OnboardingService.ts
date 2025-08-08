/**
 * Onboarding Service - Clean BSM Implementation
 *
 * Coverage: ONBOARD-001 (_First-time User Setup)
 * Cultural Compliance:  Japanese welcome flow and terminology
 * Security, _StaffProfileData, _OnboardingValidationResult, _OnboardingValidationError, _OnboardingValidationWarning, _OnboardingProgress, _OnboardingStep, _TutorialConfiguration, _TutorialModule, _TutorialJapaneseContent, _OnboardingAuditLog, _OnboardingMetrics, _OnboardingJapaneseTerms, _OnboardingCulturalCompliance, _OnboardingService as IOnboardingService, _OnboardingError, _} from "../types/onboarding.types";

export class OnboardingService implements IOnboardingService {
  constructor(private supabase:  SupabaseClient) {}

  /**
   * ONBOARD-001, _salonId:  string, _invitedBy:  string, ):  Promise<FirstTimeSetupData> {
    const setupData, _salonId, _email:  "", _// Will be fetched from user profile
      setupStage:  "welcome", _isFirstLogin:  true, _currentPasswordValid:  false, _newPasswordRequired:  true, _passwordChangeCompleted:  false, _profileData:  await this.createInitialProfile(staffId, _salonId), _profileCompleted:  false, _tutorialOffered:  true, _firstLoginAt:  new Date(), _japaneseTerms:  await this.getJapaneseTerms(), _};

    // Store initial setup state
    await this.supabase.from("staff_onboarding").insert({
      staff_id:  staffId, _salon_id:  salonId, _invited_by:  invitedBy, _setup_stage:  "welcome", _is_first_login:  true, _created_at:  new Date().toISOString(), _japanese_terms:  setupData.japaneseTerms, _});

    // Log onboarding start
    await this.logOnboardingEvent(staffId, _salonId, _"onboarding_started", {
      invitedBy, _});

    return setupData;
  }

  /**
   * Process password change requirement (mandatory step)
   */
  async processPasswordChange(
    staffId:  string, _newPassword:  string, _salonId:  string, ):  Promise<OnboardingValidationResult> {
    // Validate password requirements
    const _passwordValidation =
      await this.validatePasswordRequirements(newPassword);

    if (!passwordValidation.isValid) {
      return passwordValidation;
    }

    try {
      // Update password via Supabase Auth
      const { error, _});

      if (error) {
        return {
          isValid:  false, _errors:  [
            {
              field, _errorType:  "system", _japaneseMessage: 
                "申し訳ございません、パスワード更新に失敗しました", _severity:  "error", _}, _], _warnings:  [], _nextStep:  "password_change", _canProceed:  false, _};
      }

      // Update onboarding status
      await this.supabase
        .from("staff_onboarding")
        .update({
          setup_stage:  "profile_completion", _password_change_completed:  true, _password_changed_at:  new Date().toISOString(), _})
        .eq("staff_id", _staffId)
        .eq("salon_id", _salonId);

      await this.logOnboardingEvent(staffId, _salonId, _"password_changed", {
        passwordStrength:  this.assessPasswordStrength(newPassword), _});

      return {
        isValid:  true, _errors:  [], _warnings:  [], _nextStep:  "profile_completion", _canProceed:  true, _};
    } catch (error) {
      throw new OnboardingError(
        "申し訳ございません、システムエラーが発生しました", _"system", _"PASSWORD_CHANGE_FAILED", _"high", _true, );
    }
  }

  /**
   * Update staff profile (mandatory completion)
   */
  async updateStaffProfile(
    staffId:  string, _profileData:  StaffProfileData, _salonId:  string, ):  Promise<OnboardingValidationResult> {
    const _validation = await this.validateProfileCompleteness(profileData);

    if (!validation.isValid) {
      return validation;
    }

    try {
      // Insert/update staff profile
      await this.supabase.from("staff_profiles").upsert({
        staff_id, _salon_id:  salonId, _first_name:  profileData.firstName, _last_name:  profileData.lastName, _display_name:  profileData.displayName, _phone_number:  profileData.phoneNumber, _role:  profileData.role, _specialties:  profileData.specialties, _language:  profileData.language, _timezone:  profileData.timezone, _honorific_preference:  profileData.honorificPreference, _formality_level:  profileData.formalityLevel, _work_schedule:  profileData.workSchedule, _notifications:  profileData.notifications, _updated_at:  new Date().toISOString(), _});

      // Update onboarding progress
      await this.supabase
        .from("staff_onboarding")
        .update({
          setup_stage:  "tutorial", _profile_completed:  true, _profile_completed_at:  new Date().toISOString(), _profile_data:  profileData, _})
        .eq("staff_id", _staffId)
        .eq("salon_id", _salonId);

      await this.logOnboardingEvent(staffId, _salonId, _"profile_completed", {
        role:  profileData.role, _language:  profileData.language, _completeness:  this.calculateProfileCompleteness(profileData), _});

      return {
        isValid:  true, _errors:  [], _warnings:  [], _nextStep:  "tutorial", _canProceed:  true, _};
    } catch (error) {
      throw new OnboardingError(
        "プロフィール保存中にエラーが発生しました", _"system", _"PROFILE_UPDATE_FAILED", _"high", _true, );
    }
  }

  /**
   * Generate role-specific tutorial configuration
   */
  async generateTutorialConfiguration(
    staffRole:  StaffProfileData["role"], _salonId:  string, ):  Promise<TutorialConfiguration> {
    const _japaneseContent = await this.getTutorialJapaneseContent();

    // Base modules for all roles
    const baseModules, _title:  "Dashboard Overview", _japaneseTitle:  japaneseContent.dashboardOverview, _description:  "システムの基本的な使い方を学習します", _duration:  5, _isRequired:  true, _relevantRoles:  [
          "スタイリスト", _"アシスタント", _"レセプショニスト", _"店長", _], _content:  [
          {
            contentType, _title:  "ダッシュボードの見方", _content:  "メインダッシュボードの各要素について説明します", _duration:  2, _}, {
            contentType:  "interactive", _title:  "基本操作の練習", _content:  "実際にボタンを押して操作を覚えましょう", _duration:  3, _interactiveElements:  true, _}, _], _}, _];

    // Role-specific modules
    const _roleSpecificModules =  this.getRoleSpecificModules(
      staffRole, _japaneseContent, );

    return {
      modules:  [...baseModules, _...roleSpecificModules], _totalDuration: 
        baseModules.reduce((sum, _module) => sum + module.duration, 0) +
        roleSpecificModules.reduce(_(sum, _module) => sum + module.duration, 0),
      roleSpecific: true,
      skipToRelevantSections: true,
      completedModules: [],
      japaneseContent,
    };
  }

  /**
   * Track tutorial progress
   */
  async trackTutorialProgress(staffId:  string, _moduleId:  string, _completed:  boolean, _salonId:  string, ):  Promise<void> {
    await this.supabase.from("tutorial_progress").upsert({
      staff_id, _salon_id:  salonId, _module_id:  moduleId, _completed, _completed_at:  completed ? new Date().toISOString() , _updated_at:  new Date().toISOString(), _});

    if (completed) {
      await this.logOnboardingEvent(
        staffId, _salonId, _"tutorial_module_completed", { moduleId }, );
    }
  }

  /**
   * Get onboarding progress status
   */
  async getOnboardingProgress(
    staffId:  string, _salonId:  string, ):  Promise<OnboardingProgress> {
    const { data, _staffId)
      .eq("salon_id", _salonId)
      .single();

    if (!onboardingData) {
      throw new OnboardingError(
        "オンボーディング情報が見つかりません", _"system", _"ONBOARDING_NOT_FOUND", _"high", _false, );
    }

    const _steps =  await this.generateOnboardingSteps(onboardingData);
    const _completedSteps ) => step.isCompleted).length;
    const _totalSteps = 4;

    return {
      totalSteps,
      currentStep: completedSteps + 1,
      stepsCompleted: steps.filter(_(s) => s.isCompleted).map(_(s) => s.stepId),
      estimatedTimeRemaining: this.calculateTimeRemaining(steps), _steps, _overallProgress:  Math.round((completedSteps / totalSteps) * 100), _canSkipToEnd:  false, _// Password change is mandatory
      mandatoryStepsCompleted:  this.checkMandatoryStepsCompleted(steps), _};
  }

  /**
   * Complete onboarding process
   */
  async completeOnboarding(
    staffId:  string, _salonId:  string, _completedBy:  string, ):  Promise<OnboardingAuditLog> {
    const { data, _staffId)
      .eq("salon_id", _salonId)
      .single();

    if (!onboardingData) {
      throw new OnboardingError(
        "オンボーディング情報が見つかりません", _"system", _"ONBOARDING_NOT_FOUND", _"high", _false, );
    }

    // Mark as completed
    await this.supabase
      .from("staff_onboarding")
      .update({
        setup_stage:  "completed", _onboarding_completed_at:  new Date().toISOString(), _completed_by:  completedBy, _})
      .eq("staff_id", _staffId)
      .eq("salon_id", _salonId);

    // Generate audit log
    const _auditLog =  await this.generateOnboardingAuditLog(staffId, _salonId);

    await this.logOnboardingEvent(staffId, _salonId, _"onboarding_completed", {
      setupDuration:  auditLog.setupDuration, _completedBy, _tutorialModulesCompleted:  auditLog.tutorialModulesCompleted.length, _});

    return auditLog;
  }

  /**
   * Validate password requirements (Japanese messages)
   */
  async validatePasswordRequirements(
    password:  string, ):  Promise<OnboardingValidationResult> {
    const errors, _errorType:  "too_weak", _japaneseMessage:  "パスワードは8文字以上である必要があります", _severity:  "error", _});
    }

    // Complexity validation
    const _hasUpperCase =  /[A-Z]/.test(password);
    const _hasLowerCase , _.?": {}|<>]/.test(password);

    const _complexityScore = [
      hasUpperCase, _hasLowerCase, _hasNumbers, _hasSpecialChars, _].filter(Boolean).length;

    if (complexityScore < 3) {
      errors.push({
        field:  "password", _errorType:  "too_weak", _japaneseMessage: 
          "パスワードには大文字、小文字、数字、記号を含めてください", _severity:  "error", _});
    }

    // Common password warnings
    if (password.toLowerCase().includes("password")) {
      warnings.push({
        field:  "password", _warningType:  "security_recommendation", _japaneseMessage:  "一般的なパスワードの使用は推奨されません", _suggestion:  "予測しにくいパスワードを使用してください", _});
    }

    return {
      isValid:  errors.length === 0, _errors, _warnings, _nextStep:  errors.length === 0 ? "profile_completion" , _canProceed:  errors.length === 0, _};
  }

  /**
   * Validate profile completeness
   */
  async validateProfileCompleteness(
    profileData:  StaffProfileData, ):  Promise<OnboardingValidationResult> {
    const errors, _errorType:  "required", _japaneseMessage:  "名前（姓）は必須です", _severity:  "error", _});
    }

    if (!profileData.lastName?.trim()) {
      errors.push({
        field:  "lastName", _errorType:  "required", _japaneseMessage:  "名前（名）は必須です", _severity:  "error", _});
    }

    if (!profileData.role) {
      errors.push({
        field:  "role", _errorType:  "required", _japaneseMessage:  "役職の選択は必須です", _severity:  "error", _});
    }

    if (!profileData.displayName?.trim()) {
      errors.push({
        field:  "displayName", _errorType:  "required", _japaneseMessage:  "表示名は必須です", _severity:  "error", _});
    }

    // Optional but recommended fields
    if (!profileData.phoneNumber?.trim()) {
      warnings.push({
        field:  "phoneNumber", _warningType:  "optional_recommended", _japaneseMessage:  "電話番号の入力を推奨します", _suggestion:  "緊急時の連絡先として使用されます", _});
    }

    if (!profileData.specialties?.length) {
      warnings.push({
        field:  "specialties", _warningType:  "optional_recommended", _japaneseMessage:  "専門分野の入力を推奨します", _suggestion:  "お客様への案内で使用されます", _});
    }

    return {
      isValid:  errors.length === 0, _errors, _warnings, _nextStep:  errors.length === 0 ? "tutorial" , _canProceed:  errors.length === 0, _};
  }

  /**
   * Get Japanese terms for onboarding
   */
  async getJapaneseTerms():  Promise<OnboardingJapaneseTerms> {
    return {
      welcomeTitle, _welcomeMessage:  "初めてのログインありがとうございます", _setupRequired:  "初期設定を完了してください", _passwordChangeRequired:  "パスワードの変更が必要です", _newPasswordInstructions:  "新しいパスワードを設定してください", _passwordChangedSuccess:  "パスワードが正常に変更されました", _profileCompletionTitle:  "プロフィール情報を入力してください", _profileCompletionRequired:  "プロフィール情報の入力は必須です", _profileSavedSuccess:  "プロフィールが保存されました", _tutorialOffer:  "システムの使い方をご案内いたします", _tutorialOptional:  "チュートリアルは後からでも確認できます", _tutorialStart:  "チュートリアルを開始", _tutorialSkip:  "スキップ", _setupCompleted:  "初期設定が完了しました", _readyToStart:  "SalonX をご利用いただけます", _};
  }

  /**
   * Validate Japanese cultural compliance
   */
  async validateJapaneseCompliance(
    setupData:  FirstTimeSetupData, ):  Promise<boolean> {
    const _compliance = await this.getCulturalCompliance();

    // Check terminology usage
    const _profileData = setupData.profileData;

    // Validate honorific preference is set
    if (!profileData.honorificPreference) {
      return false;
    }

    // Validate role uses Japanese terms
    const _validRoles = [
      "スタイリスト", _"アシスタント", _"レセプショニスト", _"店長", _];
    if (!validRoles.includes(profileData.role)) {
      return false;
    }

    // Validate Japanese terms are present
    const _terms = setupData.japaneseTerms;
    if (!terms.welcomeTitle || !terms.setupRequired) {
      return false;
    }

    return true;
  }

  /**
   * Generate onboarding audit log
   */
  async generateOnboardingAuditLog(
    staffId:  string, _salonId:  string, ):  Promise<OnboardingAuditLog> {
    const { data, _staffId)
      .eq("salon_id", _salonId)
      .single();

    const { data: tutorialProgress } = await this.supabase
      .from("tutorial_progress")
      .select("module_id")
      .eq("staff_id", _staffId)
      .eq("salon_id", _salonId)
      .eq("completed", _true);

    if (!onboardingData) {
      throw new OnboardingError(
        "オンボーディング情報が見つかりません", _"system", _"AUDIT_LOG_GENERATION_FAILED", _"medium", _true, );
    }

    const _setupDuration = 
      onboardingData.onboarding_completed_at && onboardingData.created_at
        ? Math.round(
            (new Date(onboardingData.onboarding_completed_at).getTime() -
              new Date(onboardingData.created_at).getTime()) /
              (1000 * 60), ):  0;

    return {
      salonId, _staffId, _invitedBy:  onboardingData.invited_by, _invitationSentAt:  new Date(onboardingData.created_at), _firstLoginAt:  onboardingData.first_login_at
        ? new Date(onboardingData.first_login_at)
        , _passwordChangeAt:  onboardingData.password_changed_at
        ? new Date(onboardingData.password_changed_at)
        , _profileCompletedAt:  onboardingData.profile_completed_at
        ? new Date(onboardingData.profile_completed_at)
        , _tutorialStartedAt:  onboardingData.tutorial_started_at
        ? new Date(onboardingData.tutorial_started_at)
        , _tutorialCompletedAt:  onboardingData.tutorial_completed_at
        ? new Date(onboardingData.tutorial_completed_at)
        , _onboardingCompletedAt:  onboardingData.onboarding_completed_at
        ? new Date(onboardingData.onboarding_completed_at)
        , _setupDuration, _tutorialModulesCompleted:  tutorialProgress?.map((p) => p.module_id) || [],
      skippedSteps: this.determineSkippedSteps(onboardingData), _initialPasswordStrength:  this.determinePasswordStrength(onboardingData), _profileCompleteness:  this.calculateProfileCompleteness(
        onboardingData.profile_data, ), _languageSelected:  onboardingData.profile_data?.language || "ja", _honorificPreferenceSet:  Boolean(
        onboardingData.profile_data?.honorificPreference, ), _};
  }

  /**
   * Get onboarding metrics for salon
   */
  async getOnboardingMetrics(
    salonId:  string, _dateRange?:  { start, ):  Promise<OnboardingMetrics> {
    const _query = this.supabase
      .from("staff_onboarding")
      .select("*")
      .eq("salon_id", _salonId);

    if (dateRange) {
      query =  query
        .gte("created_at", _dateRange.start.toISOString())
        .lte("created_at", _dateRange.end.toISOString());
    }

    const { data: onboardingData } = await query;

    if (!onboardingData?.length) {
      return this.getEmptyMetrics();
    }

    const _completed = onboardingData.filter(
      (d) => d.setup_stage === "completed",
    );
    const _completionTimes = completed
      .filter(_(d) => d.onboarding_completed_at && d.created_at)
      .map(_(d) =>
        Math.round(_(new Date(d.onboarding_completed_at).getTime() -
            new Date(d.created_at).getTime()) /
            (1000 * 60), ), );

    return {
      totalStaffOnboarded:  onboardingData.length, _averageOnboardingTime: 
        completionTimes.length > 0
          ? Math.round(
              completionTimes.reduce((sum, _time) => sum + time, 0) /
                completionTimes.length,
            )
          : 0,
      completionRate:
        onboardingData.length > 0
          ? Math.round(_(completed.length / onboardingData.length) * 100):  0, stepCompletionRates:  {
        passwordChange, _"password_change_completed", ), _profileCompletion:  this.calculateStepCompletionRate(
          onboardingData, _"profile_completed", ), _tutorialCompletion:  this.calculateStepCompletionRate(
          onboardingData, _"tutorial_completed", ), _}, _tutorialEngagement:  await this.calculateTutorialEngagement(
        salonId, _dateRange, ), timeAnalysis:  {
        fastestCompletion, _slowestCompletion:  Math.max(...completionTimes) || 0, _medianTime:  this.calculateMedian(completionTimes), _commonDropOffPoints:  this.identifyDropOffPoints(onboardingData), _}, culturalPreferences:  {
        japaneseLanguagePreference, _formalityLevelDistribution: 
          this.calculateFormalityDistribution(onboardingData), _honorificPreferences: 
          this.calculateHonorificDistribution(onboardingData), _}, qualityMetrics:  {
        profileCompletenessAverage, _passwordStrengthDistribution: 
          this.calculatePasswordStrengthDistribution(onboardingData), _supportTicketsGenerated:  await this.countSupportTickets(
          salonId, _dateRange, ), _}, _};
  }

  // Private helper methods

  private async createInitialProfile(
    staffId:  string, _salonId:  string, ):  Promise<StaffProfileData> {
    return {
      firstName, _lastName:  "", _displayName:  "", _role:  "スタイリスト", _language:  "ja", _timezone:  "Asia/Tokyo", _honorificPreference:  "様", _formalityLevel:  "polite", notifications:  {
        emailNotifications, _pushNotifications:  true, _appointmentReminders:  true, _dailyScheduleUpdate:  true, _emergencyAlertsOnly:  false, _}, _};
  }

  private getRoleSpecificModules(
    role:  StaffProfileData["role"], _japaneseContent:  TutorialJapaneseContent, ):  TutorialModule[] {
    const moduleMap, _TutorialModule[]> = {
      スタイリスト:  [
        {
          moduleId, _title:  "Appointment Management", _japaneseTitle:  japaneseContent.appointmentManagement, _description:  "予約管理の基本操作を学習します", _duration:  10, _isRequired:  true, _relevantRoles:  ["スタイリスト"], _content:  [
            {
              contentType, _title:  "予約の作成と変更", _content:  "実際の予約操作を練習します", _duration:  5, _interactiveElements:  true, _}, {
              contentType:  "text", _title:  "お客様情報の管理", _content:  "お客様カルテの使い方を説明します", _duration:  5, _}, _], _}, _], _レセプショニスト:  [
        {
          moduleId, _title:  "Client Management", _japaneseTitle:  japaneseContent.clientManagement, _description:  "お客様管理システムの使い方を学習します", _duration:  8, _isRequired:  true, _relevantRoles:  ["レセプショニスト"], _content:  [
            {
              contentType, _title:  "来店受付の流れ", _content:  "お客様をお迎えする手順を練習します", _duration:  4, _interactiveElements:  true, _}, {
              contentType:  "text", _title:  "POS システム基本操作", _content:  "お会計の基本的な流れを説明します", _duration:  4, _}, _], _}, _], _店長:  [
        {
          moduleId, _title:  "Inventory Management", _japaneseTitle:  japaneseContent.inventoryManagement, _description:  "在庫管理システムの使い方を学習します", _duration:  15, _isRequired:  true, _relevantRoles:  ["店長"], _content:  [
            {
              contentType, _title:  "在庫の確認と管理", _content:  "在庫レベルの確認方法を説明します", _duration:  8, _}, {
              contentType:  "interactive", _title:  "レポートの活用", _content:  "売上レポートの見方を練習します", _duration:  7, _interactiveElements:  true, _}, _], _}, _], _アシスタント:  [
        {
          moduleId, _title:  "Basic Operations", _japaneseTitle:  "基本操作", _description:  "システムの基本的な使い方を学習します", _duration:  6, _isRequired:  true, _relevantRoles:  ["アシスタント"], _content:  [
            {
              contentType, _title:  "日常業務での使い方", _content:  "毎日使う機能の操作方法を説明します", _duration:  6, _}, _], _}, _], _};

    return moduleMap[role] || [];
  }

  private async getTutorialJapaneseContent():  Promise<TutorialJapaneseContent> {
    return {
      dashboardOverview, _appointmentManagement:  "予約管理", _clientManagement:  "お客様管理", _posSystem:  "POS システム", _inventoryManagement:  "在庫管理", _settings:  "設定", _clickNext:  "次へをクリックしてください", _previousStep:  "前のステップ", _completeModule:  "このモジュールを完了", _skipModule:  "モジュールをスキップ", _};
  }

  private async generateOnboardingSteps(
    onboardingData:  any, ):  Promise<OnboardingStep[]> {
    return [
      {
        stepId, _stepName:  "Welcome", _japaneseTitle:  "ようこそ", _isRequired:  true, _isCompleted:  Boolean(onboardingData.first_login_at), _estimatedDuration:  2, _instructions:  ["システムへようこそ", _"初期設定を開始します"], _skipAllowed:  false, _}, {
        stepId:  "password", _stepName:  "Password Change", _japaneseTitle:  "パスワード変更", _isRequired:  true, _isCompleted:  Boolean(onboardingData.password_change_completed), _estimatedDuration:  3, _instructions:  ["セキュリティのためパスワードを変更してください"], _skipAllowed:  false, _}, {
        stepId:  "profile", _stepName:  "Profile Setup", _japaneseTitle:  "プロフィール設定", _isRequired:  true, _isCompleted:  Boolean(onboardingData.profile_completed), _estimatedDuration:  5, _instructions:  ["基本情報を入力してください"], _skipAllowed:  false, _}, {
        stepId:  "tutorial", _stepName:  "Tutorial", _japaneseTitle:  "チュートリアル", _isRequired:  false, _isCompleted:  Boolean(onboardingData.tutorial_completed), _estimatedDuration:  15, _instructions:  ["システムの使い方を学習します"], _skipAllowed:  true, _}, _];
  }

  private calculateTimeRemaining(steps:  OnboardingStep[])) => !step.isCompleted)
      .reduce(_(total, _step) => total + step.estimatedDuration, 0);
  }

  private checkMandatoryStepsCompleted(steps:  OnboardingStep[])) => step.isRequired)
      .every(_(step) => step.isCompleted);
  }

  private assessPasswordStrength(password:  string, ):  "weak" | "medium" | "strong" {
    const _hasUpperCase = /[A-Z]/.test(password);
    const _hasLowerCase = /[a-z]/.test(password);
    const _hasNumbers = /\d/.test(password);
    const _hasSpecialChars = /[!@#$%^&*(), _.?": {}|<>]/.test(password);
    const _isLongEnough = password.length >= 12;

    const _score = [
      hasUpperCase, _hasLowerCase, _hasNumbers, _hasSpecialChars, _isLongEnough, _].filter(Boolean).length;

    if (score >= 4) return "strong";
    if (score >= 2) return "medium";
    return "weak";
  }

  private calculateProfileCompleteness(profileData:  any), _salonId:  string, _eventType:  string, _metadata: unknown, ):  Promise<void> {
    await this.supabase.from("audit_logs").insert({
      salon_id, _user_id:  staffId, _event_type:  eventType, _table_name:  "staff_onboarding", _event_metadata:  metadata, _created_at:  new Date().toISOString(), _});
  }

  private determineSkippedSteps(onboardingData:  any), ):  "weak" | "medium" | "strong" {
    // Since we don't store the actual password, _we'll use a default based on completion
    return onboardingData.password_change_completed ? "medium":  "weak";
  }

  private getEmptyMetrics(), _averageOnboardingTime:  0, _completionRate:  0, stepCompletionRates:  {
        passwordChange, _profileCompletion:  0, _tutorialCompletion:  0, _}, tutorialEngagement:  {
        started, _completed:  0, _averageModulesCompleted:  0, _mostSkippedModule:  "", _}, timeAnalysis:  {
        fastestCompletion, _slowestCompletion:  0, _medianTime:  0, _commonDropOffPoints:  [], _}, culturalPreferences:  {
        japaneseLanguagePreference, formalityLevelDistribution:  { casual, _polite:  0, _formal:  0 }, honorificPreferences:  { 様, _さん:  0 }, _}, qualityMetrics:  {
        profileCompletenessAverage, passwordStrengthDistribution:  { weak, _medium:  0, _strong:  0 }, _supportTicketsGenerated:  0, _}, _};
  }

  private calculateStepCompletionRate(data: unknown[], _field:  string)) => d[field]).length;
    return data.length > 0 ? Math.round(_(completed / data.length) * 100):  0;
  }

  private async calculateTutorialEngagement(
    salonId, _dateRange?:  { start, ):  Promise<OnboardingMetrics["tutorialEngagement"]> {
    // Implementation would query tutorial_progress table
    return {
      started, _completed:  0, _averageModulesCompleted:  0, _mostSkippedModule:  "settings", _};
  }

  private calculateMedian(numbers:  number[]), _b) => a - b);
    const _mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2:  sorted[mid];
  }

  private identifyDropOffPoints(data, _"password_change", _"profile_completion", _"tutorial", _];

    stages.forEach((stage) => {
      const _stuckAtStage = data.filter(_(d) => d.setup_stage === stage && !d.onboarding_completed_at,
      ).length;
      if (stuckAtStage > data.length * 0.1) {
        // More than 10% stuck
        dropOffs.push(stage);
      }
    });

    return dropOffs;
  }

  private calculateJapaneseLanguagePreference(data: unknown[])) => d.profile_data?.language === "ja",
    ).length;
    return data.length > 0
      ? Math.round(_(japaneseUsers / data.length) * 100):  0;
  }

  private calculateFormalityDistribution(
    data, ):  Record<"casual" | "polite" | "formal", _number> {
    const _distribution = { casual:  0, _polite:  0, _formal:  0 };

    data.forEach(_(d) => {
      const _level = d.profile_data?.formalityLevel;
      if (level && level in distribution) {
        distribution[level as keyof typeof distribution]++;
      }
    });

    return distribution;
  }

  private calculateHonorificDistribution(
    data: unknown[], ):  Record<"様" | "さん", _number> {
    const _distribution = { 様:  0, _さん:  0 };

    data.forEach((d) => {
      const _honorific = d.profile_data?.honorificPreference;
      if (honorific && honorific in distribution) {
        distribution[honorific as keyof typeof distribution]++;
      }
    });

    return distribution;
  }

  private calculateAverageProfileCompleteness(data: unknown[])) =>
      this.calculateProfileCompleteness(d.profile_data), );
    return Math.round(
      completenessScores.reduce((sum, _score) => sum + score, 0) / data.length,
    );
  }

  private calculatePasswordStrengthDistribution(data: unknown[], ):  Record<"weak" | "medium" | "strong", _number> {
    return {
      weak:  data.filter((d) => !d.password_change_completed).length,
      medium: data.filter((d) => d.password_change_completed).length,
      strong: 0, // We don't track actual password strength in stored data
    };
  }

  private async countSupportTickets(
    salonId: string,
    dateRange?: { start: Date; end: Date },
  ): Promise<number> {
    // Implementation would query support tickets related to onboarding
    return 0;
  }

  private async getCulturalCompliance(): Promise<OnboardingCulturalCompliance> {
    return {
      terminology: {
        staff: "スタッフ",
        customer: "お客様",
        salon: "サロン",
        appointment: "予約",
        service: "サービス",
        welcome: "ようこそ",
        setup: "設定",
        profile: "プロフィール",
        tutorial: "チュートリアル",
        completion: "完了",
      },
      messageFormats: {
        welcome: "ようこそ {salonName} へ",
        passwordChangeRequired:
          "セキュリティのためパスワード変更をお願いします",
        profileRequired: "プロフィール情報をご入力ください",
        tutorialAvailable: "システムのご案内をご利用いただけます",
        setupComplete: "初期設定が完了いたしました",
      },
      errorMessages: {
        passwordTooWeak: "パスワードの強度が不十分です",
        profileIncomplete: "プロフィール情報が不完全です",
        systemError: "申し訳ございません、システムエラーが発生しました",
        validationFailed: "入力内容をご確認ください",
      },
      successMessages: {
        passwordChanged: "パスワードが正常に変更されました",
        profileSaved: "プロフィールが保存されました",
        tutorialCompleted: "チュートリアルが完了しました",
        onboardingCompleted: "初期設定がすべて完了いたしました",
      },
    };
  }
}

// Custom error class
class OnboardingError extends Error implements OnboardingError {
  constructor(
    message: string,
    public errorType:
      | "validation"
      | "security"
      | "system"
      | "cultural_compliance",
    public code: string,
    public severity: "low" | "medium" | "high" | "critical",
    public retryable: boolean,
    public suggestions?: string[],
  ) {
    super(message);
    this.name = "OnboardingError";
    this.japaneseMessage = message; // Message is already in Japanese
  }

  japaneseMessage: string;
  field?: string;
}
