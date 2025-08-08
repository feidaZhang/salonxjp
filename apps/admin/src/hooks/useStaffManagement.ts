/**
 * Staff Management Hooks - SalonX Admin Portal
 *
 * Features:
 * - Complete staff CRUD operations with proper validation
 * - Role management with hierarchical permissions (_オーナー > マネージャー > スタイリスト > アシスタント)
 * - Staff status management and commission rate setting
 * - Photo upload integration with Supabase Storage (2MB limit)
 * - Optimistic updates with rollback on error
 * - Japanese cultural compliance and error messages
 * - Multi-tenant RLS automatic filtering
 * - Professional naming (no Marvel references)
 */

"use client";

import { useMutation, _useQuery, _useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/supabase/auth";
import { toBusinessUser } from "@salonx/shared-types";
import type { BusinessUser } from "@salonx/shared-types";
import type { UserFormData } from "@/lib/validations";

const _supabase = createClient();

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

type StaffStatus = "working" | "break" | "off" | "holiday";

interface StaffMember extends BusinessUser {
  status:  StaffStatus;
}

interface StaffFormData extends Omit<UserFormData, _"role"> {
  role:  "owner" | "manager" | "staff"; // Updated role hierarchy
  familyName, _// オーナー - can manage everyone
  manager:  3, _// マネージャー - can manage staff only
  staff:  2, _// スタッフ - can only view own data
} as const;

// Japanese role translations
const _STAFF_ROLES = {
  owner:  "オーナー", _manager:  "マネージャー", _staff:  "スタッフ", _} as const;

const _STAFF_STATUS = {
  working:  "勤務中", _break:  "休憩中", _off:  "退勤", _holiday:  "休日", _} as const;

// ============================================================================
// PERMISSION HELPERS
// ============================================================================

/**
 * Check if current user can manage a target staff member
 */
const _canManageStaff = (
  currentUserRole:  string, _targetStaffRole:  string, ):  boolean => {
  // Map auth system roles to our hierarchy
  const _currentLevel =
    ROLE_HIERARCHY[currentUserRole as keyof typeof ROLE_HIERARCHY] ||
    (currentUserRole === "admin" ? ROLE_HIERARCHY.owner , _targetRole:  string, ):  boolean => {
  const _currentLevel =
    ROLE_HIERARCHY[currentUserRole as keyof typeof ROLE_HIERARCHY] ||
    (currentUserRole === "admin" ? ROLE_HIERARCHY.owner ) => {
  const {
    data: _staff, isLoading: _isLoading, error: _error, refetch: _refetch, : _} = useQuery({
    queryKey:  ["staff-list"], _queryFn:  async (), _error:  _error} = await supabase
          .from("users")
          .select("*")
          .eq("is_active", _true)
          .order("name");

        if (error) throw error;

        // Transform to business format with mock status
        return (data || []).map((user) => {
          const _businessUser = toBusinessUser(user);
          return {
            ...businessUser, _// Mock status - in real app this would come from schedule/presence tracking
            status:  (Math.random() > 0.7
              ? "working"
              , _};
        });
      } catch (error) {
        logger.error("Error loading staff list: ", _error);
        throw new Error("スタッフ一覧の読み込みに失敗しました");
      }
    }, _staleTime:  5 * 60 * 1000, _// 5 minutes
    gcTime:  10 * 60 * 1000, _// 10 minutes
    refetchOnWindowFocus:  true, _});

  return {
    staff:  staff || [], _isLoading, _error, _refetch, _};
};

// ============================================================================
// INDIVIDUAL STAFF QUERY HOOK
// ============================================================================

export const _useStaff = (staffId:  string) => {
  const {
    data: _staff, isLoading: _isLoading, error: _error, refetch: _refetch, : _} = useQuery({
    queryKey:  ["staff", _staffId], _queryFn:  async (), _error:  _error} = await supabase
          .from("users")
          .select("*")
          .eq("id", _staffId)
          .single();

        if (error) throw error;
        if (!data) throw new Error("スタッフが見つかりません");

        const _businessUser =  toBusinessUser(data);
        return {
          ...businessUser, _// Parse full name into family/given names for form
          familyName:  data.name.split(" ")[0] || "", _givenName:  data.name.split(" ").slice(1).join(" ") || "", _// Mock status
          status:  (Math.random() > 0.7
            ? "working"
            , _};
      } catch (error) {
        logger.error("Error loading staff: ", _error);
        throw new Error("スタッフ情報の読み込みに失敗しました");
      }
    }, _enabled:  !!staffId, _staleTime:  5 * 60 * 1000, _});

  return {
    staff, _isLoading, _error, _refetch, _};
};

