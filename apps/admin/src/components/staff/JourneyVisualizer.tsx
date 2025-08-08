/**
 * JourneyVisualizer Component - SalonX Admin Portal
 *
 * Features:
 * - Comprehensive visual timeline for staff onboarding journey tracking
 * - 7 onboarding steps with visual checkpoints and completion status
 * - Progress percentage calculation and estimated completion time
 * - Time spent on each step with Japanese formatting
 * - Help tooltips and manager assistance tools for stuck staff
 * - Analytics data with average completion times and drop-off analysis
 * - Mobile-responsive design with collapsible sections
 * - Japanese cultural compliance and professional terminology
 * - Multi-tenant RLS security (automatic salon_id filtering)
 */

"use client";

import React, { useState, _useEffect, _useMemo, _useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle, _ } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, _TooltipContent, _TooltipProvider, _TooltipTrigger, _ } from "@/components/ui/tooltip";
import { CheckCircle, _Circle, _Clock, _AlertTriangle, _HelpCircle, _Users, _TrendingUp, _Calendar, _Target, _MessageSquare, _ChevronDown, _ChevronUp, _BarChart3, _Timer, _Award, _BookOpen, _Mail, _User, _UserCheck, _Play, _Briefcase, _Activity, _RefreshCw, _Zap, _ArrowRight, _ } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatJapaneseDateTime, _formatAppointmentDuration, _ } from "@/lib/utils/formatting";
import { _supabase } from "@/lib/supabase";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface _OnboardingStep {
  key:  OnboardingStepKey;
  label) => void;
  variant?: "default" | "outline" | "secondary";
}

interface StaffOnboardingJourney {
  id: string;
  staff_id: string;
  staff_name: string;
  staff_email: string;
  role: string;
  started_at: string;
  email_verified_at?: string;
  password_set_at?: string;
  profile_completed_at?: string;
  role_acknowledged_at?: string;
  tutorial_started_at?: string;
  tutorial_completed_at?: string;
  first_task_assigned_at?: string;
  completed_at?: string;
  stuck_at_step?: OnboardingStepKey;
  time_spent_per_step?: Record<OnboardingStepKey, number>; // in minutes
  last_activity_at?: string;
  notes?: string;
}

interface _OnboardingAnalytics {
  averageCompletionTime: number; // in minutes
  completionRate: number; // percentage
  dropOffPoints: Record<OnboardingStepKey, number>; // percentage of users who drop off at each step
  averageTimePerStep: Record<OnboardingStepKey, number>; // in minutes
  totalOnboarding: number;
  completed: number;
  inProgress: number;
  stuck: number;
}

interface _JourneyVisualizerProps {
  className?: string;
  staffId?: string; // If provided, show only this staff member's journey
  compactView?: boolean; // Default: false
  showAnalytics?: boolean; // Default: true
  showAssistanceTools?: boolean; // Default: true (for managers)
}

// ============================================================================
// CONSTANTS
// ============================================================================

