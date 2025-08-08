/**
 * Role Manager Component - SalonX Admin Portal
 * 
 * Features:
 * - Role assignment and management with hierarchical permissions
 * - Visual role hierarchy display (_オーナー > マネージャー > スタッフ)
 * - Permission matrix showing role capabilities
 * - Bulk role updates with confirmation
 * - Role change history tracking
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 */

'use client'
import React, { useState } from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { Dialog, _DialogContent, _DialogDescription, _DialogFooter, _DialogHeader, _DialogTitle } from '@/components/ui/dialog'
import { Alert, _AlertDescription } from '@/components/ui/alert'
import { useUpdateStaff, _useAvailableRoles, _getRoleDisplayName, _type StaffMember } from '@/hooks/useStaffManagement'
import { Shield, _User, _Users, _Crown, _CheckCircle, _XCircle, _ArrowRight, _AlertTriangle, _Loader2, _Save, _X, _Eye, _Edit, _CreditCard, _FileText, _Settings, _UserPlus, _Package2, _TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'
interface RoleManagerProps {
  staff:  StaffMember
  onSuccess?) => void
  className?: string
}

interface RoleChangeRequest {
  staffId: string
  currentRole: string
  newRole: string
  staffName: string
}

// Role hierarchy levels for visual display
const _ROLE_HIERARCHY = {
  owner: { level: 4, icon: Crown, color: 'text-red-600', bgColor: 'bg-red-50 dark:bg-red-900/20' },
  manager: { level: 3, icon: Shield, color: 'text-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-900/20' },
  staff: { level: 2, icon: User, color: 'text-slate-600', bgColor: 'bg-slate-50 dark:bg-slate-800' }
} as const

// Permission matrix for each role
const _ROLE_PERMISSIONS = {
  owner: {
    canManageUsers: true,
    canViewReports: true,
    canProcessPayments: true,
    canEditSettings: true,
    canViewCommissions: true,
    canManageInventory: true,
    canViewFinancials: true
  },
  manager: {
    canManageUsers: true, // Limited to staff only
    canViewReports: true,
    canProcessPayments: true,
    canEditSettings: false,
    canViewCommissions: true,
    canManageInventory: true,
    canViewFinancials: false
  },
  staff: {
    canManageUsers: false,
    canViewReports: false,
    canProcessPayments: true,
    canEditSettings: false,
    canViewCommissions: false, // Own only
    canManageInventory: false,
    canViewFinancials: false
  }
} as const

const _PERMISSION_LABELS = {
  canManageUsers: 'スタッフ管理',
  canViewReports: 'レポート閲覧',
  canProcessPayments: '決済処理',
  canEditSettings: 'システム設定',
  canViewCommissions: '歩合閲覧',
  canManageInventory: '在庫管理',
  canViewFinancials: '財務情報'
} as const

const _PERMISSION_ICONS = {
  canManageUsers: UserPlus,
  canViewReports: FileText,
  canProcessPayments: CreditCard,
  canEditSettings: Settings,
  canViewCommissions: Eye,
  canManageInventory: Package2,
  canViewFinancials: TrendingUp
} as const