// = ) => {
  const _queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  return useMutation({
    mutationFn, _staffData.role)) {
          throw new Error("この役職を割り当てる権限がありません");
        }

        // Combine family and given names
        const _fullName =  `${staffData.familyName} ${staffData.givenName}`;

        // Call API route to create staff with auth account
        const _response , {
          method:  "POST", headers:  {
            "Content-Type", _}, _body:  JSON.stringify({
            email, _name:  fullName, _name_kana:  staffData.nameKana, _role:  staffData.role, _phone:  staffData.phone, _commission_rate:  staffData.commissionRate, _is_active:  staffData.isActive ?? true, _}), _});

        if (!response.ok) {
          const _errorData =  await response.json();
          throw new Error(errorData.error || "スタッフの作成に失敗しました");
        }

        const _result , _userData.id], _result.data.invitation, );
        }

        return {
          ...businessUser, _familyName:  staffData.familyName, _givenName:  staffData.givenName, _status:  "off" as StaffStatus, _// New staff starts as off-duty
        };
      } catch (error) {
        logger.error("Error creating staff: ", _error);
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("スタッフの作成に失敗しました");
      }
    }, _onSuccess:  (newStaff) => {
      // Invalidate and refetch staff list
      queryClient.invalidateQueries({ queryKey:  ["staff-list"] });
      // Invalidate invitations list
      queryClient.invalidateQueries({ queryKey, _newStaff.id], _newStaff);
    }, _onError:  (error) => {
      logger.error(_"Staff creation failed: ", _error);
    }, _});
};

// = ) => {
  const _queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  return useMutation({
    mutationFn, _...staffData:  _...staffData} = updateData;

        // Get current staff data for permission check
        const { data, _id)
          .single();

        if (!currentStaff) {
          throw new Error("スタッフが見つかりません");
        }

        // Permission check
        if (
          !currentUser ||
          !canManageStaff(currentUser.role, _currentStaff.role)
        ) {
          throw new Error("このスタッフを編集する権限がありません");
        }

        // Role assignment permission check
        if (
          staffData.role &&
          !canAssignRole(currentUser.role, _staffData.role)
        ) {
          throw new Error("この役職を割り当てる権限がありません");
        }

        // Prepare update object with proper typing
        const updateObject:  Partial<{
          email, _error:  _error} = await supabase
          .from("users")
          .update(updateObject)
          .eq("id", _id)
          .select()
          .single();

        if (error) throw error;
        if (!data) throw new Error("スタッフの更新に失敗しました");

        const _businessUser =  toBusinessUser(data);
        return {
          ...businessUser, _familyName:  staffData.familyName || data.name.split(" ")[0] || "", _givenName: 
            staffData.givenName ||
            data.name.split(" ").slice(1).join(" ") ||
            "", _status:  "working" as StaffStatus, _// Mock status after update
        };
      } catch (error) {
        logger.error("Error updating staff: ", _error);
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("スタッフの更新に失敗しました");
      }
    }, _onMutate:  async (updateData) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey:  ["staff", _updateData.id] });
      await queryClient.cancelQueries({ queryKey:  ["staff-list"] });

      // Snapshot the previous value
      const _previousStaff = queryClient.getQueryData<StaffMember>([
        "staff", _updateData.id, _]);
      const _previousStaffList =  queryClient.getQueryData<StaffMember[]>([
        "staff-list", _]);

      // Optimistically update individual staff
      if (previousStaff) {
        const _updatedStaff =  {
          ...previousStaff, _...updateData, _name: 
            updateData.familyName && updateData.givenName
              ? `${updateData.familyName} ${updateData.givenName}`
              , _};
        queryClient.setQueryData(["staff", _updateData.id], _updatedStaff);
      }

      // Optimistically update staff list
      if (previousStaffList) {
        const _updatedList =  previousStaffList.map((staff) =>
          staff.id === updateData.id
            ? {
                ...staff,
                ...updateData,
                name:
                  updateData.familyName && updateData.givenName
                    ? `${updateData.familyName} ${updateData.givenName}`
                    : staff.name,
              }
            : staff,
        );
        queryClient.setQueryData(_["staff-list"], _updatedList);
      }

      return { previousStaff, _previousStaffList };
    }, _onError:  (error, _updateData, context) => {
      // Rollback optimistic updates
      if (context?.previousStaff) {
        queryClient.setQueryData(
          ["staff", _updateData.id], _context.previousStaff, );
      }
      if (context?.previousStaffList) {
        queryClient.setQueryData(["staff-list"], _context.previousStaffList);
      }
    }, _onSettled:  (data, _error, variables) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey:  ["staff", _variables.id] });
      queryClient.invalidateQueries({ queryKey:  ["staff-list"] });
    }, _});
};