const ONBOARDING_STEPS:  OnboardingStep[] = [
  {
    key, _label:  "メール確認", _description:  "メールアドレスの確認が完了", _icon:  Mail, _color:  "text-blue-600", _estimatedTime:  5, _helpText:  "メール確認リンクがクリックされていない場合があります", _assistanceActions:  [
      {
        label, _action:  () => logger.info(_"Resend verification email"), _}, _], _}, {
    key:  "password_set", _label:  "パスワード設定", _description:  "初期パスワードの設定が完了", _icon:  UserCheck, _color:  "text-green-600", _estimatedTime:  3, _helpText:  "パスワード設定フォームが見つからない場合があります", _assistanceActions:  [
      {
        label, _action:  () => logger.info(_"Send password reset"), _}, _], _}, {
    key:  "profile_completed", _label:  "プロフィール入力", _description:  "基本プロフィール情報の入力が完了", _icon:  User, _color:  "text-purple-600", _estimatedTime:  10, _helpText:  "プロフィール項目が多すぎて途中で離脱する場合があります", _assistanceActions:  [
      {
        label, _action:  () => logger.info(_"Assist profile completion"), _}, {
        label:  "簡略化フォーム", _action:  () => logger.info(_"Switch to simplified form"), _variant:  "outline" as const, _}, _], _}, {
    key:  "role_acknowledged", _label:  "役割確認", _description:  "担当役割と責任範囲の確認が完了", _icon:  Award, _color:  "text-orange-600", _estimatedTime:  5, _helpText:  "役割説明が複雑で理解に時間がかかる場合があります", _assistanceActions:  [
      {
        label, _action:  () => logger.info(_"Show role explanation video"), _}, _], _}, {
    key:  "tutorial_started", _label:  "チュートリアル開始", _description:  "システム操作チュートリアルの開始", _icon:  Play, _color:  "text-cyan-600", _estimatedTime:  2, _helpText:  "チュートリアルの開始ボタンが見つからない場合があります", _assistanceActions:  [
      {
        label, _action:  () => logger.info(_"Launch tutorial directly"), _}, _], _}, {
    key:  "tutorial_completed", _label:  "チュートリアル完了", _description:  "システム操作チュートリアルの完了", _icon:  BookOpen, _color:  "text-indigo-600", _estimatedTime:  20, _helpText:  "チュートリアルが長すぎて途中で離脱する場合があります", _assistanceActions:  [
      {
        label, _action:  () => logger.info(_"Check tutorial progress"), _}, {
        label:  "スキップ許可", _action:  () => logger.info(_"Allow tutorial skip"), _variant:  "outline" as const, _}, _], _}, {
    key:  "first_task_assigned", _label:  "初回業務割当", _description:  "最初の実業務タスクの割当が完了", _icon:  Briefcase, _color:  "text-pink-600", _estimatedTime:  5, _helpText:  "適切なレベルのタスクが見つからない場合があります", _assistanceActions:  [
      {
        label, _action:  () => logger.info(_"Suggest appropriate first task"), _}, _], _}, _];

