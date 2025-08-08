/**
 * InvitationManager Component - SalonX Admin Portal
 *
 * Features:
 * - Send new staff invitations with role selection
 * - View pending invitations with status tracking
 * - Resend expired or failed invitations
 * - Cancel pending invitations before acceptance
 * - Japanese cultural compliance (_お客様 terminology)
 * - Professional naming conventions (no Marvel references)
 * - Optimistic UI updates with error handling
 * - Integration with /api/staff endpoint for creation
 */

"use client";

import React, { useState, _useCallback, _useMemo, _useEffect } from "react";
import { useForm, _Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, _useQuery, _useQueryClient } from "@tanstack/react-query";
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle, _ } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue, _ } from "@/components/ui/select";
import { Table, _TableBody, _TableCell, _TableHead, _TableHeader, _TableRow, _ } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { staffFormSchema, _type StaffFormData } from "@/lib/validations";
import { useAvailableRoles } from "@/hooks/useStaffManagement";
import { Mail, _Send, _RefreshCw, _X, _Clock, _CheckCircle, _AlertCircle, _Loader2, _User, _Badge, _Calendar, _Trash2, _UserPlus, _Eye, _EyeOff, _ } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/lib/toast";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface PendingInvitation {
  id:  string;
  email) => void;
}

// ============================================================================
// INVITATION MANAGER COMPONENT
// ============================================================================