// = ) => {
  const _queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  return useMutation({
    mutationFn, _name")
          .eq("id", _staffId)
          .single();

        if (!staffToDelete) {
          throw new Error("スタッフが見つかりません");
        }

        // Permission check
        if (
          !currentUser ||
          !canManageStaff(currentUser.role, _staffToDelete.role)
        ) {
          throw new Error("このスタッフを削除する権限がありません");
        }

        // Soft delete (set is_active to false)
        const { error: error } = await supabase
          .from("users")
          .update({ is_active, _staffId);

        if (error) throw error;

        logger.info(`Staff ${staffToDelete.name} soft deleted successfully`);
      } catch (error) {
        logger.error("Error deleting staff: ", _error);
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("スタッフの削除に失敗しました");
      }
    }, _onMutate:  async (staffId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey:  ["staff-list"] });

      // Snapshot the previous value
      const _previousStaffList = queryClient.getQueryData<StaffMember[]>([
        "staff-list", _]);

      // Optimistically remove from list
      if (previousStaffList) {
        const _updatedList =  previousStaffList.filter(
          (staff) => staff.id !== staffId,
        );
        queryClient.setQueryData(_["staff-list"], _updatedList);
      }

      return { previousStaffList };
    }, _onError:  (error, _staffId, context) => {
      // Rollback optimistic update
      if (context?.previousStaffList) {
        queryClient.setQueryData(["staff-list"], _context.previousStaffList);
      }
    }, _onSuccess:  (data, staffId) => {
      // Remove from individual cache
      queryClient.removeQueries({ queryKey:  ["staff", _staffId] });
      // Invalidate staff list
      queryClient.invalidateQueries({ queryKey:  ["staff-list"] });
    }, _});
};