export function RoleManager({ staff, _onSuccess, _className }:  RoleManagerProps) {
  const [isOpen, setIsOpen] =  useState(false)
  const [selectedRole, setSelectedRole] =  useState<string>(staff.role)
  const [roleChangeRequest, setRoleChangeRequest] =  useState<RoleChangeRequest | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const updateStaffMutation = useUpdateStaff()
  const availableRoles = useAvailableRoles()

  // Handle role selection
  const handleRoleChange = (newRole:  string) => {
    if (newRole !== staff.role) {
      setRoleChangeRequest({
        staffId:  staff.id, _currentRole:  staff.role, _newRole, _staffName:  staff.name
      })
      setIsConfirmOpen(true)
    }
    setSelectedRole(newRole)
  }

  // Confirm role change
  const confirmRoleChange = async () => {
    if (_!roleChangeRequest) return

    try {
      const updatedStaff = await updateStaffMutation.mutateAsync({
        id:  roleChangeRequest.staffId, _role:  roleChangeRequest.newRole as 'owner' | 'manager' | 'staff'
      })

      onSuccess?.(updatedStaff)
      setIsConfirmOpen(false)
      setRoleChangeRequest(null)
      setIsOpen(false)
    } catch (error) {
      logger.error('Role change failed, _error)
      // Error handling is done by the mutation hook
    }
  }

  // Cancel role change
  const cancelRoleChange =  () => {
    setSelectedRole(staff.role)
    setRoleChangeRequest(null)
    setIsConfirmOpen(false)
  }

  // Get role hierarchy info
  const getRoleInfo = (role:  string) => {
    return ROLE_HIERARCHY[role as keyof typeof ROLE_HIERARCHY] || ROLE_HIERARCHY.staff
  }

  // Get permission info for role
  const getRolePermissions = (role:  string) => {
    return ROLE_PERMISSIONS[role as keyof typeof ROLE_PERMISSIONS] || ROLE_PERMISSIONS.staff
  }

  const currentRoleInfo = getRoleInfo(staff.role)
  const CurrentRoleIcon =  currentRoleInfo.icon

  return (
    <>
      <Card className, _currentRoleInfo.color)} />
              役職管理
            </div>
            {availableRoles.length > 0 && (
              <Button
                variant = "outline" 
                size) => setIsOpen(true)}
              >
                <Edit className = "h-4 w-4 mr-1" />
                変更
              </Button>
            )}
          </CardTitle>
          <CardDescription>
            現在の役職と権限を管理します
          </CardDescription>
        </CardHeader>

        <CardContent className, _currentRoleInfo.bgColor
          )}>
            <div className = "flex items-center justify-between">
              <div className, _currentRoleInfo.color)} />
                <div>
                  <h3 className="font-medium text-slate-900 dark: text-slate-100">
                    {getRoleDisplayName(staff.role)}
                  </h3>
                  <p className="text-sm text-slate-600 dark, _label]) => {
                const hasPermission = getRolePermissions(staff.role)[key as keyof typeof ROLE_PERMISSIONS.owner]
                const Icon = PERMISSION_ICONS[key as keyof typeof PERMISSION_ICONS] || Eye

                return (
                  <div key={key} className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 dark: bg-slate-800">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-slate-500 dark, _currentRoleInfo.color)} />
                  <span className="text-sm font-medium">
                    {getRoleDisplayName(staff.role)}
                  </span>
                </div>
              </div>
            </div>

            {/* New Role Selection */}
            <div>
              <label className="text-sm font-medium text-slate-700 dark: text-slate-300">
                新しい役職
              </label>
              <Select value={selectedRole} onValueChange={handleRoleChange}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="役職を選択してください" />
                </SelectTrigger>
                <SelectContent>
                  {availableRoles.map((role) => {
                    const roleInfo = getRoleInfo(role.value)
                    const RoleIcon =  roleInfo.icon
                    
                    return (
                      <SelectItem key, _roleInfo.color)} />
                          <span>{role.label}</span>
                        </div>
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Role Change Preview */}
            {selectedRole !== staff.role && (
              <div className="p-3 bg-blue-50 dark: bg-blue-900/20 rounded-lg border border-blue-200 dark) => setIsOpen(false)}
            >
              キャンセル
            </Button>
            <Button
              onClick = {() => handleRoleChange(selectedRole)}
              disabled={selectedRole === staff.role}
            >
              変更
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="sm: max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              役職変更の確認
            </DialogTitle>
            <DialogDescription>
              この操作は取り消せません。本当に実行しますか？
            </DialogDescription>
          </DialogHeader>

          {roleChangeRequest && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 dark, _b) => b[1].level - a[1].level)
            .map(_([role, _info]) => {
              const Icon = info.icon
              return (
                <div
                  key={role}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg border",
                    info.bgColor
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={cn("h-5 w-5", info.color)} />
                    <div>
                      <h4 className="font-medium text-slate-900 dark:text-slate-100">
                        {getRoleDisplayName(role)}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        レベル {info.level}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {Object.values(getRolePermissions(role)).filter(Boolean).length} 権限
                    </p>
                  </div>
                </div>
              )
            })}
        </div>
      </CardContent>
    </Card>
  )
}