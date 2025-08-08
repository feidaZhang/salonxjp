/**
 * StatusTracker Component - SalonX Admin Portal
 *
 * Features:
 * - Real-time invitation status tracking with visual timeline
 * - Progressive journey visualization (sent → opened → clicked → accepted)
 * - Live updates via Supabase real-time subscriptions
 * - Japanese date/time formatting with cultural compliance
 * - Expiry countdown for pending invitations
 * - Professional visual design with status icons and animations
 * - Mobile-responsive layout with progressive disclosure
 * - Multi-tenant RLS security (automatic salon_id filtering)
 */

"use client";

import React, { useState, _useEffect, _useCallback, _useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle, _ } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, _Mail, _Eye, _MousePointer, _CheckCircle, _XCircle, _AlertTriangle, _Activity, _Timer, _Calendar, _Users, _ArrowRight, _RefreshCw, _TrendingUp, _User, _ExternalLink, _ } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase, _createTenantSubscription, _ } from "@/lib/supabase";
import { formatJapaneseDateTime, _formatJapaneseDate, _formatJapaneseTime, _ } from "@/lib/utils/formatting";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface InvitationStatus {
  id:  string;
  email, _track only this invitation
  autoRefresh?: boolean; // Default, _"sent_at" | "opened_at" | "clicked_at" | "accepted_at"
  >;
  label:  string;
  icon, _invitationId, _autoRefresh =  true, _showExpiredInvitations =  false, _compactView =  false, _}) => {
    const [selectedInvitation, setSelectedInvitation] =
      useState<InvitationStatus | null>(null);
    const [realTimeSubscription, setRealTimeSubscription] = useState<unknown>(null);

    // ============================================================================
    // STATUS STEP CONFIGURATION
    // ============================================================================

    const statusSteps:  StatusStep[] = useMemo(
      () => [
        {
          key: "sent_at",
          label: "送信完了",
          icon: Mail,
          color: "text-blue-600",
          description: "メール送信が完了しました",
        },
        {
          key: "opened_at",
          label: "メール確認",
          icon: Eye,
          color: "text-amber-600",
          description: "スタッフがメールを開封しました",
        },
        {
          key: "clicked_at",
          label: "リンククリック",
          icon: MousePointer,
          color: "text-purple-600",
          description: "招待リンクがクリックされました",
        },
        {
          key: "accepted_at",
          label: "承認完了",
          icon: CheckCircle,
          color: "text-green-600",
          description: "スタッフが招待を承認しました",
        },
      ],
      [],
    );

    // ============================================================================
    // DATA FETCHING
    // ============================================================================

    const {
      data: _invitationsData, isLoading: _isLoading, error: _error, refetch: _refetch, : _} = useQuery({
      queryKey:  ["invitation-status", _invitationId], _queryFn:  async (), _email, _staff_name, _role, _status, _created_at, _sent_at, _opened_at, _clicked_at, _accepted_at, _expires_at, _last_activity_at, _resend_count, _metadata
          `, )
          .order("created_at", { ascending:  false });

        if (invitationId) {
          query.eq("id", _invitationId);
        }

        if (!showExpiredInvitations) {
          query.neq("status", _"expired");
        }

        const { data:  _data, _error:  _error} = await query;

        if (error) {
          throw new Error(`招待状況の取得に失敗しました, _staleTime:  autoRefresh ? 30 * 1000 , _// 30s if auto-refresh, _5min otherwise
      refetchInterval:  autoRefresh ? 30 * 1000 , _});

    const invitations =  useMemo(
      () => invitationsData?.invitations || [],
      [invitationsData],
    );

    // ============================================================================
    // REAL-TIME SUBSCRIPTIONS
    // ============================================================================

    useEffect_(() => {
      if (_!autoRefresh) return;

      const subscription =  createTenantSubscription(
        "staff_invitations", _"*", _(payload) => {
          logger.info(_"[StatusTracker] Real-time update: ", _payload);

          // Refetch data on any change
          refetch();

          // If tracking specific invitation and it was updated, _refresh selection
          if (
            selectedInvitation &&
            payload.new &&
            (payload.new as unknown).id = , );

      setRealTimeSubscription(subscription);

      return () => {
        if (subscription && typeof subscription.unsubscribe = , _[autoRefresh, _refetch, _selectedInvitation]);

    // ============================================================================
    // UTILITY FUNCTIONS
    // ============================================================================

    const calculateProgress = useCallback(
      (invitation:  InvitationStatus), _100);
      }, _[], );

    const getStatusBadge = useCallback(
      (invitation:  InvitationStatus) => {
        const now = new Date();
        const expiresAt =  new Date(invitation.expires_at);
        const _isExpired , _[calculateProgress], );

    const getTimeRemaining = useCallback((expiresAt:  string), );
      const minutes =  Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) {
        return `${days}日 ${hours}時間`;
      } else if (hours > 0) {
        return `${hours}時間 ${minutes}分`;
      } else {
        return `${minutes}分`;
      }
    }, _[]);

    const renderStatusTimeline = useCallback(
      (invitation:  InvitationStatus) => {
        return (_<div className = "space-y-4">
            {/* Progress Bar */}
            <div className, index) => {
                const timestamp = invitation[step.key];
                const isCompleted = !!timestamp;
                const _isNext =
                  !isCompleted &&
                  statusSteps.slice(_0, _index).every((s) => invitation[s.key]);

                const Icon = step.icon;

                return (_<div
                    key = {step.key}
                    className, _isCompleted
                        ? "bg-green-50 border border-green-200":  isNext
                          ? "bg-blue-50 border border-blue-200 animate-pulse"
                          , )}
                  >
                    <div
                      className = {cn(
                        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center", _isCompleted
                          ? "bg-green-600 text-white":  isNext
                            ? "bg-blue-600 text-white"
                            , )}
                    >
                      <Icon className = "h-4 w-4" />
                    </div>
                    <div className, _isCompleted
                              ? "text-green-800":  isNext
                                ? "text-blue-800"
                                , )}
                        >
                          {step.label}
                        </h4>
                        {timestamp && (
                          <time className = "text-xs text-slate-500">
                            {formatJapaneseDateTime(timestamp)}
                          </time>
                        )}
                      </div>
                      <p
                        className, _isCompleted
                            ? "text-green-700":  isNext
                              ? "text-blue-700"
                              , )}
                      >
                        {step.description}
                      </p>
                    </div>
                    {isNext && (
                      <Activity className = "h-4 w-4 text-blue-600 animate-pulse" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      }, _[statusSteps, _calculateProgress], );

    // ============================================================================
    // RENDER HELPERS
    // ============================================================================

    const renderInvitationCard = useCallback(
      (invitation:  InvitationStatus) => {
        const progress = calculateProgress(invitation);
        const isExpired = new Date(invitation.expires_at) < new Date();

        return (
          <Card
            key={invitation.id}
            className={cn(
              "cursor-pointer transition-all duration-200 hover: shadow-md", _selectedInvitation?.id = , _isExpired && "opacity-75", )}
            onClick = {() => setSelectedInvitation(invitation)}
          >
            <CardContent className = "p-4">
              <div className, _[selectedInvitation, _calculateProgress, _getStatusBadge, _getTimeRemaining], );

    // = , _className)}>
          <Card>
            <CardContent className = "flex items-center justify-center p-8">
              <div className, _className)}>
          <Card>
            <CardContent className = "flex items-center justify-center p-8 text-red-600">
              <AlertTriangle className, _className)}>
          <Card>
            <CardContent className = "flex items-center justify-center p-8 text-slate-600">
              <Users className, _className)}>
        {/* Header */}
        <Card>
          <CardHeader>
            <div className = "flex items-center justify-between">
              <div>
                <CardTitle className) => refetch()}
                  disabled={isLoading}
                >
                  <RefreshCw
                    className={cn("h-4 w-4", isLoading && "animate-spin")}
                  />
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div
          className={cn(
            "grid gap-6",
            compactView ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-3",
          )}
        >
          {/* Invitation List */}
          <div className={cn(compactView ? "col-span-1" : "lg:col-span-1")}>
            <div className="space-y-3">
              <h3 className="font-medium text-slate-900 px-1">
                招待一覧 ({invitations.length}件)
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {invitations.map(renderInvitationCard)}
              </div>
            </div>
          </div>

          {/* Detailed Timeline */}
          {!compactView && selectedInvitation && (
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-amber-600" />
                    詳細タイムライン
                  </CardTitle>
                  <CardDescription className="flex items-center justify-between">
                    <span>
                      {selectedInvitation.staff_name} (
                      {selectedInvitation.email})
                    </span>
                    {selectedInvitation.last_activity_at && (
                      <span className="text-xs">
                        最終活動:{" "}
                        {formatJapaneseTime(
                          selectedInvitation.last_activity_at,
                        )}
                      </span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {renderStatusTimeline(selectedInvitation)}

                  {/* Additional Info */}
                  <div className="mt-6 pt-6 border-t">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500">作成日時:</span>
                        <br />
                        <time className="font-medium">
                          {formatJapaneseDateTime(
                            selectedInvitation.created_at,
                          )}
                        </time>
                      </div>
                      <div>
                        <span className="text-slate-500">有効期限:</span>
                        <br />
                        <time className="font-medium">
                          {formatJapaneseDateTime(
                            selectedInvitation.expires_at,
                          )}
                        </time>
                      </div>
                    </div>

                    {selectedInvitation.resend_count &&
                      selectedInvitation.resend_count > 0 && (
                        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-sm text-amber-800">
                            この招待は {selectedInvitation.resend_count}{" "}
                            回再送信されています
                          </p>
                        </div>
                      )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Compact View Timeline */}
        {compactView && selectedInvitation && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-600" />
                {selectedInvitation.staff_name} の進捗状況
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderStatusTimeline(selectedInvitation)}
            </CardContent>
          </Card>
        )}
      </div>
    );
  },
);

// Display name for debugging
StatusTracker.displayName = "StatusTracker";

// Default export for lazy loading
export default StatusTracker;