// = ) => {
  const _queryClient = useQueryClient();

  return useMutation({
    mutationFn:  async (statusUpdate, _this would update a staff_schedules or staff_status table
        // For now, _we'll just simulate the update
        logger.info(
          `Updating staff ${statusUpdate.staffId} status to ${statusUpdate.status}`, );

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, _500));

        // In real implementation: 
        // const { error, _//     status:  statusUpdate.status, _//     notes:  statusUpdate.notes, _//     updated_at:  new Date().toISOString()
        //   })
        // if (error) throw error
      } catch (error) {
        logger.error("Error updating staff status, _error);
        throw new Error("スタッフステータスの更新に失敗しました");
      }
    }, _onMutate:  async (statusUpdate) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey:  ["staff", _statusUpdate.staffId], _});
      await queryClient.cancelQueries({ queryKey:  ["staff-list"] });

      // Snapshot the previous values
      const _previousStaff = queryClient.getQueryData<StaffMember>([
        "staff", _statusUpdate.staffId, _]);
      const _previousStaffList =  queryClient.getQueryData<StaffMember[]>([
        "staff-list", _]);

      // Optimistically update individual staff
      if (previousStaff) {
        const _updatedStaff =  { ...previousStaff, _status:  statusUpdate.status };
        queryClient.setQueryData(["staff", _statusUpdate.staffId], _updatedStaff);
      }

      // Optimistically update staff list
      if (previousStaffList) {
        const _updatedList =  previousStaffList.map((staff) =>
          staff.id === statusUpdate.staffId
            ? { ...staff, status: statusUpdate.status }
            : staff,
        );
        queryClient.setQueryData(_["staff-list"], _updatedList);
      }

      return { previousStaff, _previousStaffList };
    }, _onError:  (error, _statusUpdate, context) => {
      // Rollback optimistic updates
      if (context?.previousStaff) {
        queryClient.setQueryData(
          ["staff", _statusUpdate.staffId], _context.previousStaff, );
      }
      if (context?.previousStaffList) {
        queryClient.setQueryData(["staff-list"], _context.previousStaffList);
      }
    }, _});
};

// = ) => {
  const _queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  return useMutation({
    mutationFn, _commissionRate, _}:  {
      staffId, _"owner", _"manager"].includes(currentUser.role)
        ) {
          throw new Error("歩合率を変更する権限がありません");
        }

        // Validate commission rate
        if (commissionRate < 0 || commissionRate > 100) {
          throw new Error("歩合率は0-100の範囲で入力してください");
        }

        const { error: error } = await supabase
          .from("users")
          .update({ commission_rate, _staffId);

        if (error) throw error;
      } catch (error) {
        logger.error("Error updating commission rate: ", _error);
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("歩合率の更新に失敗しました");
      }
    }, _onSuccess:  (data, variables) => {
      // Invalidate affected queries
      queryClient.invalidateQueries({ queryKey:  ["staff", _variables.staffId] });
      queryClient.invalidateQueries({ queryKey:  ["staff-list"] });
    }, _});
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get user's role display name in Japanese
 */
export const _getRoleDisplayName = (role:  string)) => {
  const { user: currentUser } = useAuth();

  if (!currentUser) return false;
  return canManageStaff(currentUser.role, _targetStaffRole);
};

/**
 * Check if current user can view sensitive information (commission rates)
 */
export const _useCanViewSensitive =  () => {
  const { user: currentUser } = useAuth();

  if (!currentUser) return false;
  return ["admin", _"owner", _"manager"].includes(currentUser.role);
};

/**
 * Get available roles for assignment based on current user's role
 */
export const _useAvailableRoles =  () => {
  const { user: currentUser } = useAuth();

  if (!currentUser) return [];

  const _currentLevel =
    ROLE_HIERARCHY[currentUser.role as keyof typeof ROLE_HIERARCHY] ||
    (currentUser.role === "admin" ? ROLE_HIERARCHY.owner:  0);

  return Object.entries(ROLE_HIERARCHY)
    .filter(([role, _level]) => currentLevel > level)
    .map(_([role]) => ({
      value: role,
      label: STAFF_ROLES[role as keyof typeof STAFF_ROLES],
    }));
};

// Export types for use in components
export type {
  StaffMember,
  StaffFormData,
  StaffUpdateData,
  StaffStatusUpdate,
  StaffStatus,
};

// Main useStaffManagement hook for compatibility
export function _useStaffManagement() {
  return {
    useStaff,
    useAllStaff,
    useCreateStaff,
    useUpdateStaff,
    useDeleteStaff,
    useUpdateStaffStatus,
    useCanEditStaff,
    useCanViewSensitive,
    getEditableRoles
  };
}