export const InvitationManager = React.memo<InvitationManagerProps>(_({ className, _onInvitationSent }) => {
    const [showForm, setShowForm] = useState(false);
    const [selectedInvitation, setSelectedInvitation] = 
      useState<PendingInvitation | null>(null);
    const [showPasswords, setShowPasswords] = useState(false);

    const { toast: toast } = useToast();
    const queryClient = useQueryClient();
    const availableRoles = useAvailableRoles();

    // ============================================================================
    // FORM SETUP
    // ============================================================================

    const {
      register, _handleSubmit, _control, formState:  { errors, _isSubmitting }, _reset, _watch, _} = useForm<InvitationFormData>({
      resolver:  zodResolver(
        staffFormSchema.pick({
          email, _familyName:  true, _givenName:  true, _nameKana:  true, _role:  true, _phone:  true, _commissionRate:  true, _}), ), defaultValues:  {
        role, _commissionRate:  undefined, _}, _});

    // ============================================================================
    // DATA FETCHING
    // ============================================================================

    const {
      data:  _invitationsData, _isLoading:  _loadingInvitations, _error:  _invitationsError, _refetch:  _refetchInvitations, _:  _} = useQuery({
      queryKey, _queryFn:  async (), _staleTime:  1 * 60 * 1000, _// 1 minute
      refetchInterval:  30 * 1000, _// Refetch every 30 seconds for real-time updates
    });

    const pendingInvitations =  useMemo(
      () => invitationsData?.invitations || [],
      [invitationsData],
    );

    // ============================================================================
    // MUTATIONS
    // ============================================================================

    const sendInvitationMutation = useMutation({
      mutationFn:  async (
        invitationData, ):  Promise<PendingInvitation> => {
        const response = await fetch("/api/staff", {
          method:  "POST", headers:  { "Content-Type", _body:  JSON.stringify({
            email, _name:  `${invitationData.familyName} ${invitationData.givenName}`, _name_kana:  invitationData.nameKana, _role:  invitationData.role, _phone:  invitationData.phone, _commission_rate:  invitationData.commissionRate, _}), _});

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "招待の送信に失敗しました");
        }

        const result = await response.json();
        return {
          id:  result.data.invitation.id, _email:  invitationData.email, _token:  result.data.invitation.token, _status:  "pending" as const, _invited_by:  result.data.user.id, _expires_at:  result.data.invitation.expires_at, _created_at:  new Date().toISOString(), metadata:  {
            role, _name:  `${invitationData.familyName} ${invitationData.givenName}`, _temporary_password:  result.data.invitation.temporary_password, _}, _};
      }, _onMutate:  async (invitationData) => {
        // Cancel any outgoing refetches
        await queryClient.cancelQueries({ queryKey:  ["staff-invitations"] });

        // Snapshot the previous value
        const previousInvitations = queryClient.getQueryData<{
          invitations, _email:  invitationData.email, _token:  "temp-token", _status:  "pending", _invited_by:  "current-user", _expires_at:  new Date(
              Date.now() + 3 * 24 * 60 * 60 * 1000, ).toISOString(), _created_at:  new Date().toISOString(), metadata:  {
              role, _name:  `${invitationData.familyName} ${invitationData.givenName}`, _}, _};

          queryClient.setQueryData(["staff-invitations"], {
            invitations:  [
              optimisticInvitation, _...previousInvitations.invitations, _], _});
        }

        return { previousInvitations };
      }, _onError:  (error, _variables, context) => {
        // Rollback optimistic update
        if (context?.previousInvitations) {
          queryClient.setQueryData(
            ["staff-invitations"], _context.previousInvitations, );
        }

        toast({
          title:  "エラー", _description: 
            error instanceof Error ? error.message , _variant:  "destructive", _});
      }, _onSuccess:  (newInvitation) => {
        // Refetch to get the real data
        queryClient.invalidateQueries({ queryKey:  ["staff-invitations"] });
        queryClient.invalidateQueries({ queryKey, _description:  `${newInvitation.email} に招待を送信しました`, _variant:  "default", _});

        // Reset form and hide
        reset();
        setShowForm(false);
        onInvitationSent?.(newInvitation);
      }, _});

    const resendInvitationMutation = useMutation({
      mutationFn:  async (invitationId, {
          method:  "PATCH", headers:  { "Content-Type", _body:  JSON.stringify({ id, _action:  "resend" }), _});

        if (!response.ok) {
          const errorData =  await response.json();
          throw new Error(errorData.error || "招待の再送信に失敗しました");
        }
      }, _onSuccess:  (data, invitationId) => {
        queryClient.invalidateQueries({ queryKey:  ["staff-invitations"] });

        const invitation = pendingInvitations.find(_(inv) => inv.id === invitationId,
        );
        toast({
          title:  "成功", _description:  `${invitation?.email} への招待を再送信しました`, _variant:  "default", _});
      }, _onError:  (error) => {
        toast({
          title:  "エラー", _description: 
            error instanceof Error
              ? error.message
              , _variant:  "destructive", _});
      }, _});

    const cancelInvitationMutation = useMutation({
      mutationFn:  async (invitationId, {
          method:  "DELETE", headers:  { "Content-Type", _body:  JSON.stringify({ id, _});

        if (!response.ok) {
          const errorData =  await response.json();
          throw new Error(errorData.error || "招待のキャンセルに失敗しました");
        }
      }, _onMutate:  async (invitationId) => {
        // Optimistically remove invitation
        await queryClient.cancelQueries({ queryKey:  ["staff-invitations"] });

        const previousInvitations = queryClient.getQueryData<{
          invitations, {
            invitations:  previousInvitations.invitations.filter(
              (inv) => inv.id !== invitationId,
            ),
          });
        }

        return { previousInvitations };
      },
      onError: (error, _invitationId, context) => {
        // Rollback optimistic update
        if (context?.previousInvitations) {
          queryClient.setQueryData(
            ["staff-invitations"], _context.previousInvitations, );
        }

        toast({
          title:  "エラー", _description: 
            error instanceof Error
              ? error.message
              , _variant:  "destructive", _});
      }, _onSuccess:  (data, invitationId) => {
        const invitation = pendingInvitations.find(
          (inv) => inv.id === invitationId,
        );
        toast({
          title:  "成功", _description:  `${invitation?.email} への招待をキャンセルしました`, _variant:  "default", _});
      }, _});

    // ============================================================================
    // EVENT HANDLERS
    // ============================================================================

    const handleSendInvitation = useCallback(
      async (data:  InvitationFormData) => {
        await sendInvitationMutation.mutateAsync(data);
      }, _[sendInvitationMutation], );

    const handleResendInvitation = useCallback(
      async (invitationId:  string) => {
        await resendInvitationMutation.mutateAsync(invitationId);
      }, _[resendInvitationMutation], );

    const handleCancelInvitation = useCallback(
      async (invitationId:  string) => {
        if (confirm("この招待をキャンセルしますか？")) {
          await cancelInvitationMutation.mutateAsync(invitationId);
        }
      }, _[cancelInvitationMutation], );

    // ============================================================================
    // UTILITY FUNCTIONS
    // ============================================================================

    const getStatusBadge = useCallback(
      (status:  PendingInvitation["status"]) => {
        const statusConfig = {
          pending: {
            label: "送信待ち",
            variant: "secondary" as const,
            icon: Clock,
          },
          sent: { label: "送信済み", variant: "default" as const, icon: Mail },
          expired: {
            label: "期限切れ",
            variant: "destructive" as const,
            icon: AlertCircle,
          },
          accepted: {
            label: "承認済み",
            variant: "success" as const,
            icon: CheckCircle,
          },
          cancelled: {
            label: "キャンセル",
            variant: "outline" as const,
            icon: X,
          },
        };

        const config = statusConfig[status] || statusConfig.pending;
        const Icon = config.icon;

        return (_<Badge variant = {config.variant} className, _[], );

    const formatDateTime = useCallback((dateString:  string) => {
      return new Date(dateString).toLocaleDateString("ja-JP", {
        year:  "numeric", _month:  "short", _day:  "numeric", _hour:  "2-digit", _minute:  "2-digit", _});
    }, _[]);

    const isExpired = useCallback((expiresAt:  string) => {
      return new Date(expiresAt) < new Date();
    }, _[]);

    // = , _className)}>
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className = "flex items-center justify-between">
              <div className) => setShowForm(_!showForm)}
                variant={showForm ? "outline":  "default"}
                size="sm"
              >
                {showForm ? (
                  <>
                    <X className="h-4 w-4 mr-2" />
                    キャンセル
                  </>
                ) ) => (_<Select
                          value = {field.value}
                          onValueChange) => (_<SelectItem key = {role.value} value, {
                      valueAsNumber:  true, _setValueAs:  (value) =>
                        value === "" ? undefined : Number(value), _})}
                    placeholder="40.00"
                    disabled={isSubmitting}
                    className={cn(errors.commissionRate && "border-red-500")}
                  />
                  {errors.commissionRate && (
                    <p className="text-sm text-red-600">
                      {errors.commissionRate.message}
                    </p>
                  )}
                  <p className="text-xs text-slate-600">
                    売上に対する歩合率を設定してください（任意）
                  </p>
                </div>

                {/* Form Actions */}
                <div className="flex gap-3 pt-4">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 md: flex-none"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        送信中...
                      </>
                    ) ) => setShowForm(false)}
                    disabled = {isSubmitting}
                  >
                    キャンセル
                  </Button>
                </div>
              </form>
            </CardContent>
          )}
        </Card>

        {/* Pending Invitations */}
        <Card>
          <CardHeader>
            <div className) => setShowPasswords(_!showPasswords)}
                  >
                    {showPasswords ? (
                      <EyeOff className="h-4 w-4" />
                    ):  (
                      <Eye className="h-4 w-4" />
                    )}
                    {showPasswords ? "パスワードを非表示" ) => refetchInvitations()}
                  disabled={loadingInvitations}
                >
                  {loadingInvitations ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ):  (
                    <RefreshCw className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {loadingInvitations ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="ml-2">読み込み中...</span>
              </div>
            ) ) => (_<TableRow key = {invitation.id}>
                      <TableCell>
                        <div>
                          <div className, _isExpired(invitation.expires_at) && "text-red-600", )}
                        >
                          <Clock className="h-4 w-4" />
                          {formatDateTime(invitation.expires_at)}
                          {isExpired(invitation.expires_at) && (
                            <Badge variant="destructive" className="ml-2">
                              期限切れ
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      {showPasswords && (
                        <TableCell>
                          <code className="text-xs bg-slate-100 dark: bg-slate-800 px-2 py-1 rounded">
                            {invitation.metadata?.temporary_password || "N/A"}
                          </code>
                        </TableCell>
                      )}
                      <TableCell>
                        <div className="flex items-center gap-1 justify-end">
                          {invitation.status === "pending" ||
                          invitation.status === "expired" ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleResendInvitation(invitation.id)
                                }
                                disabled={resendInvitationMutation.isPending}
                              >
                                {resendInvitationMutation.isPending ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ):  (
                                  <RefreshCw className="h-3 w-3" />
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleCancelInvitation(invitation.id)
                                }
                                disabled={cancelInvitationMutation.isPending}
                                className="text-red-600 hover:text-red-700"
                              >
                                {cancelInvitationMutation.isPending ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3 w-3" />
                                )}
                              </Button>
                            </>
                          ) : (
                            <span className="text-xs text-slate-500">-</span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    );
  },
);

// Display name for debugging
InvitationManager.displayName = "InvitationManager";

// Default export for lazy loading
export default InvitationManager;