// = , _staffId, _compactView =  false, _showAnalytics =  true, _showAssistanceTools =  true, _}) => {
    const [selectedJourney, setSelectedJourney] =
      useState<StaffOnboardingJourney | null>(null);
    const [expandedSections, setExpandedSections] =  useState<string[]>([
      "overview", _]);
    const [showStuckOnly, setShowStuckOnly] = useState(false);

    // ============================================================================
    // DATA FETCHING
    // ============================================================================

    const {
      data:  _journeyData, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch, _:  _} = useQuery({
      queryKey, _staffId, _showStuckOnly], _queryFn:  async (), _staff_id:  "s1", _staff_name:  "田中 太郎", _staff_email:  "tanaka@example.com", _role:  "スタイリスト", _started_at:  new Date(
              Date.now() - 7 * 24 * 60 * 60 * 1000, ).toISOString(), _email_verified_at:  new Date(
              Date.now() - 7 * 24 * 60 * 60 * 1000 + 5 * 60 * 1000, ).toISOString(), _password_set_at:  new Date(
              Date.now() - 7 * 24 * 60 * 60 * 1000 + 10 * 60 * 1000, ).toISOString(), _profile_completed_at:  new Date(
              Date.now() - 7 * 24 * 60 * 60 * 1000 + 25 * 60 * 1000, ).toISOString(), _role_acknowledged_at:  new Date(
              Date.now() - 7 * 24 * 60 * 60 * 1000 + 35 * 60 * 1000, ).toISOString(), _tutorial_started_at:  new Date(
              Date.now() - 7 * 24 * 60 * 60 * 1000 + 40 * 60 * 1000, ).toISOString(), _tutorial_completed_at:  new Date(
              Date.now() - 6 * 24 * 60 * 60 * 1000, ).toISOString(), _first_task_assigned_at:  new Date(
              Date.now() - 6 * 24 * 60 * 60 * 1000 + 10 * 60 * 1000, ).toISOString(), _completed_at:  new Date(
              Date.now() - 6 * 24 * 60 * 60 * 1000 + 15 * 60 * 1000, ).toISOString(), _time_spent_per_step:  {
              email_verified, _password_set:  3, _profile_completed:  15, _role_acknowledged:  10, _tutorial_started:  2, _tutorial_completed:  25, _first_task_assigned:  5, _}, _last_activity_at:  new Date(
              Date.now() - 6 * 24 * 60 * 60 * 1000 + 15 * 60 * 1000, ).toISOString(), _}, {
            id:  "j2", _staff_id:  "s2", _staff_name:  "佐藤 花子", _staff_email:  "sato@example.com", _role:  "アシスタント", _started_at:  new Date(
              Date.now() - 2 * 24 * 60 * 60 * 1000, ).toISOString(), _email_verified_at:  new Date(
              Date.now() - 2 * 24 * 60 * 60 * 1000 + 3 * 60 * 1000, ).toISOString(), _password_set_at:  new Date(
              Date.now() - 2 * 24 * 60 * 60 * 1000 + 8 * 60 * 1000, ).toISOString(), _profile_completed_at:  new Date(
              Date.now() - 2 * 24 * 60 * 60 * 1000 + 18 * 60 * 1000, ).toISOString(), _stuck_at_step:  "role_acknowledged", _time_spent_per_step:  {
              email_verified, _password_set:  5, _profile_completed:  10, _role_acknowledged:  0, _tutorial_started:  0, _tutorial_completed:  0, _first_task_assigned:  0, _}, _last_activity_at:  new Date(
              Date.now() - 2 * 24 * 60 * 60 * 1000 + 18 * 60 * 1000, ).toISOString(), _}, {
            id:  "j3", _staff_id:  "s3", _staff_name:  "鈴木 次郎", _staff_email:  "suzuki@example.com", _role:  "レセプション", _started_at:  new Date(
              Date.now() - 1 * 24 * 60 * 60 * 1000, ).toISOString(), _email_verified_at:  new Date(
              Date.now() - 1 * 24 * 60 * 60 * 1000 + 2 * 60 * 1000, ).toISOString(), _password_set_at:  new Date(
              Date.now() - 1 * 24 * 60 * 60 * 1000 + 5 * 60 * 1000, ).toISOString(), _profile_completed_at:  new Date(
              Date.now() - 1 * 24 * 60 * 60 * 1000 + 20 * 60 * 1000, ).toISOString(), _role_acknowledged_at:  new Date(
              Date.now() - 1 * 24 * 60 * 60 * 1000 + 25 * 60 * 1000, ).toISOString(), _tutorial_started_at:  new Date(
              Date.now() - 1 * 24 * 60 * 60 * 1000 + 27 * 60 * 1000, ).toISOString(), _stuck_at_step:  "tutorial_completed", _time_spent_per_step:  {
              email_verified, _password_set:  3, _profile_completed:  15, _role_acknowledged:  5, _tutorial_started:  2, _tutorial_completed:  0, _first_task_assigned:  0, _}, _last_activity_at:  new Date(
              Date.now() - 1 * 24 * 60 * 60 * 1000 + 27 * 60 * 1000, ).toISOString(), _}, _];

        const mockAnalytics:  OnboardingAnalytics = {
          averageCompletionTime, _// minutes
          completionRate:  33.3, _// 1 out of 3 completed
          dropOffPoints:  {
            email_verified, _password_set:  10, _profile_completed:  15, _role_acknowledged:  25, _tutorial_started:  5, _tutorial_completed:  30, _first_task_assigned:  10, _}, averageTimePerStep:  {
            email_verified, _password_set:  3.7, _profile_completed:  13.3, _role_acknowledged:  6.7, _tutorial_started:  2, _tutorial_completed:  25, _first_task_assigned:  5, _}, _totalOnboarding:  3, _completed:  1, _inProgress:  2, _stuck:  2, _};

        const filteredJourneys =  mockJourneys;
        if (staffId) {
          filteredJourneys ) => j.staff_id === staffId);
        }
        if (showStuckOnly) {
          filteredJourneys =  filteredJourneys.filter((j) => j.stuck_at_step);
        }

        return {
          journeys: filteredJourneys,
          analytics: mockAnalytics,
        };
      },
      staleTime: 2 * 60 * 1000, // 2 minutes
      refetchInterval: 5 * 60 * 1000, // 5 minutes
    });

    const journeys = useMemo___(() => journeyData?.journeys || [], [journeyData]);
    const analytics = useMemo(() => journeyData?.analytics, [journeyData]);

    // ============================================================================
    // UTILITY FUNCTIONS
    // ============================================================================

    const calculateProgress = useCallback(_(journey:  StaffOnboardingJourney)) => {
          const stepKey = `${step.key}_at` as keyof StaffOnboardingJourney;
          if (journey[stepKey]) {
            completedSteps++;
          }
        });

        return Math.round((completedSteps / totalSteps) * 100);
      }, _[], );

    const getEstimatedTimeRemaining = useCallback(
      (journey:  StaffOnboardingJourney)) => {
          totalEstimatedTime += step.estimatedTime;
          const stepKey = `${step.key}_at` as keyof StaffOnboardingJourney;
          if (journey[stepKey]) {
            timeSpent + = 
              journey.time_spent_per_step?.[step.key] || step.estimatedTime;
          }
        });

        return Math.max(0, _totalEstimatedTime - timeSpent);
      }, _[], );

    const getJourneyStatus = useCallback(
      (
        journey:  StaffOnboardingJourney, ):  {
        status, _statusLabel:  "完了", _statusColor:  "text-green-600 bg-green-50 border-green-200", _};
        }

        if (journey.stuck_at_step) {
          return {
            status:  "stuck", _statusLabel:  "進行停止", _statusColor:  "text-red-600 bg-red-50 border-red-200", _};
        }

        return {
          status:  "in_progress", _statusLabel:  "進行中", _statusColor:  "text-blue-600 bg-blue-50 border-blue-200", _};
      }, _[], );

    const toggleSection = useCallback((section:  string) => {
      setExpandedSections(_(prev) =>
        prev.includes(section)
          ? prev.filter((s) => s !== section)
          : [...prev, section],
      );
    }, []);

    // ============================================================================
    // RENDER HELPERS
    // ============================================================================

    const renderAnalytics = useCallback(() => {
      if (_!showAnalytics || !analytics) return null;

      return (
        <Card>
          <CardHeader
            className = "cursor-pointer"
            onClick) => toggleSection(_"analytics")}
          >
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  オンボーディング分析
                </CardTitle>
                <CardDescription>全体的な進捗状況と傾向</CardDescription>
              </div>
              {expandedSections.includes("analytics") ? (
                <ChevronUp className="h-4 w-4" />
              ):  (
                <ChevronDown className="h-4 w-4" />
              )}
            </div>
          </CardHeader>
          {expandedSections.includes("analytics") && (
            <CardContent>
              <div className="grid grid-cols-1 md) => (_<div key = {step.key} className, _step.color)} />
                    <div className = "flex-1">
                      <div className, _[analytics, _showAnalytics, _expandedSections, _toggleSection]);

    const renderJourneyTimeline = useCallback(
      (journey:  StaffOnboardingJourney) => {
        return (_<div className = "space-y-4">
            {ONBOARDING_STEPS.map((step, index) => {
              const stepKey = `${step.key}_at` as keyof StaffOnboardingJourney;
              const timestamp = journey[stepKey] as string | undefined;
              const isCompleted = !!timestamp;
              const isStuck = journey.stuck_at_step === step.key;
              const _isNext =
                !isCompleted &&
                !isStuck &&
                ONBOARDING_STEPS.slice(_0, _index).every(
                  (s) => journey[`${s.key}_at` as keyof StaffOnboardingJourney],
                );

              const timeSpent = journey.time_spent_per_step?.[step.key] || 0;
              const Icon = step.icon;

              return (_<div
                  key = {step.key}
                  className, _isCompleted && "bg-green-50 border-green-200", _isStuck && "bg-red-50 border-red-200 animate-pulse", _isNext && "bg-blue-50 border-blue-200", _!isCompleted &&
                      !isStuck &&
                      !isNext &&
                      "bg-slate-50 border-slate-200 opacity-60", )}
                >
                  {/* Step Icon */}
                  <div
                    className = {cn(
                      "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center", _isCompleted && "bg-green-600 text-white", _isStuck && "bg-red-600 text-white", _isNext && "bg-blue-600 text-white", _!isCompleted &&
                        !isStuck &&
                        !isNext &&
                        "bg-slate-300 text-slate-600", )}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5" />
                    ):  isStuck ? (
                      <AlertTriangle className="h-5 w-5" />
                    ) , _isCompleted && "text-green-800", _isStuck && "text-red-800", _isNext && "text-blue-800", _!isCompleted &&
                            !isStuck &&
                            !isNext &&
                            "text-slate-600", )}
                      >
                        {step.label}
                      </h4>
                      <div className = "flex items-center gap-2">
                        {isCompleted && timestamp && (
                          <time className, _isCompleted && "text-green-700", _isStuck && "text-red-700", _isNext && "text-blue-700", _!isCompleted && !isStuck && !isNext && "text-slate-500", )}
                    >
                      {step.description}
                    </p>

                    {/* Progress indicator */}
                    {!isCompleted && (
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock className="h-3 w-3" />
                        <span>
                          推定時間: {" "}
                          {formatAppointmentDuration(step.estimatedTime)}
                        </span>
                      </div>
                    )}

                    {/* Assistance tools for stuck steps */}
                    {isStuck &&
                      showAssistanceTools &&
                      step.assistanceActions && (
                        <div className="mt-3 p-3 bg-white border border-red-200 rounded">
                          <div className="flex items-start gap-2 mb-2">
                            <HelpCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-medium text-red-800 mb-1">
                                サポートが必要です
                              </p>
                              {step.helpText && (
                                <p className="text-sm text-red-700 mb-2">
                                  {step.helpText}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {step.assistanceActions.map(
                              (action, _actionIndex) => (_<Button
                                  key = {actionIndex}
                                  size, )}
                          </div>
                        </div>
                      )}
                  </div>

                  {/* Activity indicator */}
                  {isNext && (
                    <Activity className = "h-4 w-4 text-blue-600 animate-pulse flex-shrink-0 mt-3" />
                  )}
                </div>
              );
            })}
          </div>
        );
      }, _[showAssistanceTools], );

    const renderJourneyCard = useCallback(
      (journey:  StaffOnboardingJourney) => {
        const progress = calculateProgress(journey);
        const timeRemaining = getEstimatedTimeRemaining(journey);
        const { status:  _status, _statusLabel:  _statusLabel, _statusColor:  _statusColor} = getJourneyStatus(journey);

        return (
          <Card
            key={journey.id}
            className={cn(
              "cursor-pointer transition-all duration-200 hover, _selectedJourney?.id = , _status = , )}
            onClick = {() => setSelectedJourney(journey)}
          >
            <CardContent className = "p-4">
              <div className, _statusColor)}>
                    {statusLabel}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                {/* Progress */}
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600">進捗状況</span>
                    <span className="font-medium">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                {/* Time info */}
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>
                      開始:  {formatJapaneseDateTime(journey.started_at)}
                    </span>
                  </div>
                  {!journey.completed_at && timeRemaining > 0 && (
                    <div className="flex items-center gap-1">
                      <Timer className="h-3 w-3" />
                      <span>
                        残り約 {formatAppointmentDuration(timeRemaining)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Stuck indicator */}
                {status === "stuck" && journey.stuck_at_step && (
                  <div className="flex items-center gap-1 text-xs text-red-600 bg-red-50 p-2 rounded">
                    <AlertTriangle className="h-3 w-3" />
                    <span>
                      「
                      {
                        ONBOARDING_STEPS.find(
                          (s) => s.key === journey.stuck_at_step,
                        )?.label
                      }
                      」で停止中
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      },
      [
        selectedJourney,
        calculateProgress,
        getEstimatedTimeRemaining,
        getJourneyStatus,
      ],
    );

    // ============================================================================
    // RENDER
    // ============================================================================

    if (isLoading) {
      return (
        <div className = {cn("space-y-6", _className)}>
          <Card>
            <CardContent className = "flex items-center justify-center p-8">
              <div className, _className)}>
          <Card>
            <CardContent className = "flex items-center justify-center p-8 text-red-600">
              <AlertTriangle className, _className)}>
          <Card>
            <CardContent className="flex flex-col items-center justify-center p-8 text-slate-600">
              <Users className="h-12 w-12 mb-4 text-slate-400" />
              <h3 className="text-lg font-medium mb-2">
                オンボーディングデータなし
              </h3>
              <p className="text-center">
                {staffId
                  ? "指定されたスタッフのオンボーディング情報が見つかりません":  showStuckOnly
                    ? "現在進行停止中のスタッフはいません"
                    , _className)}>
          {/* Header */}
          <Card>
            <CardHeader>
              <div className="flex flex-col sm: flex-row sm) => setShowStuckOnly(_!showStuckOnly)}
                  >
                    <AlertTriangle className = "h-4 w-4 mr-1" />
                    停止中のみ表示
                  </Button>
                  <Button
                    variant) => refetch()}
                    disabled = {isLoading}
                  >
                    <RefreshCw
                      className, _isLoading && "animate-spin")}
                    />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Analytics */}
          {renderAnalytics()}

          {/* Main Content */}
          <div
            className = {cn(
              "grid gap-6", _compactView ? "grid-cols-1":  "grid-cols-1 lg, )}
          >
            {/* Journey List */}
            <div className={cn(compactView ? "col-span-1":  "lg, )}
                        </span>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {renderJourneyTimeline(selectedJourney)}

                    {/* Journey Summary */}
                    <div className="mt-6 pt-6 border-t">
                      <div className="grid grid-cols-1 md: grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium mb-2">進捗サマリー</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-slate-600">開始日時, )}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">進捗率: </span>
                              <span>{calculateProgress(selectedJourney)}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">残り時間, )}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className = "font-medium mb-2">時間分析</h4>
                          <div className, )
                              .filter(([_, _time]) => time > 0)
                              .map(_([stepKey, _time]) => {
                                const step = ONBOARDING_STEPS.find(_(s) => s.key === stepKey,
                                );
                                return (
                                  <div
                                    key={stepKey}
                                    className="flex justify-between"
                                  >
                                    <span className="text-slate-600">
                                      {step?.label}:
                                    </span>
                                    <span>
                                      {formatAppointmentDuration(time)}
                                    </span>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      </div>

                      {/* Notes section */}
                      {selectedJourney.notes && (
                        <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <div className="flex items-start gap-2">
                            <MessageSquare className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" />
                            <div>
                              <h5 className="font-medium text-slate-900 mb-1">
                                メモ
                              </h5>
                              <p className="text-sm text-slate-700">
                                {selectedJourney.notes}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* Compact View Timeline */}
          {compactView && selectedJourney && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ArrowRight className="h-5 w-5 text-purple-600" />
                  {selectedJourney.staff_name} の進捗タイムライン
                </CardTitle>
              </CardHeader>
              <CardContent>
                {renderJourneyTimeline(selectedJourney)}
              </CardContent>
            </Card>
          )}
        </div>
      </TooltipProvider>
    );
  },
);

// Display name for debugging
JourneyVisualizer.displayName = "JourneyVisualizer";

// Default export for lazy loading
export default JourneyVisualizer;
